import { describe, it, expect, vi, beforeEach } from "vitest";

const { getCurrentPatient, prisma } = vi.hoisted(() => ({
  getCurrentPatient: vi.fn(),
  prisma: {
    doctor: { findUnique: vi.fn() },
    appointment: { findFirst: vi.fn(), create: vi.fn() },
  },
}));
vi.mock("../src/lib/session", () => ({ getCurrentPatient }));
vi.mock("../src/lib/prisma", () => ({ prisma }));

import { POST } from "../src/app/api/patient/appointments/route";

const HOUR = 60 * 60 * 1000;
const book = (date: Date) =>
  POST(
    new Request("http://localhost:3000/api/patient/appointments", {
      method: "POST",
      body: JSON.stringify({ doctorId: 1, date: date.toISOString() }),
    })
  );

describe("Appointment booking API", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    getCurrentPatient.mockResolvedValue({ id: 7 });
    prisma.doctor.findUnique.mockResolvedValue({ id: 1 });
    prisma.appointment.findFirst.mockResolvedValue(null);
    prisma.appointment.create.mockResolvedValue({ id: 20 });
  });

  it("rejects booking without login", async () => {
    getCurrentPatient.mockResolvedValue(null);
    expect((await book(new Date(Date.now() + HOUR))).status).toBe(401);
  });

  it("creates a pending appointment for the logged-in patient", async () => {
    const date = new Date(Date.now() + HOUR);
    expect((await book(date)).status).toBe(201);
    expect(prisma.appointment.create).toHaveBeenCalledWith({
      data: { doctorId: 1, patientId: 7, date, status: "PENDING" },
    });
  });

  it("rejects an appointment in the past", async () => {
    expect((await book(new Date(Date.now() - HOUR))).status).toBe(400);
    expect(prisma.appointment.create).not.toHaveBeenCalled();
  });

  it("rejects a time already booked with the same doctor", async () => {
    prisma.appointment.findFirst.mockResolvedValue({ id: 3 });
    expect((await book(new Date(Date.now() + HOUR))).status).toBe(409);
    expect(prisma.appointment.create).not.toHaveBeenCalled();
  });
});
