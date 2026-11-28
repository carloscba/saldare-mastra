import { describe, it, expect } from 'vitest';
import { bankSchema, SUPPORTED_BANKS } from './bank.js';

describe('bankSchema', () => {
  it('acepta los cuatro bancos soportados', () => {
    expect(bankSchema.parse('Macro')).toBe('Macro');
    expect(bankSchema.parse('Galicia')).toBe('Galicia');
    expect(bankSchema.parse('Santander')).toBe('Santander');
    expect(bankSchema.parse('Frances')).toBe('Frances');
  });

  it('rechaza un banco no soportado', () => {
    expect(() => bankSchema.parse('NoExiste')).toThrow();
  });

  it('expone la lista de bancos soportados', () => {
    expect(SUPPORTED_BANKS).toEqual(['Macro', 'Galicia', 'Santander', 'Frances']);
  });
});
