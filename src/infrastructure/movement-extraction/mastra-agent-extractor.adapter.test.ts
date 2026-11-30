import { describe, it, expect, vi } from 'vitest';
import {
  MastraAgentMovementExtractorAdapter,
  MAX_OUTPUT_TOKENS,
  MAX_MOVEMENTS_PER_CHUNK,
} from './mastra-agent-extractor.adapter.js';

function buildMarkdownWithRows(count: number): string {
  const header =
    'CUENTA DÉBITO CC $084-334404/4\n<table><thead><tr><th>FECHA</th><th>ORIGEN</th><th>CONCEPTO</th><th>DÉBITO</th><th>CRÉDITO</th><th>SALDO</th></tr></thead><tbody>';
  const rows = Array.from(
    { length: count },
    (_, i) =>
      `<tr><td>15/12</td><td>D</td><td>C ${i}</td><td>-1,00</td><td></td><td>100,00</td></tr>`,
  ).join('');
  return header + rows + '</tbody></table>';
}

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
      modelSettings: { maxOutputTokens: MAX_OUTPUT_TOKENS },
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

  it('divide el markdown en chunks y combina los movimientos de cada uno', async () => {
    const agent = {
      generate: vi.fn().mockResolvedValue({ object: { movements: [movimientoNormalizado] } }),
    };

    const adapter = new MastraAgentMovementExtractorAdapter(agent as any);
    const markdown = buildMarkdownWithRows(MAX_MOVEMENTS_PER_CHUNK + 50);
    const result = await adapter.extract(markdown, 'Frances');

    expect(agent.generate).toHaveBeenCalledTimes(2);
    expect(result.movements).toHaveLength(2);
    expect(result.movements[0]).toEqual(movimientoNormalizado);
    expect(result.movements[1]).toEqual(movimientoNormalizado);
  });
});
