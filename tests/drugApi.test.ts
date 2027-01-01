import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { getSession, logEvent } = vi.hoisted(() => ({ getSession: vi.fn(), logEvent: vi.fn() }));
vi.mock("../src/lib/session", () => ({ getSession }));
vi.mock("../src/lib/audit", () => ({ logEvent }));

import { GET } from "../src/app/api/doctor/drug/route";

// رد وهمي بدل الاتصال الحقيقي بـ openFDA
const fetchMock = vi.fn();
const search = (name: string) =>
  GET(new Request(`http://localhost:3000/api/doctor/drug?name=${encodeURIComponent(name)}`));

describe("Medication search API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    getSession.mockResolvedValue({ id: 1, role: "doctor" });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("rejects users who are not doctors", async () => {
    getSession.mockResolvedValue({ id: 1, role: "patient" });
    expect((await search("ibuprofen")).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects an invalid name without calling the external service", async () => {
    expect((await search("دواء")).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns the medication details and records the search", async () => {
    fetchMock.mockResolvedValue(
      Response.json({
        results: [{ openfda: { generic_name: ["IBUPROFEN"] }, purpose: ["Pain reliever"], warnings: ["Warning"] }],
      })
    );
    const body = await (await search("ibuprofen")).json();
    expect(body.data).toEqual({
      genericName: "IBUPROFEN", brandName: null, usage: "Pain reliever", warnings: "Warning",
    });
    expect(logEvent).toHaveBeenCalledOnce();
  });

  it("returns 404 when the medication is not found", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 404 }));
    expect((await search("zzzz")).status).toBe(404);
  });

  it("returns 502 when the external service is unavailable", async () => {
    fetchMock.mockRejectedValue(new Error("network down"));
    expect((await search("ibuprofen")).status).toBe(502);
  });
});
