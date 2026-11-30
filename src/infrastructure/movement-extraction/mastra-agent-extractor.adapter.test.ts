import { describe, it, expect, vi } from 'vitest';
import { MastraAgentMovementExtractorAdapter } from './mastra-agent-extractor.adapter.js';

const movimientoNormalizado = {
  cuenta: '1234-567890/1',
  fecha: '2025-01-15',
  descripcion: 'Compra supermercado',
  referencia: 'REF-001',
  debito: 1250.5,
  credito: 0,
  saldo: 9875.25,
  categoria: '',
};

describe('MastraAgentMovementExtractorAdapter', () => {
  it('delega en agent.generate y devuelve los movimientos normalizados parseados', async () => {
    const agent = {
      generate: vi.fn().mockResolvedValue({ object: { movements: [movimientoNormalizado] } }),
    };

    const adapter = new MastraAgentMovementExtractorAdapter(agent as any);
    const result = await adapter.extract('# Extracto', 'Macro');

    expect(agent.generate).toHaveBeenCalledWith('# Extracto', {
      structuredOutput: { schema: expect.any(Object) },
    });
    expect(result.movements).toHaveLength(1);
    expect(result.movements[0]).toEqual(movimientoNormalizado);
  });

  it('reintenta cuando el modelo devuelve una lista vacía de movimientos', async () => {
    const agent = {
      generate: vi
        .fn()
        .mockResolvedValueOnce({ object: { movements: [] } })
        .mockResolvedValueOnce({ object: { movements: [movimientoNormalizado] } }),
    };

    const adapter = new MastraAgentMovementExtractorAdapter(agent as any);
    const result = await adapter.extract('# Extracto', 'Macro');

    expect(agent.generate).toHaveBeenCalledTimes(2);
    expect(result.movements).toHaveLength(1);
    expect(result.movements[0]).toEqual(movimientoNormalizado);
  });

  it('devuelve la lista vacía tras agotar los reintentos', async () => {
    const agent = {
      generate: vi.fn().mockResolvedValue({ object: { movements: [] } }),
    };

    const adapter = new MastraAgentMovementExtractorAdapter(agent as any, 3);
    const result = await adapter.extract('# Extracto', 'Macro');

    expect(agent.generate).toHaveBeenCalledTimes(3);
    expect(result.movements).toEqual([]);
  });
});
