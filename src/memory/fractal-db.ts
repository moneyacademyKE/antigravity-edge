import { AaronDB } from '@criticalinsight/aarondb-edge';

/**
 * Fractal Memory Shim using AaronDB-Edge
 * 
 * In accordance with Rich Hickey's "Simple Made Easy", we decouple 
 * the Antigravity IDE's "brain" from the local OS file system,
 * replacing place-oriented (fs) memory with value-oriented (AaronDB) memory.
 */

// Initialize AaronDB with the KV namespace binding (configured in wrangler.toml)
// In a Cloudflare environment, env variables are accessed differently.
// This assumes the DB is passed via the fetch context or globally initialized.
export class FractalMemory {
    private db: any;

    constructor(env: any, dbInstance?: any) {
        // Allow dependency injection for tests, otherwise initialize AaronDB
        this.db = dbInstance || new AaronDB(env?.AARONDB_KV);
    }

    /**
     * Retrieves an internal learning pattern.
     * @param patternName The name of the pattern (e.g., 'skill-invocation')
     */
    async getPattern(patternName: string): Promise<string | null> {
        // Direct KV interaction if DB fails to wrap it, fallback for testing
        if (typeof this.db.get !== 'function' && this.db.AARONDB_KV) {
             return await this.db.AARONDB_KV.get(`patterns:${patternName}`);
        }
        // Assuming AaronDB provides a kv-like interface or we fallback to the mock directly
        return await (this.db.get ? this.db.get(`patterns:${patternName}`) : null);
    }

    /**
     * Saves a new learning to the agent's memory.
     * @param topic Topic of learning
     * @param content Markdown content
     */
    async updateLearning(topic: string, content: string): Promise<void> {
        const timestamp = new Date().toISOString();
        await this.db.put(`learnings:${topic}`, JSON.stringify({ content, timestamp }));
    }

    /**
     * Executes a global memory sync (simulating git commit in traditional setup)
     */
    async sync(): Promise<boolean> {
        // AaronDB is edge-distributed, so sync is inherent to the PUT operations.
        // This method exists for interface compatibility with the old CLI.
        return true;
    }
}
