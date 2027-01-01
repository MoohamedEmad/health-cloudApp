import { describe, it, expect, vi } from "vitest";
import { AuditService } from "../src/services/AuditService";

// قاعدة بيانات وهمية: بنقدر نمررها لانه الخدمة بتعتمد على interface
const createRepository = () => ({
  save: vi.fn(async () => {}),
  findPage: vi.fn(async () => ({ items: [], total: 0 })),
});

describe("AuditService", () => {
  it("saves an event with the user, action and details", async () => {
    const repository = createRepository();
    await new AuditService(repository).log(1, "LOGIN", "test");
    expect(repository.save).toHaveBeenCalledWith({ userId: 1, action: "LOGIN", details: "test" });
  });

  it("does not stop the main operation when saving fails", async () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const repository = createRepository();
    repository.save.mockRejectedValue(new Error("database down"));
    await expect(new AuditService(repository).log(1, "LOGIN", "test")).resolves.toBeUndefined();
    consoleError.mockRestore();
  });

  it("corrects invalid page numbers and limits the page size to 50", async () => {
    const repository = createRepository();
    await new AuditService(repository).list(-5, 999, "LOGIN");
    expect(repository.findPage).toHaveBeenCalledWith(1, 50, "LOGIN");
  });
});
