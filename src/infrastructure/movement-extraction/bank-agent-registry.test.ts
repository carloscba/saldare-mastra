import { describe, it, expect, vi } from 'vitest';
import { BankAgentRegistry } from './bank-agent-registry.js';

describe('BankAgentRegistry', () => {
  it('devuelve el extractor correspondiente al banco', () => {
    const macroExtractor = { extract: vi.fn() };
    const registry = new BankAgentRegistry({
      Macro: macroExtractor as any,
      Galicia: { extract: vi.fn() } as any,
      Santander: { extract: vi.fn() } as any,
      Frances: { extract: vi.fn() } as any,
    });

    expect(registry.get('Macro')).toBe(macroExtractor);
  });

  it('falla si no hay extractor para el banco', () => {
    const registry = new BankAgentRegistry({
      Macro: { extract: vi.fn() } as any,
      Galicia: { extract: vi.fn() } as any,
      Santander: { extract: vi.fn() } as any,
      Frances: { extract: vi.fn() } as any,
    });

    expect(() => registry.get('Otro' as any)).toThrow('No extractor registered');
  });
});
