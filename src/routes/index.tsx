import { createSignal, For } from "solid-js";
import { Title } from "@solidjs/meta";
import "../app.css";

const SKILLS = [
  { id: "distill", name: "Distill", desc: "Strip unnecessary complexity", icon: "💎" },
  { id: "harden", name: "Harden", desc: "Maximally resilient code", icon: "🛡️" },
  { id: "polish", name: "Polish", desc: "Final quality pass", icon: "✨" },
  { id: "overdrive", name: "Overdrive", desc: "Push past conventional limits", icon: "⚡" },
  { id: "animate", name: "Animate", desc: "Micro-interactions & motion", icon: "🎭" },
  { id: "adapt", name: "Adapt", desc: "Cross-platform adaptation", icon: "📱" },
  { id: "arrange", name: "Arrange", desc: "Visual rhythm & hierarchy", icon: "🍱" },
  { id: "audit", name: "Audit", desc: "Accessibility & performance", icon: "📋" },
  { id: "bolder", name: "Bolder", desc: "Amplify visual impact", icon: "🔥" },
  { id: "clarify", name: "Clarify", desc: "Improve UX copy clarity", icon: "💬" },
  { id: "colorize", name: "Colorize", desc: "Strategic color & gradients", icon: "🎨" },
  { id: "critique", name: "Critique", desc: "UX effectiveness audit", icon: "🔍" },
  { id: "delight", name: "Delight", desc: "Moments of joy", icon: "🎁" },
  { id: "extract", name: "Extract", desc: "Reusable components & tokens", icon: "📦" },
  { id: "normalize", name: "Normalize", desc: "Match design system scales", icon: "📏" },
  { id: "onboard", name: "Onboard", desc: "First-time user experience", icon: "🗺️" },
  { id: "optimize", name: "Optimize", desc: "Performance & efficiency", icon: "🚀" },
  { id: "quieter", name: "Quieter", desc: "Minimalist tone-down", icon: "🤫" },
  { id: "typeset", name: "Typeset", desc: "Typography polish", icon: "🔡" },
  { id: "frontend-design", name: "Frontend Design", desc: "Production-grade interfaces", icon: "💻" },
  { id: "browse", name: "Browse", desc: "Autonomous web navigation", icon: "🌐" },
];

