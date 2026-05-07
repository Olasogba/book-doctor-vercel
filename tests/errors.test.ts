import { describe, it, expect } from "vitest";
import {
  AppError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
  actionError,
  toActionResult,
} from "@/lib/errors";

describe("error classes", () => {
  it("AppError carries code, message, and statusCode", () => {
    const e = new AppError({
      code: "x_failed",
      message: "boom",
      statusCode: 502,
    });
    expect(e.code).toBe("x_failed");
    expect(e.message).toBe("boom");
    expect(e.statusCode).toBe(502);
  });

  it("UnauthorizedError defaults to 401", () => {
    const e = new UnauthorizedError();
    expect(e.statusCode).toBe(401);
    expect(e.code).toBe("unauthorized");
  });

  it("NotFoundError defaults to 404", () => {
    const e = new NotFoundError();
    expect(e.statusCode).toBe(404);
  });

  it("ValidationError defaults to 400", () => {
    const e = new ValidationError("bad input");
    expect(e.statusCode).toBe(400);
    expect(e.code).toBe("validation_error");
  });
});

describe("toActionResult / actionError", () => {
  it("toActionResult wraps success", () => {
    const r = toActionResult({ id: 1 });
    expect(r).toEqual({ ok: true, data: { id: 1 } });
  });

  it("actionError preserves AppError code and message", () => {
    const e = new ValidationError("name required");
    const r = actionError(e);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.code).toBe("validation_error");
      expect(r.error.message).toBe("name required");
    }
  });

  it("actionError falls back to internal_error for unknown errors", () => {
    const r = actionError("a string");
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.code).toBe("internal_error");
    }
  });

  it("actionError uses Error.message when available", () => {
    const r = actionError(new Error("native"));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.message).toBe("native");
    }
  });
});
