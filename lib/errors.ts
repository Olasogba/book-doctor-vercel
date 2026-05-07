import "server-only";

export class AppError extends Error {
  readonly code: string;
  readonly statusCode: number;
  readonly cause?: unknown;

  constructor(opts: {
    code: string;
    message: string;
    statusCode?: number;
    cause?: unknown;
  }) {
    super(opts.message);
    this.name = "AppError";
    this.code = opts.code;
    this.statusCode = opts.statusCode ?? 500;
    this.cause = opts.cause;
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Unauthorized") {
    super({ code: "unauthorized", message, statusCode: 401 });
    this.name = "UnauthorizedError";
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Not found") {
    super({ code: "not_found", message, statusCode: 404 });
    this.name = "NotFoundError";
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super({ code: "validation_error", message, statusCode: 400 });
    this.name = "ValidationError";
  }
}

export type ActionResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };

export function toActionResult<T>(value: T): ActionResult<T> {
  return { ok: true, data: value };
}

export function actionError(
  err: unknown,
  fallbackMessage = "Something went wrong",
): ActionResult<never> {
  if (err instanceof AppError) {
    return { ok: false, error: { code: err.code, message: err.message } };
  }
  return {
    ok: false,
    error: {
      code: "internal_error",
      message: err instanceof Error ? err.message : fallbackMessage,
    },
  };
}
