# 📐 Design Patterns: Antigravity Edge

## 1. The "Strategist-Chronicler" Pattern
- **Pattern**: Split reasoning into two distinct LLM roles.
    - **Strategist**: Short-term, action-oriented, uses high-reasoning/vision models.
    - **Chronicler**: Long-term, analytical, compacts raw history into abstract summaries.
- **Benefit**: Prevents context bloat and keeps the action loop fast and focused.

## 2. The "Session DNA" Pattern
- **Pattern**: Decouple the browser session from the browser instance.
    - Store cookies and localStorage in a persistent SQL table.
    - Inject state into a fresh browser page on every DO wakeup.
- **Benefit**: Zero-downtime, long-running autonomous sessions.

## 3. Tiered Inference Failover
- **Pattern**: Priority Queue for LLM providers.
    - **Tier 1**: OpenRouter (Top-tier models).
    - **Tier 2**: Cloudflare AI (Local, low-latency, resilient).
- **Benefit**: 100% uptime even during upstream API outages.

## 4. SQLite Event Sourcing
- **Pattern**: Use a Durable Object as a stateful event log.
    - Every agent "thought" is a row in a SQL table.
    - The "Status" is a projection of the latest row.
- **Benefit**: Simplifies debugging and provides an audit trail for autonomous decisions.
