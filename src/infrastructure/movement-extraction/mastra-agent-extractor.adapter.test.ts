import { describe, it, expect, vi } from 'vitest';
import { MastraAgentMovementExtractorAdapter } from './mastra-agent-extractor.adapter.js';

describe('MastraAgentMovementExtractorAdapter', () => {
  it('delega en agent.generate y devuelve los movimientos parseados', async () => {
    const agent = {
      generate: vi.fn().mockResolvedValue({ object: { movements: [{ Fecha: '01/01' }] } }),
    };

    const adapter = new MastraAgentMovementExtractorAdapter(agent as any);
    const result = await adapter.extract('# Extracto', 'Macro');

    expect(agent.generate).toHaveBeenCalledWith('# Extracto', {
      structuredOutput: { schema: expect.any(Object) },
    });
    expect(result.movements).toHaveLength(1);
  });
});
