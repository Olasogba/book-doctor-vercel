import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { logger, newRequestId } from "@/lib/logger";

describe("logger", () => {
  let logSpy: ReturnType<typeof vi.spyOn>;
  let warnSpy: ReturnType<typeof vi.spyOn>;
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
    warnSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it("emits info as JSON to console.log", () => {
    logger.info("hello", { foo: "bar" });
    expect(logSpy).toHaveBeenCalledTimes(1);
    const line = logSpy.mock.calls[0][0] as string;
    const parsed = JSON.parse(line);
    expect(parsed.level).toBe("info");
    expect(parsed.msg).toBe("hello");
    expect(parsed.foo).toBe("bar");
    expect(parsed.ts).toBeDefined();
  });

  it("emits warn to console.warn and error to console.error", () => {
    logger.warn("uh oh");
    logger.error("bad");
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it("serializes Error objects safely", () => {
    logger.error("failed", { err: new Error("kaboom") });
    const line = errorSpy.mock.calls[0][0] as string;
    const parsed = JSON.parse(line);
    expect(parsed.err.name).toBe("Error");
    expect(parsed.err.message).toBe("kaboom");
    expect(parsed.err.stack).toBeDefined();
  });

  it("child loggers merge bound fields onto every log line", () => {
    const child = logger.child({ requestId: "req-1", userId: "u_1" });
    child.info("started");
    const line = logSpy.mock.calls[0][0] as string;
    const parsed = JSON.parse(line);
    expect(parsed.requestId).toBe("req-1");
    expect(parsed.userId).toBe("u_1");
  });

  it("call-site fields override bound fields", () => {
    const child = logger.child({ stage: "init" });
    child.info("step", { stage: "render" });
    const line = logSpy.mock.calls[0][0] as string;
    const parsed = JSON.parse(line);
    expect(parsed.stage).toBe("render");
  });
});

describe("newRequestId", () => {
  it("returns a unique string per call", () => {
    const a = newRequestId();
    const b = newRequestId();
    expect(a).not.toBe(b);
    expect(typeof a).toBe("string");
    expect(a.length).toBeGreaterThan(8);
  });
});
