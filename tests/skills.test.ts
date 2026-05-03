import { expect, test, vi, describe, beforeEach } from "bun:test";
import { executeSkill } from "../src/skills/registry";

describe("Skill Registry", () => {
  const mockEnv = {
    AI: {
      run: vi.fn()
    },
    BROWSER_HARNESS: {
      idFromName: vi.fn().mockReturnValue("mock-id"),
      get: vi.fn().mockReturnValue({
        fetch: vi.fn().mockResolvedValue({
          json: () => Promise.resolve({ goal: "test-goal" })
        })
      })
    }
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockEnv.AI.run.mockResolvedValue({ response: "mock-response" });
  });

  const aiSkills = [
    "distill", "harden", "polish", "overdrive", "animate", "adapt",
    "arrange", "audit", "bolder", "clarify", "colorize", "critique",
    "delight", "extract", "normalize", "onboard", "optimize", "quieter",
    "typeset", "frontend-design"
  ];

  for (const skillName of aiSkills) {
    test(`skill: ${skillName} invokes LLM`, async () => {
      const result = await executeSkill(skillName, mockEnv, "input text");
      expect(result).toBe("mock-response");
      expect(mockEnv.AI.run).toHaveBeenCalled();
    });
  }

  test("skill: browse invokes Durable Object", async () => {
    const result = await executeSkill("browse", mockEnv, "browse goal");
    expect(result).toContain("Browser Swarm Initiated");
    expect(mockEnv.BROWSER_HARNESS.idFromName).toHaveBeenCalledWith("global-harness");
  });

  test("throws error for unknown skill", async () => {
    expect(executeSkill("unknown", mockEnv, "input"))
      .rejects.toThrow("is not available");
  });

  test("throws error if AI binding is missing", async () => {
    const brokenEnv = { AI: null };
    expect(executeSkill("distill", brokenEnv, "input"))
      .rejects.toThrow("env.AI) is missing");
  });

  test("throws error if BROWSER_HARNESS is missing", async () => {
    const brokenEnv = { BROWSER_HARNESS: null };
    expect(executeSkill("browse", brokenEnv, "input"))
      .rejects.toThrow("BROWSER_HARNESS Durable Object binding is missing");
  });
});
