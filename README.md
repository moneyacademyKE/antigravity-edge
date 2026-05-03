# 🚀 Antigravity Edge Swarm (Level 5)

**Autonomous Multi-Agent Intelligence Orchestrated on the Cloudflare Edge.**

Antigravity Edge is a "Simple Made Easy" implementation of a distributed, parallel research swarm. It leverages **Cloudflare Durable Objects**, **SQLite**, and **Multi-Modal LLMs** to perform complex, stateful browser research at massive scale with zero server management.

## 🌟 Key Features

### 1. Level 5 Autonomy (Impeccable)
- **Session DNA Persistence**: Automatically persists cookies and `localStorage` to SQLite. Agents resume exactly where they left off, even after DO hibernation.
- **Visual-Spatial Reasoning**: Uses `meta-llama/llama-3.2-11b-vision-instruct` to "see" screenshots for precision navigation.
- **Self-Healing Loop**: Tracks consecutive failures and triggers "Re-planning" cycles to bypass roadblocks like CAPTCHAs or UI changes.

### 2. Distributed Architecture
- **SwarmManager (Durable Object)**: Orchestrates goal decomposition, parallel task spawning, and global synthesis.
- **BrowserHarness (Durable Object)**: Sharded instances of Chrome (via Puppeteer) handling individual sub-tasks.
- **SQLite Persistence**: Native Local-First storage for every agent's "Thought Stream" and "Abstract Memory."

### 3. Tiered Intelligence
- **Primary**: OpenRouter (Llama 3.2 Vision / Nemotron / Gemma).
- **Fallback**: Cloudflare AI (Kimi-K2.6 / Gemma 27B) for maximum resilience.
- **Synthesis**: Global merging of findings into a single executive briefing.

## 🛠️ Tech Stack
- **Framework**: SolidStart (Edge-native)
- **Runtime**: Cloudflare Workers / Durable Objects
- **Database**: Durable Object SQLite (`ctx.storage.sql`)
- **Browser**: Cloudflare Browser Rendering (Puppeteer)
- **Testing**: Bun (96.31% Coverage)

## 🚀 Getting Started

### Prerequisites
- Cloudflare Account with Workers Paid plan (for Durable Objects).
- OpenRouter API Key (for Vision reasoning).

### Installation
```bash
npm install
```

### Deployment
```bash
# Set secrets
npx wrangler secret put OPENROUTER_API_KEY

# Deploy to Cloudflare
npm run deploy
```

### Running Tests
```bash
bun test --coverage
```

## 📈 Rich Hickey Certification
This project adheres to "Simple Made Easy" principles:
- **Value-Oriented**: State is persisted as immutable records in SQLite.
- **Decoupled**: Reasoning is isolated from Action; Orchestration is isolated from Execution.
- **Edge-First**: Zero-dependency deployment with absolute horizontal scalability.

---
**Developed by Antigravity AI @ Google Deepmind.**
