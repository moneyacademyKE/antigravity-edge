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

  const connectHarness = () => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/api/harness/ws`);
    
    ws.binaryType = "blob";
    ws.onmessage = async (event) => {
      if (event.data instanceof Blob) {
        const url = URL.createObjectURL(event.data);
        setLiveViewImg(url);
      }
    };
  };

  const triggerSkill = async (skillId: string) => {
    if (status() === "running") return;
    
    if (skillId === "browse") {
      connectHarness();
    }
    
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
            <span class={`status-badge status-${status()}`}>{status()}</span>
          </div>
        </div>
        
        <div class="console">
          <pre style="white-space: pre-wrap; margin: 0;">{output()}</pre>
        </div>

        {liveViewImg() && (
          <div style="margin-top: 1rem; border-radius: 12px; overflow: hidden; border: 1px solid var(--accent-primary); background: black;">
            <div style="background: var(--accent-primary); color: black; font-size: 0.6rem; font-weight: 800; padding: 0.2rem 0.5rem; display: flex; justify-content: space-between;">
              <span>LIVE VIEW [EDGE-REMOTE]</span>
              <span>60 FPS</span>
            </div>
            <img src={liveViewImg()!} style="width: 100%; display: block;" />
          </div>
        )}

        <div style="margin-top: 0.5rem;">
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
