// Test-only shim: the real `server-only` package throws when bundled in a
// client environment. Vitest doesn't run in either Next runtime, so we map it
// to a no-op so server-only modules can be imported and tested in isolation.
export {};
