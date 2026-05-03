# Antigravity Edge Learnings

## Edge-Native Portability
- **Fractal Memory vs. Context Windows**: Relying entirely on LLM context windows is fragile. By persisting the memory to `aarondb-edge` (which leverages Cloudflare KV), the IDE retains architectural context across sessions without local file system (`.agent/`) dependencies.
- **Isolates over Processes**: Shifting from Node.js `child_process` execution to V8 isolates (Cloudflare Workers) forces skills to be written as pure functions, reducing side effects and adhering to "Simple Made Easy".
- **SolidStart + Bun**: Using Bun for rapid dependency resolution and SolidStart for isomorphic UI/API routing provides a frictionless path to deploy complex "Vibe Coding" IDE interfaces to the edge.

## Edge AI Inference
- **Swarm Inference**: Integrating `@cloudflare/ai` (`env.AI`) natively into the Edge Worker transforms the IDE into a global swarm. Inference happens closest to the user without external round-trips to vendor APIs like OpenAI or Anthropic, ensuring extreme low latency for "Vibe Coding".
- **Mixture of Experts (MoE)**: By migrating to models like Gemma 4 26B (A4B), we leverage massive context windows (256k) and deep reasoning ("thinking" modes) while only activating a fraction of the parameters (4B) at the edge, perfectly balancing Power and Speed.

## Frontend & Composition
- **Isomorphic Routing**: Using SolidStart v1 with Vinxi allows us to treat the UI and the AI Swarm as a single, unified codebase. The API routes and UI components share types and logic, drastically reducing "accidental complexity".
- **Nitro Adapters**: Deploying to `cloudflare_module` ensures that our entire dashboard is compiled into a single V8 isolate script, maximizing deployment speed and minimizing worker startup latency.

## Browser Run (The Harness)
- **Browser Run over Local Chrome**: Using Cloudflare's Browser Run (formerly Browser Rendering) eliminates the need for managing local browser instances. The browser becomes a "Compute Resource" that we connect to via CDP (Chrome DevTools Protocol).
- **Agentic Navigation**: Frameworks like Stagehand allow the agent to reason about a UI's intention rather than relying on brittle CSS selectors. This is the key to a self-healing browser harness.
