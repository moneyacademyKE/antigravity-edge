import { DurableObject } from "cloudflare:workers";
import puppeteer from "@cloudflare/puppeteer";

export class BrowserHarness extends DurableObject {
  private browser: any = null;
  private sessions: Set<WebSocket> = new Set();

  constructor(state: any, env: any) {
    super(state, env);
  }

  async fetch(request: Request) {
    const url = new URL(request.url);
    
    if (url.pathname === "/ws") {
      const upgradeHeader = request.headers.get("Upgrade");
      if (!upgradeHeader || upgradeHeader !== "websocket") {
        return new Response("Expected Upgrade: websocket", { status: 426 });
      }

      const [client, server] = new WebSocketPair();
      await this.handleSession(server);
      return new Response(null, { status: 101, webSocket: client });
    }

    if (url.pathname === "/browse") {
      const { goal } = await request.json();
      return this.executeGoal(goal);
    }

    return new Response("Not Found", { status: 404 });
  }

  async handleSession(ws: WebSocket) {
    ws.accept();
    this.sessions.add(ws);

    ws.addEventListener("message", async (msg) => {
      // Handle manual commands from the user (click, type, etc.)
      console.log("Received manual command:", msg.data);
    });

    ws.addEventListener("close", () => {
      this.sessions.delete(ws);
    });

    // Start streaming screenshots if the browser is active
    this.startStreaming(ws);
  }

  async startStreaming(ws: WebSocket) {
    if (!this.browser) return;
    
    // Periodically send screenshots to the client
    const interval = setInterval(async () => {
      if (ws.readyState !== WebSocket.OPEN) {
        clearInterval(interval);
        return;
      }

      try {
        const pages = await this.browser.pages();
        if (pages.length > 0) {
          const screenshot = await pages[0].screenshot({ type: 'jpeg', quality: 30 });
          ws.send(screenshot);
        }
      } catch (e) {
        console.error("Screenshot error:", e);
      }
    }, 500); // 2 FPS for Live View
  }

  async executeGoal(goal: string) {
    if (!this.browser) {
      this.browser = await puppeteer.launch(this.env.BROWSER);
    }

    const page = await this.browser.newPage();
    
    // Logic to use AI to navigate based on the goal
    // We would call this.env.AI here to get the next step
    // For now, let's just go to Google as a placeholder
    await page.goto("https://www.google.com");
    
    return new Response(JSON.stringify({ status: "success", goal }), {
      headers: { "Content-Type": "application/json" }
    });
  }
}
