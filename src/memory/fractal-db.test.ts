import { describe, it, expect, vi } from 'vitest';
import { FractalMemory } from './fractal-db';

describe('FractalMemory', () => {
    it('should initialize with a mocked Cloudflare KV environment', () => {
        const mockKV = {
            get: vi.fn(),
            put: vi.fn(),
        };
        const env = { AARONDB_KV: mockKV };

        const memory = new FractalMemory(env);
        expect(memory).toBeDefined();
    });

    it('should retrieve a pattern from AaronDB-Edge', async () => {
        const mockKV = {
            get: vi.fn().mockResolvedValue('mock pattern content'),
            put: vi.fn(),
        };

        const memory = new FractalMemory(null, mockKV);
        const pattern = await memory.getPattern('test-pattern');

        // Green phase: assert the mock was called correctly
        expect(mockKV.get).toHaveBeenCalledWith('patterns:test-pattern');
        expect(pattern).toBe('mock pattern content');
    });
});
