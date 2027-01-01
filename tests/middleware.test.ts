import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "../src/middleware";

// بنعمل طلب وهمي لمسار معين بدور معين
const visit = (path: string, role?: string) => {
  const request = new NextRequest(`http://localhost:3000${path}`);
  if (role) request.cookies.set("session_user", JSON.stringify({ id: 1, role }));
  const response = middleware(request);
  const location = response.headers.get("location");
  return { status: response.status, redirect: location && new URL(location).pathname };
};

describe("Access control middleware", () => {
  it("rejects admin API requests without login", () => {
    expect(visit("/api/admin/patients").status).toBe(401);
  });

  it("rejects admin API requests from a patient", () => {
    expect(visit("/api/admin/patients", "patient").status).toBe(401);
  });

  it("redirects visitors without login to the login page", () => {
    for (const path of ["/admin", "/doctor", "/patient"]) {
      expect(visit(path).redirect).toBe("/login");
    }
  });

  it("allows each role to open its own page", () => {
    expect(visit("/admin", "ADMIN").redirect).toBeNull();
    expect(visit("/doctor", "doctor").redirect).toBeNull();
    expect(visit("/patient", "patient").redirect).toBeNull();
  });

  it("prevents a patient from opening admin and doctor pages", () => {
    expect(visit("/admin", "patient").redirect).toBe("/login");
    expect(visit("/doctor", "patient").redirect).toBe("/login");
  });
});
