import { expect, vi } from "bun:test";

export const mockEnv = {
  AI: {
    run: vi.fn()
  },
  BROWSER_HARNESS: {
    idFromName: vi.fn(),
    get: vi.fn()
  },
  SWARM_MANAGER: {
    idFromName: vi.fn(),
    get: vi.fn()
  },
  BROWSER: {
    fetch: vi.fn()
  },
  OPENROUTER_API_KEY: "test-key"
};

export const mockCtx = {
  id: {
    toString: () => "mock-id"
  },
  storage: {
    sql: {
      exec: vi.fn(),
      get: vi.fn(),
      put: vi.fn()
    }
  },
  waitUntil: vi.fn()
};
