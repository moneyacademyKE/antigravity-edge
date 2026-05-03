import { vi } from "bun:test";

vi.mock("cloudflare:workers", () => ({
  DurableObject: class {
    ctx: any;
    env: any;
    state: any;
    constructor(state: any, env: any) {
      this.ctx = state; // Cloudflare uses state as the first arg in DO constructor
      this.state = state;
      this.env = env;
    }
  }
}));