export default function Home() {
  const [input, setInput] = createSignal("// Paste code or text here...");
  const [output, setOutput] = createSignal("System ready. Select a skill to begin execution.");
  const [status, setStatus] = createSignal("idle");
  const [activeSkill, setActiveSkill] = createSignal("");
  const [liveViewImg, setLiveViewImg] = createSignal<string | null>(null);
  const [latency, setLatency] = createSignal<number | null>(null);

  onMount(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const socket = new WebSocket(`${protocol}//${window.location.host}/api/harness/ws`);
    (window as any).harnessWS = socket;
    
    let pingStart = 0;
    const pingInterval = setInterval(() => {
      if (socket.readyState === WebSocket.OPEN) {
        pingStart = performance.now();
        socket.send("ping");
      }
    }, 2000);

    socket.onmessage = async (event) => {
      if (event.data === "pong") {
        setLatency(Math.round(performance.now() - pingStart));
        return;
      }
      
      if (event.data instanceof Blob) {
        const url = URL.createObjectURL(event.data);
        setLiveViewImg(url);
      }
    };

    return () => {
      clearInterval(pingInterval);
      socket.close();
    };
  });

  const triggerSkill = async (skillId: string) => {
    if (status() === "running") return;
    
    setStatus("running");
    setActiveSkill(skillId);
    setOutput(`Executing Swarm Skill: ${skillId}...\nInference model: Moonshot Kimi K2.6\n\nThinking...`);

    try {
      const response = await fetch("/api/skill", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillName: skillId,
          input: input(),
        }),
      });

      if (!response.ok) throw new Error("Swarm communication failed.");

      const data = await response.json();
      setOutput(data.result);
      setStatus("done");
    } catch (err) {
      setOutput(`Error: ${err instanceof Error ? err.message : "Unknown error"}`);
      setStatus("idle");
    } finally {
      setActiveSkill("");
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output());
    const prevOutput = output();
    setOutput("✓ Copied to clipboard!");
    setTimeout(() => setOutput(prevOutput), 2000);
  };

  return (
    <main class="dashboard">
      <Title>Antigravity Edge | Swarm Control</Title>
      
      <div class="header">
        <h1>ANTIGRAVITY</h1>
        <p>Edge-Native Autonomous IDE Swarm. Composing pure logic at the edge.</p>
      </div>

      <div class="glass-panel">
        <h2 style="margin-bottom: 1.5rem; font-weight: 800; letter-spacing: -1px;">Skill Registry</h2>
        <div class="skill-list">
          <For each={SKILLS}>
            {(skill) => (
              <div 
                class={`skill-item ${activeSkill() === skill.id ? 'active' : ''}`}
                onClick={() => triggerSkill(skill.id)}
                style={{ "animation-delay": `${SKILLS.indexOf(skill) * 0.05}s` }}
              >
                <div class="skill-icon">{skill.icon}</div>
                <div class="skill-info">
                  <div class="skill-name">{skill.name}</div>
                  <div class="skill-desc">{skill.desc}</div>
                </div>
              </div>
            )}
          </For>
        </div>
      </div>

      <div class="glass-panel output-panel">
        <div class="output-header">
          <h2 style="font-size: 1.2rem; font-weight: 700;">Swarm Output</h2>
          <div style="display: flex; gap: 0.5rem; align-items: center;">
            <button 
              onClick={copyToClipboard}
              style="background: none; border: 1px solid var(--border-color); color: var(--text-secondary); padding: 0.2rem 0.6rem; border-radius: 6px; cursor: pointer; font-size: 0.7rem;"
            >
              COPY
            </button>
            <div style="display: flex; gap: 1rem; align-items: center;">
            <div style="font-size: 0.6rem; color: var(--text-secondary); background: rgba(255,255,255,0.05); padding: 0.2rem 0.5rem; border-radius: 4px; border: 1px solid rgba(255,255,255,0.1);">
              EDGE: <span style="color: var(--accent-primary);">{latency() ? `${latency()}ms` : 'connecting...'}</span>
            </div>
            <div class={`status-badge status-${status()}`}>
              {status().toUpperCase()}
            </div>
          </div>
        </div>
        
        <div class="console">
          <pre style="white-space: pre-wrap; margin: 0;">{output()}</pre>
        </div>

        {liveViewImg() && (
          <div style="margin-top: 1rem; border-radius: 12px; overflow: hidden; border: 1px solid var(--accent-primary); background: black;">
            <div style="background: var(--accent-primary); color: black; font-size: 0.6rem; font-weight: 800; padding: 0.2rem 0.5rem; display: flex; justify-content: space-between; align-items: center;">
              <span>LIVE VIEW [INTERACTIVE]</span>
              <div style="display: flex; gap: 0.5rem;">
                <button 
                  onClick={() => fetch("/api/harness/pause")}
                  style="background: black; color: white; border: none; font-size: 0.5rem; padding: 0.1rem 0.3rem; border-radius: 2px; cursor: pointer;"
                >PAUSE</button>
                <button 
                  onClick={() => fetch("/api/harness/resume")}
                  style="background: black; color: white; border: none; font-size: 0.5rem; padding: 0.1rem 0.3rem; border-radius: 2px; cursor: pointer;"
                >RESUME</button>
                <span style="margin-left: 0.5rem;">60 FPS</span>
              </div>
            </div>
            <img 
              src={liveViewImg()!} 
              style="width: 100%; display: block; cursor: crosshair;" 
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width;
                const y = (e.clientY - rect.top) / rect.height;
                // Send click to WebSocket
                const ws = (window as any).harnessWS;
                if (ws && ws.readyState === WebSocket.OPEN) {
                  ws.send(JSON.stringify({ type: "click", x, y }));
                }
              }}
            />
          </div>
        )}

        <div style="margin-top: 1rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
            <label style="font-size: 0.7rem; font-weight: 800; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px;">Session History [SQLITE]</label>
            <button 
              onClick={async () => {
                const res = await fetch("/api/harness/history");
                const data = await res.json();
                console.log("SQL History:", data);
              }}
              style="background: transparent; color: var(--accent-primary); border: 1px solid var(--accent-primary); font-size: 0.5rem; padding: 0.1rem 0.3rem; border-radius: 4px; cursor: pointer;"
            >REFRESH</button>
          </div>
          <div style="font-size: 0.65rem; color: var(--text-secondary); background: rgba(255,255,255,0.03); border-radius: 8px; padding: 0.5rem; border: 1px solid rgba(255,255,255,0.05);">
            Click Refresh to view the persistent SQL audit log from the edge.
          </div>
        </div>

        <div style="margin-top: 1rem;">
          <label style="font-size: 0.7rem; font-weight: 800; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 1px;">Input Context</label>
          <textarea 
            class="input-field" 
            rows="5"
            placeholder="Paste code or text to transform..."
            value={input()}
            onInput={(e) => setInput(e.currentTarget.value)}
          />
        </div>
      </div>
    </main>
  );
}
