import { describe, it, expect, vi } from 'vitest';
import { ExtractMovementsUseCase } from './extract-movements.use-case.js';
import type { MovementExtractorRegistry } from '../ports/movement-extractor.port.js';

describe('ExtractMovementsUseCase', () => {
  it('delega al extractor correspondiente al banco', async () => {
    const extractor = { extract: vi.fn().mockResolvedValue({ movements: [{ Fecha: '01/01' }] }) };
    const registry: MovementExtractorRegistry = {
      get: vi.fn().mockReturnValue(extractor),
    };

    const useCase = new ExtractMovementsUseCase(registry);
    const result = await useCase.execute('# Extracto', 'Macro');

    expect(registry.get).toHaveBeenCalledWith('Macro');
    expect(extractor.extract).toHaveBeenCalledWith('# Extracto', 'Macro');
    expect(result.movements).toHaveLength(1);
  });
});
