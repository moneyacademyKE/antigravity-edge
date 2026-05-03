import { expect, test, vi, describe, beforeEach } from "bun:test";
import { BrowserHarness } from "../src/harness";
import { mockEnv, mockCtx } from "./mocks";

// Mock the DurableObject base class
vi.mock("cloudflare:workers", () => ({
  DurableObject: class {
    ctx: any;
    env: any;
    state: any;
    constructor(ctx: any, env: any) {
      this.ctx = ctx;
      this.env = env;
      this.state = { id: { toString: () => "mock-id" } };
    }
  }
}));

// Mock Puppeteer
vi.mock("@cloudflare/puppeteer", () => ({
  default: {
    launch: vi.fn().mockResolvedValue({
      newPage: vi.fn().mockResolvedValue({
        goto: vi.fn(),
        setViewport: vi.fn(),
        url: () => "http://test.com",
        screenshot: vi.fn().mockResolvedValue("screenshot-data")
      }),
      pages: vi.fn().mockResolvedValue([])
    })
  }
}));

describe("BrowserHarness", () => {
  let harness: BrowserHarness;

  beforeEach(() => {
    vi.clearAllMocks();
    harness = new BrowserHarness(mockCtx, mockEnv);
  });

  test("constructor initializes tables", () => {
    expect(mockCtx.storage.sql.exec).toHaveBeenCalledWith(expect.stringContaining("CREATE TABLE IF NOT EXISTS browser_history"));
    expect(mockCtx.storage.sql.exec).toHaveBeenCalledWith(expect.stringContaining("INSERT OR IGNORE INTO agent_state"));
  });

  test("fetch /history returns data", async () => {
    const mockHistory = [{ id: 1, thought: "test" }];
    mockCtx.storage.sql.exec.mockReturnValue({ toArray: () => mockHistory });

    const req = new Request("http://harness/history");
    const res = await harness.fetch(req);
    const data = await res.json();

    expect(data).toEqual(mockHistory);
  });

  test("fetch /browse starts execution", async () => {
    const goal = "test goal";
    const req = new Request("http://harness/browse", {
      method: "POST",
      body: JSON.stringify({ goal })
    });
    
    const res = await harness.fetch(req);
    const data = await res.json();

    expect(data.status).toBe("started");
    expect(data.goal).toBe(goal);
  });

  test("fetch /pause and /resume updates status", async () => {
    const pauseReq = new Request("http://harness/pause");
    const pauseRes = await harness.fetch(pauseReq);
    expect(await pauseRes.json()).toEqual({ status: "paused" });

    const resumeReq = new Request("http://harness/resume");
    const resumeRes = await harness.fetch(resumeReq);
    expect(await resumeRes.json()).toEqual({ status: "running" });
  });

  test("fetch /ws rejects non-websocket", async () => {
    const req = new Request("http://harness/ws");
    const res = await harness.fetch(req);
    expect(res.status).toBe(426);
  });

  test("broadcast sends messages to all sessions", () => {
    const ws1 = { readyState: 1, send: vi.fn() };
    const ws2 = { readyState: 1, send: vi.fn() };
    (harness as any).sessions.add(ws1);
    (harness as any).sessions.add(ws2);

    harness.broadcast({ test: "data" });

    expect(ws1.send).toHaveBeenCalledWith(JSON.stringify({ test: "data" }));
    expect(ws2.send).toHaveBeenCalledWith(JSON.stringify({ test: "data" }));
  });

  test("fetch /ws accepts websocket upgrade", async () => {
    const req = new Request("http://harness/ws", {
      headers: { "Upgrade": "websocket" }
    });
    const res = await harness.fetch(req);
    expect(res.status).toBe(101);
  });

  test("fetch returns 404 for unknown path", async () => {
    const req = new Request("http://harness/unknown");
    const res = await harness.fetch(req);
    expect(res.status).toBe(404);
  });

  test("compactMemory updates state and reports to swarm", async () => {
    vi.spyOn(harness, "invokeLLM").mockResolvedValue("new summary");
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue({ ok: true } as any);

    await harness.compactMemory("goal", "old", "recent");

    expect(mockCtx.storage.sql.exec).toHaveBeenCalledWith(expect.stringContaining("UPDATE agent_state"), "new summary");
    expect(fetchSpy).toHaveBeenCalledWith("http://swarm/report", expect.any(Object));
  });

  test("invokeLLM falls back on OpenRouter failure", async () => {
    vi.spyOn(global, "fetch").mockRejectedValue(new Error("OR Down"));
    mockEnv.AI.run.mockResolvedValue({ response: "cf-response" });

    const response = await harness.invokeLLM("test prompt");
    expect(response).toBe("cf-response");
  });
});
