import { describe, it, expect, vi } from 'vitest';
import { ExtractMovementsUseCase } from './extract-movements.use-case.js';
import type { MovementExtractorRegistry } from '../ports/movement-extractor.port.js';

const movementsResult = {
  movements: [
    {
      cuenta: '1234-567890/1',
      fecha: '2025-01-15',
      descripcion: 'Compra supermercado',
      referencia: '',
      debito: 1250.5,
      credito: 0,
      saldo: 9875.25,
      categoria: '',
    },
  ],
};

describe('ExtractMovementsUseCase', () => {
  it('delega al extractor correspondiente al banco', async () => {
    const extractor = { extract: vi.fn().mockResolvedValue(movementsResult) };
    const registry: MovementExtractorRegistry = {
      get: vi.fn().mockReturnValue(extractor),
    };

    const useCase = new ExtractMovementsUseCase(registry);
    const result = await useCase.execute('# Extracto', 'Macro');

    expect(registry.get).toHaveBeenCalledWith('Macro');
    expect(extractor.extract).toHaveBeenCalledWith('# Extracto', 'Macro');
    expect(result).toEqual(movementsResult);
  });
});
