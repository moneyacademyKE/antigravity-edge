# Antigravity Edge Learnings

## Edge-Native Portability
- **Fractal Memory vs. Context Windows**: Relying entirely on LLM context windows is fragile. By persisting the memory to `aarondb-edge` (which leverages Cloudflare KV), the IDE retains architectural context across sessions without local file system (`.agent/`) dependencies.
- **Isolates over Processes**: Shifting from Node.js `child_process` execution to V8 isolates (Cloudflare Workers) forces skills to be written as pure functions, reducing side effects and adhering to "Simple Made Easy".
- **SolidStart + Bun**: Using Bun for rapid dependency resolution and SolidStart for isomorphic UI/API routing provides a frictionless path to deploy complex "Vibe Coding" IDE interfaces to the edge.
