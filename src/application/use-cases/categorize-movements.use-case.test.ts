import { describe, expect, it, vi } from 'vitest';
import { CategorizeMovementsUseCase } from './categorize-movements.use-case.js';
import type { MovementCategorizationPort } from '../ports/movement-categorization.port.js';
import type { MovementWithVector } from '../../domain/model/movement.js';

const movement = (vector: number[]): MovementWithVector => ({
  cuenta: '1234-567890/1',
  fecha: '2025-01-15',
  descripcion: 'Compra supermercado',
  referencia: '',
  debito: 1250.5,
  credito: 0,
  saldo: 9875.25,
  categoria: '',
  descripcion_vector: vector,
});

describe('CategorizeMovementsUseCase', () => {
  it('clasifica solo los vectores no vacíos y preserva el orden', async () => {
    const classifier: MovementCategorizationPort = {
      classify: vi.fn().mockResolvedValue(['Pagos a proveedores', 'Comisiones']),
    };

    const useCase = new CategorizeMovementsUseCase(classifier);
    const result = await useCase.execute([
      movement([0.1, 0.2]),
      movement([]),
      movement([0.3, 0.4]),
    ]);

    expect(classifier.classify).toHaveBeenCalledWith([
      [0.1, 0.2],
      [0.3, 0.4],
    ]);
    expect(result).toHaveLength(3);
    expect(result[0].categoria).toBe('Pagos a proveedores');
    expect(result[1].categoria).toBe('');
    expect(result[2].categoria).toBe('Comisiones');
    // El vector de descripción es interno y no se expone en la salida.
    expect(result[0]).not.toHaveProperty('descripcion_vector');
    expect(result[1]).not.toHaveProperty('descripcion_vector');
    expect(result[2]).not.toHaveProperty('descripcion_vector');
  });

  it('devuelve una lista vacía sin llamar al clasificador', async () => {
    const classifier: MovementCategorizationPort = {
      classify: vi.fn(),
    };

    const useCase = new CategorizeMovementsUseCase(classifier);
    const result = await useCase.execute([]);

    expect(result).toEqual([]);
    expect(classifier.classify).not.toHaveBeenCalled();
  });

  it('deja la categoría vacía para todos los vectores vacíos sin llamar al clasificador', async () => {
    const classifier: MovementCategorizationPort = {
      classify: vi.fn(),
    };

    const useCase = new CategorizeMovementsUseCase(classifier);
    const result = await useCase.execute([movement([]), movement([])]);

    expect(classifier.classify).not.toHaveBeenCalled();
    expect(result[0].categoria).toBe('');
    expect(result[1].categoria).toBe('');
  });
});
