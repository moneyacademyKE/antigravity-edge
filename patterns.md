# Antigravity Edge Patterns

## Distributed Brain Pattern
Instead of reading configuration from local files (`fs.readFile`), the agent queries a distributed KV namespace (`aarondb.get()`). This pattern guarantees that the agent's memory is globally available across all edge locations simultaneously, preventing state drift.

## Pure Skill Execution Pattern
Skills are implemented as HTTP API routes (`src/routes/api/skill.ts`).
1. **Input**: A stateless HTTP POST request containing the skill name and parameters.
2. **Context**: Environment variables (like the KV binding) are injected by the Cloudflare runtime.
3. **Output**: A JSON response representing the transformation.
This isolates side effects and ensures skills can be executed headlessly by other agents or Webhooks.

## Edge Inference Pattern
Rather than constructing complex local HTTP clients to talk to LLMs, the Cloudflare Worker runtime natively injects the `env.AI` binding. We wrap this in an `invokeLLM` pure function that takes a system prompt (representing the "Skill") and the user input. This pattern radically simplifies API composition—turning prompting into standard function calls.

## Glass Dashboard Pattern
The frontend is built using Vanilla CSS with CSS Variables for theme consistency. It leverages `backdrop-filter` and high-transparency panels to create a "glassmorphism" effect that feels modern and premium. Interactions are managed by SolidJS signals, ensuring that the UI reflects the state of the Edge Swarm in real-time with minimal overhead.

## Human-in-the-Loop Pattern
When an agent encounters a roadblock (CAPTCHA, Auth), it emits a `PAUSE` signal to the Fractal Memory. The UI detects this state and prompts the user to take over the Live View. Once resolved, the user sends a `RESUME` signal, allowing the agent to continue its autonomous flow. This pattern bridges the gap between AI autonomy and human oversight.
