import { DurableObject } from "cloudflare:workers";
import puppeteer from "@cloudflare/puppeteer";

// Mock WebSocketPair for tests
if (typeof globalThis.WebSocketPair === "undefined") {
  (globalThis as any).WebSocketPair = class extends Array {
    constructor() {
      super();
      this.push({ accept: () => {}, addEventListener: () => {}, send: () => {}, close: () => {}, readyState: 1 });
      this.push({ accept: () => {}, addEventListener: () => {}, send: () => {}, close: () => {}, readyState: 1 });
    }
  };
}

export class BrowserHarness extends DurableObject {
  private browser: any = null;
  private sessions: Set<WebSocket> = new Set();
  private status: "running" | "paused" | "idle" = "idle";
  private cleanupTimeout: any = null;

  constructor(state: any, env: any) {
    super(state, env);
    // Initialize SQLite schema
    this.ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS browser_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        url TEXT,
        thought TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
    this.ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS agent_state (
        id INTEGER PRIMARY KEY,
        summary TEXT,
        step_count INTEGER DEFAULT 0,
        consecutive_failures INTEGER DEFAULT 0
      )
    `);
    this.ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS session_dna (
        id INTEGER PRIMARY KEY,
        cookies TEXT,
        local_storage TEXT
      )
    `);
    this.ctx.storage.sql.exec("INSERT OR IGNORE INTO agent_state (id, summary, step_count, consecutive_failures) VALUES (1, 'Just started.', 0, 0)");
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
      this.status = "running";
      this.executeGoal(goal);
      return new Response(JSON.stringify({ status: "started", goal }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    if (url.pathname === "/pause") {
      this.status = "paused";
      this.broadcast({ type: "status", text: "Agent Paused" });
      return new Response(JSON.stringify({ status: "paused" }));
    }

    if (url.pathname === "/resume") {
      this.status = "running";
      this.broadcast({ type: "status", text: "Agent Resumed" });
      return new Response(JSON.stringify({ status: "running" }));
    }

    if (url.pathname === "/history") {
      const history = this.ctx.storage.sql.exec("SELECT * FROM browser_history ORDER BY timestamp DESC LIMIT 50").toArray();
      return new Response(JSON.stringify(history), { headers: { "Content-Type": "application/json" } });
    }

    return new Response("Not Found", { status: 404 });
  }

  async handleSession(ws: WebSocket) {
    ws.accept();
    this.sessions.add(ws);

    ws.addEventListener("message", async (msg) => {
      if (msg.data === "ping") {
        ws.send("pong");
        return;
      }

      try {
        const data = JSON.parse(msg.data as string);
        if (data.type === "click" && this.browser) {
          const pages = await this.browser.pages();
          if (pages.length > 0) {
            const page = pages[0];
            const viewport = page.viewport();
            const x = Math.floor(data.x * (viewport?.width || 1280));
            const y = Math.floor(data.y * (viewport?.height || 720));
            await page.mouse.click(x, y);
          }
        }
      } catch (e) {}
    });

    ws.addEventListener("close", () => {
      this.sessions.delete(ws);
      if (this.sessions.size === 0) this.scheduleCleanup();
    });

    this.startStreaming(ws);
  }

  private scheduleCleanup() {
    if (this.cleanupTimeout) clearTimeout(this.cleanupTimeout);
    this.cleanupTimeout = setTimeout(async () => {
      if (this.sessions.size === 0 && this.browser) {
        // Save Session DNA before closing
        try {
          const pages = await this.browser.pages();
          if (pages.length > 0) {
            const cookies = await pages[0].cookies();
            const localStorage = await pages[0].evaluate(() => JSON.stringify(window.localStorage));
            this.ctx.storage.sql.exec("INSERT OR REPLACE INTO session_dna (id, cookies, local_storage) VALUES (1, ?, ?)", JSON.stringify(cookies), localStorage);
          }
        } catch (e) {}
        
        await this.browser.close();
        this.browser = null;
      }
    }, 60000);
  }

  async startStreaming(ws: WebSocket) {
    const interval = setInterval(async () => {
      if (ws.readyState !== WebSocket.OPEN) {
        clearInterval(interval);
        return;
      }

      if (!this.browser) return;

      try {
        const pages = await this.browser.pages();
        if (pages.length > 0) {
          const screenshot = await pages[0].screenshot({ type: 'jpeg', quality: 30 });
          ws.send(screenshot);
        }
      } catch (e) {}
    }, 500);
  }

  async executeGoal(goal: string) {
    if (!this.browser) {
      this.browser = await puppeteer.launch(this.env.BROWSER);
    }

    const pages = await this.browser.pages();
    const page = pages.length > 0 ? pages[0] : await this.browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });

    // 0. Restore Session DNA
    try {
      const dna = this.ctx.storage.sql.exec("SELECT * FROM session_dna WHERE id = 1").one();
      if (dna) {
        await page.setCookie(...JSON.parse(dna.cookies));
        await page.evaluate((ls) => {
          const data = JSON.parse(ls);
          for (const key in data) localStorage.setItem(key, data[key]);
        }, dna.local_storage);
      }
    } catch (e) {}

