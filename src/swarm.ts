import { DurableObject } from "cloudflare:workers";

export class SwarmManager extends DurableObject {
  constructor(state: any, env: any) {
    super(state, env);
    this.ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS swarm_tasks (
        id TEXT PRIMARY KEY,
        goal TEXT,
        status TEXT,
        summary TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }

  async fetch(request: Request) {
    const url = new URL(request.url);

    if (url.pathname === "/launch") {
      const { goal } = await request.json();
      return this.launchSwarm(goal);
    }

    if (url.pathname === "/report") {
      const { taskId, summary } = await request.json();
      this.ctx.storage.sql.exec("UPDATE swarm_tasks SET summary = ?, status = 'completed' WHERE id = ?", summary, taskId);
      return new Response(JSON.stringify({ status: "recorded" }));
    }

    if (url.pathname === "/status") {
      const tasks = this.ctx.storage.sql.exec("SELECT * FROM swarm_tasks").toArray();
      return new Response(JSON.stringify(tasks));
    }

    if (url.pathname === "/synthesize") {
      const tasks = this.ctx.storage.sql.exec("SELECT goal, summary FROM swarm_tasks WHERE status = 'completed'").toArray();
      if (tasks.length === 0) return new Response(JSON.stringify({ status: "pending", message: "No completed tasks yet." }));

      const context = tasks.map(t => `Goal: ${t.goal}\nSummary: ${t.summary}`).join("\n---\n");
      const prompt = `You are a Global Synthesis Engine. Based on the following parallel agent research, provide a single, unified executive summary that answers the main goal.
      
RESEARCH DATA:
${context}

FINAL REPORT:`;

      const briefing = await this.invokeLLM(prompt);
      return new Response(JSON.stringify({ status: "finalized", briefing }));
    }

    return new Response("Not Found", { status: 404 });
  }

  async launchSwarm(goal: string) {
    try {
        // 1. Decompose Goal using LLM
        const prompt = `Goal: ${goal}
Decompose this goal into 3 distinct, parallel sub-tasks for a browser agent.
Return ONLY a JSON array of objects: [{"id": "task-1", "subgoal": "..."}]`;

        const responseText = await this.invokeLLM(prompt);
        
        // Extract JSON array using regex
        const jsonMatch = responseText.match(/\[[\s\S]*\]/);
        if (!jsonMatch) throw new Error("No JSON array found in LLM response: " + responseText);
        
        const subtasks = JSON.parse(jsonMatch[0]);

        // 2. Spawn Agents
        for (const task of subtasks) {
          this.ctx.storage.sql.exec("INSERT OR REPLACE INTO swarm_tasks (id, goal, status) VALUES (?, ?, 'running')", task.id, task.subgoal);
          
          const id = this.env.BROWSER_HARNESS.idFromName(task.id);
          const stub = this.env.BROWSER_HARNESS.get(id);
          
          // Fire and forget launch
          this.ctx.waitUntil(stub.fetch(new Request("http://harness/browse", {
            method: "POST",
            body: JSON.stringify({ goal: task.subgoal })
          })));
        }

        return new Response(JSON.stringify({ status: "swarm-launched", count: subtasks.length }));
    } catch (e: any) {
        return new Response(JSON.stringify({ status: "error", message: e.message, stack: e.stack }), { status: 500 });
    }
  }

  async invokeLLM(prompt: string) {
    const orKey = this.env.OPENROUTER_API_KEY;
    const orModel = "nvidia/nemotron-3-super:free";

    try {
      if (!orKey) throw new Error("No OpenRouter API key");

      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${orKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://antigravity.edge",
          "X-Title": "Antigravity Edge Swarm"
        },
        body: JSON.stringify({
          model: orModel,
          messages: [{ role: "user", content: prompt }]
        })
      });

      if (!res.ok) throw new Error(`OpenRouter failed: ${res.status}`);
      const data = await res.json() as any;
      return data.choices[0].message.content;

    } catch (e) {
      console.warn("OpenRouter failed, falling back to Cloudflare AI:", e);
      const res = await this.env.AI.run("@cf/meta/llama-3-8b-instruct", { prompt });
      return res.response;
    }
  }
}
