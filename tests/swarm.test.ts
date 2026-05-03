import { expect, test, vi, describe, beforeEach } from "bun:test";
import { SwarmManager } from "../src/swarm";
import { mockEnv, mockCtx } from "./mocks";

// Mock the DurableObject base class
vi.mock("cloudflare:workers", () => ({
  DurableObject: class {
    ctx: any;
    env: any;
    constructor(ctx: any, env: any) {
      this.ctx = ctx;
      this.env = env;
    }
  }
}));

describe("SwarmManager", () => {
  let swarm: SwarmManager;

  beforeEach(() => {
    vi.clearAllMocks();
    swarm = new SwarmManager(mockCtx, mockEnv);
  });

  test("constructor initializes database", () => {
    expect(mockCtx.storage.sql.exec).toHaveBeenCalledWith(expect.stringContaining("CREATE TABLE IF NOT EXISTS swarm_tasks"));
  });

  test("fetch /status returns tasks", async () => {
    const mockTasks = [{ id: "1", goal: "test", status: "running" }];
    mockCtx.storage.sql.exec.mockReturnValue({ toArray: () => mockTasks });

    const req = new Request("http://swarm/status");
    const res = await swarm.fetch(req);
    const data = await res.json();

    expect(data).toEqual(mockTasks);
  });

  test("fetch returns 404 for unknown path", async () => {
    const req = new Request("http://swarm/unknown");
    const res = await swarm.fetch(req);
    expect(res.status).toBe(404);
  });

  test("fetch /report updates task status", async () => {
    const taskId = "task-1";
    const summary = "done";

    const req = new Request("http://swarm/report", {
      method: "POST",
      body: JSON.stringify({ taskId, summary })
    });
    
    const res = await swarm.fetch(req);
    const data = await res.json();

    expect(data.status).toBe("recorded");
    expect(mockCtx.storage.sql.exec).toHaveBeenCalledWith(expect.stringContaining("UPDATE swarm_tasks"), summary, taskId);
  });

  test("fetch /launch triggers swarm launch", async () => {
    const goal = "test goal";
    const subtasks = [{ id: "task-1", subgoal: "sub-1" }];
    
    vi.spyOn(swarm, "invokeLLM").mockResolvedValue(JSON.stringify(subtasks));
    mockEnv.BROWSER_HARNESS.idFromName.mockReturnValue("mock-id");
    mockEnv.BROWSER_HARNESS.get.mockReturnValue({ fetch: vi.fn() });

    const req = new Request("http://swarm/launch", {
      method: "POST",
      body: JSON.stringify({ goal })
    });
    
    const res = await swarm.fetch(req);
    const data = await res.json();

    expect(data.status).toBe("swarm-launched");
  });

  test("launchSwarm handles LLM errors", async () => {
    vi.spyOn(swarm, "invokeLLM").mockRejectedValue(new Error("LLM Down"));
    
    const res = await swarm.launchSwarm("goal");
    const data = await res.json();
    
    expect(res.status).toBe(500);
    expect(data.status).toBe("error");
    expect(data.message).toBe("LLM Down");
  });

  test("invokeLLM falls back to CF AI on OpenRouter failure", async () => {
    // Mock fetch to fail
    global.fetch = vi.fn().mockRejectedValue(new Error("OR Down"));
    mockEnv.AI.run.mockResolvedValue({ response: "cf-response" });

    const response = await swarm.invokeLLM("test prompt");
    expect(response).toBe("cf-response");
    expect(mockEnv.AI.run).toHaveBeenCalled();
  });
});
