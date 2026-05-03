import { APIEvent } from "@solidjs/start/server";
import { FractalMemory } from "../../memory/fractal-db";
import { executeSkill } from "../../skills/registry";

/**
 * Executes a skill from the Antigravity IDE registry.
 * This is an Edge-native API endpoint running on Cloudflare Workers (via SolidStart).
 */
export async function POST({ request, env }: APIEvent) {
  try {
    const body = await request.json();
    const { skillName, input } = body;

    if (!skillName) {
      return new Response(JSON.stringify({ error: "skillName is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    // Initialize the Fractal Memory using the environment context from Cloudflare
    const memory = new FractalMemory(env);

    // Execute the skill dynamically (Rich Hickey: Composition of pure functions)
    const result = await executeSkill(skillName, 'global-context', input);

    // Record the learning to the Fractal DB
    await memory.updateLearning(`skill-execution:${skillName}`, `Executed at ${new Date().toISOString()} returning ${result}`);

    return new Response(JSON.stringify({ success: true, result }), {
        headers: { "Content-Type": "application/json" }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
    });
  }
}
