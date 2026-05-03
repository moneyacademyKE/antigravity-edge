import { expect, test, vi, describe, beforeEach } from "bun:test";
import { FractalMemory } from "../src/memory/fractal-db";

describe("FractalMemory", () => {
  let memory: FractalMemory;
  const mockKV = {
    get: vi.fn(),
    put: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
    memory = new FractalMemory({ AARONDB_KV: mockKV }, mockKV);
  });

  test("getPattern retrieves from KV", async () => {
    mockKV.get.mockResolvedValue("test pattern");
    const result = await memory.getPattern("test");
    expect(result).toBe("test pattern");
    expect(mockKV.get).toHaveBeenCalledWith("patterns:test");
  });

  test("getPattern handles missing get function", async () => {
    const memoryNoGet = new FractalMemory({ AARONDB_KV: mockKV }, { AARONDB_KV: mockKV });
    mockKV.get.mockResolvedValue("direct-kv");
    const result = await memoryNoGet.getPattern("test");
    expect(result).toBe("direct-kv");
  });

  test("getPattern returns null if no storage found", async () => {
    const memoryNoStorage = new FractalMemory({}, {});
    const result = await memoryNoStorage.getPattern("test");
    expect(result).toBeNull();
  });

  test("updateLearning puts to KV", async () => {
    await memory.updateLearning("topic", "content");
    expect(mockKV.put).toHaveBeenCalledWith("learnings:topic", expect.stringContaining("content"));
  });

  test("sync returns true", async () => {
    expect(await memory.sync()).toBe(true);
  });
});
