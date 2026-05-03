import { describe, it, expect, vi } from 'vitest';
import { executeSkill } from './registry';

describe('Skill Registry AI Integration', () => {
    it('should invoke the Cloudflare AI binding correctly', async () => {
        // Mock the Cloudflare AI environment binding
        const mockAI = {
            run: vi.fn().mockResolvedValue({ response: '[MOCK_AI_RESPONSE]: Successfully distilled.' })
        };
        const env = { AI: mockAI };

        // Execute the skill, passing the environment context
        const result = await executeSkill('distill', env, 'function foo() { return true; }');

        // Red Phase expectations: executeSkill should format the prompt and call AI.run
        expect(mockAI.run).toHaveBeenCalledWith('@cf/meta/llama-3-8b-instruct', expect.any(Object));
        expect(result).toBe('[MOCK_AI_RESPONSE]: Successfully distilled.');
    });
});
