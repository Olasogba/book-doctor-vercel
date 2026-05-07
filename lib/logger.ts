import "server-only";

type Level = "debug" | "info" | "warn" | "error";

type Fields = Record<string, unknown>;

const LEVEL_RANK: Record<Level, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const minLevel: Level =
  (process.env.LOG_LEVEL as Level | undefined) ??
  (process.env.NODE_ENV === "production" ? "info" : "debug");

function emit(level: Level, msg: string, fields?: Fields) {
  if (LEVEL_RANK[level] < LEVEL_RANK[minLevel]) return;

  const record = {
    ts: new Date().toISOString(),
    level,
    msg,
    ...fields,
  };

  const line = JSON.stringify(record, (_k, v) =>
    v instanceof Error ? { name: v.name, message: v.message, stack: v.stack } : v,
  );

  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export type Logger = {
  debug: (msg: string, fields?: Fields) => void;
  info: (msg: string, fields?: Fields) => void;
  warn: (msg: string, fields?: Fields) => void;
  error: (msg: string, fields?: Fields) => void;
  child: (bound: Fields) => Logger;
};

function makeLogger(bound: Fields = {}): Logger {
  const merge = (extra?: Fields): Fields =>
    extra ? { ...bound, ...extra } : bound;

  return {
    debug: (msg, fields) => emit("debug", msg, merge(fields)),
    info: (msg, fields) => emit("info", msg, merge(fields)),
    warn: (msg, fields) => emit("warn", msg, merge(fields)),
    error: (msg, fields) => emit("error", msg, merge(fields)),
    child: (extra) => makeLogger({ ...bound, ...extra }),
  };
}

export const logger = makeLogger();

export function newRequestId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}