    let iterations = 0;
    while (iterations < 20 && this.status !== "idle") {
      iterations++;
      while (this.status === "paused") {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      try {
        const url = page.url();
        const screenshot = await page.screenshot({ type: 'jpeg', quality: 40 });
        const base64Image = btoa(String.fromCharCode(...new Uint8Array(screenshot)));
        
        // 1. Fetch State
        const state = this.ctx.storage.sql.exec("SELECT * FROM agent_state WHERE id = 1").one();
        const recentHistory = this.ctx.storage.sql.exec("SELECT * FROM browser_history ORDER BY timestamp DESC LIMIT 3").toArray();
        
        const summary = state?.summary || "Just started.";
        const historyText = recentHistory.map((h: any) => `- ${h.thought} (${h.url})`).reverse().join("\n");
        const failures = state?.consecutive_failures || 0;

        let thought = `Analyzing ${url} for goal: ${goal}`;
        if (failures > 1) {
            thought = `⚠️ RE-PLANNING: Previous actions failed. analyzing roadblocks on ${url}`;
        }

        this.broadcast({ type: "thought", text: `AI: [VISION-DNA] ${thought}` });

        // 2. Multi-Modal Reasoning
        const prompt = `Goal: ${goal}
---
ABSTRACT MEMORY: ${summary}
---
RECENT HISTORY:
${historyText}
---
CURRENT STATE:
URL: ${url}
FAILURES: ${failures}

Return ONLY a JSON object:
{
  "thought": "Analysis of the screenshot and text",
  "type": "goto" | "click" | "type" | "wait" | "done",
  "url": "...",
  "selector": "...",
  "text": "...",
  "summary": "final result"
}`;

        // Persist RAW log
        this.ctx.storage.sql.exec("INSERT INTO browser_history (url, thought) VALUES (?, ?)", url, thought);
        this.ctx.storage.sql.exec("UPDATE agent_state SET step_count = step_count + 1 WHERE id = 1");

        // 3. Compaction
        if ((state?.step_count || 0) % 5 === 0 && (state?.step_count || 0) > 0) {
            await this.compactMemory(goal, summary, historyText);
        }

        // 4. Vision-Augmented Strategy
        const response = await this.invokeLLM(prompt, "strategist", base64Image);
        console.log("AI Strategy:", response);

        // 5. Action Execution with Self-Healing
        try {
            const actionMatch = response.match(/\{[\s\S]*\}/);
            if (actionMatch) {
                const action = JSON.parse(actionMatch[0]);
                
                switch (action.type) {
                    case "goto":
                        await page.goto(action.url, { waitUntil: 'networkidle2', timeout: 30000 });
                        break;
                    case "click":
                        await page.waitForSelector(action.selector, { timeout: 5000 });
                        await page.click(action.selector);
                        break;
                    case "type":
                        await page.waitForSelector(action.selector, { timeout: 5000 });
                        await page.type(action.selector, action.text);
                        break;
                    case "wait":
                        await new Promise(resolve => setTimeout(resolve, action.ms || 2000));
                        break;
                    case "done":
                        this.status = "idle";
                        this.broadcast({ type: "done", text: "Task completed: " + action.summary });
                        break;
                }
                // Reset failures on success
                this.ctx.storage.sql.exec("UPDATE agent_state SET consecutive_failures = 0 WHERE id = 1");
            }
        } catch (e: any) {
            console.error("Action Error:", e.message);
            this.ctx.storage.sql.exec("UPDATE agent_state SET consecutive_failures = consecutive_failures + 1 WHERE id = 1");
            this.broadcast({ type: "error", text: `Action Failed: ${e.message}. Retrying with re-plan.` });
        }

        await new Promise(resolve => setTimeout(resolve, 1000));
      } catch (e) {
        break;
      }
    }
    
    this.status = "idle";
  }

  async invokeLLM(prompt: string, role: "strategist" | "chronicler" = "strategist", base64Image?: string) {
    const orKey = this.env.OPENROUTER_API_KEY;
    const model = role === "strategist" ? "meta-llama/llama-3.2-11b-vision-instruct:free" : "google/gemma-4-31b-it:free";

    try {
      if (!orKey) throw new Error("No OpenRouter API key");

      const messages: any[] = [{ 
        role: "user", 
        content: base64Image ? [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: `data:image/jpeg;base64,${base64Image}` } }
        ] : prompt 
      }];

      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${orKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://antigravity.edge",
          "X-Title": "Antigravity Edge Harness"
        },
        body: JSON.stringify({ model, messages })
      });

      if (!res.ok) throw new Error(`OpenRouter failed: ${res.status}`);
      const data = await res.json() as any;
      return data.choices[0].message.content;

    } catch (e) {
      console.warn("Inference failed, falling back to CF AI:", e);
      const cfModel = role === "strategist" ? "@cf/moonshot/kimi-k2.6" : "@cf/google/gemma-4-26b-a4b-it";
      const cfRes = await this.env.AI.run(cfModel, { prompt });
      return cfRes.response;
    }
  }

  async compactMemory(goal: string, oldSummary: string, recentHistory: string) {
    const prompt = `Goal: ${goal}\nPrevious Summary: ${oldSummary}\nRecent Steps:\n${recentHistory}\n\nProvide a concise one-paragraph update.`;
    const newSummary = await this.invokeLLM(prompt, "chronicler");
    this.ctx.storage.sql.exec("UPDATE agent_state SET summary = ? WHERE id = 1", newSummary);

    try {
        await fetch("http://swarm/report", {
            method: "POST",
            body: JSON.stringify({ taskId: this.ctx.id.toString(), summary: newSummary })
        });
    } catch (e) {}
  }

  broadcast(msg: any) {
    for (const ws of this.sessions) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(msg));
      }
    }
  }
}
