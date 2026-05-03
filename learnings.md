# 🧠 Learning Repository: Antigravity Edge

## 1. Durable Object SQLite Idempotency
- **Learning**: When using `ctx.storage.sql` in Durable Objects, always use `INSERT OR REPLACE` or `INSERT OR IGNORE` for task state. 
- **Context**: Since DOs can restart or re-execute logic on deployment, static IDs will cause primary key collisions unless handled at the SQL level.

## 2. Multi-Modal Vision Prompting
- **Learning**: Vision models (Llama 3.2 11B) perform significantly better when the prompt explicitly asks to "Analyze the screenshot layout first, then decide the action."
- **Context**: Text-only reasoning often misses "visually obvious" elements like floating modals or cookie banners.

## 3. Session DNA Persistence
- **Learning**: Puppeteer instances in Workers are ephemeral. To maintain state, one must manually export `page.cookies()` and `localStorage` to a persistent store (SQLite) and re-inject them on launch.
- **Context**: This allows "Level 5" autonomy where agents survive hibernation periods.

## 4. Bun Test Coverage for Cloudflare
- **Learning**: Mocking the Cloudflare Isolate (DurableObject, WebSocketPair) in Bun is faster than using Miniflare for pure logic testing.
- **Context**: Achieved 96%+ coverage by focusing on the logic-to-io boundaries.
