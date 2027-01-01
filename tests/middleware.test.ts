import { describe, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "../src/middleware";
import { createToken } from "../src/lib/token";

vi.stubEnv("SESSION_SECRET", "test-secret-for-automated-tests-only");

// بنعمل طلب وهمي لمسار معين بدور معين
const visit = async (path: string, role?: string) => {
  const request = new NextRequest(`http://localhost:3000${path}`);
  if (role) request.cookies.set("session_user", await createToken({ id: 1, role }));
  const response = await middleware(request);
  const location = response.headers.get("location");
  return { status: response.status, redirect: location && new URL(location).pathname };
};

describe("Access control middleware", () => {
  it("rejects admin API requests without login", async () => {
    expect((await visit("/api/admin/patients")).status).toBe(401);
  });

  it("rejects admin API requests from a patient", async () => {
    expect((await visit("/api/admin/patients", "patient")).status).toBe(401);
  });

  it("redirects visitors without login to the login page", async () => {
    for (const path of ["/admin", "/doctor", "/patient"]) {
      expect((await visit(path)).redirect).toBe("/login");
    }
  });

  it("allows each role to open its own page", async () => {
    expect((await visit("/admin", "ADMIN")).redirect).toBeNull();
    expect((await visit("/doctor", "doctor")).redirect).toBeNull();
    expect((await visit("/patient", "patient")).redirect).toBeNull();
  });

  it("prevents a patient from opening admin and doctor pages", async () => {
    expect((await visit("/admin", "patient")).redirect).toBe("/login");
    expect((await visit("/doctor", "patient")).redirect).toBe("/login");
  });

  it("rejects a session cookie that was written by hand", async () => {
    const request = new NextRequest("http://localhost:3000/api/admin/patients");
    request.cookies.set("session_user", JSON.stringify({ id: 1, role: "ADMIN" }));
    expect((await middleware(request)).status).toBe(401);
  });
});
