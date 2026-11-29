import { describe, it, expect, vi } from 'vitest';
import { GetRunResultUseCase } from './get-run-result.use-case.js';
import { StatementNotFoundError, StatementNotReadyError } from '../../domain/errors.js';
import type { WorkflowRunQueryPort } from '../ports/workflow-run.port.js';

describe('GetRunResultUseCase', () => {
  it('devuelve los movimientos de una ejecución exitosa', async () => {
    const movements = [
      {
        cuenta: '1234-567890/1',
        fecha: '2025-01-15',
        descripcion: 'Compra supermercado',
        referencia: '',
        debito: 1250.5,
        credito: 0,
        saldo: 9875.25,
        categoria: '',
        descripcion_vector: [0.1, -0.2, 0.3],
      },
    ];
    const query: WorkflowRunQueryPort = {
      getRunById: vi.fn().mockResolvedValue({ runId: 'r1', status: 'success', result: { movements } }),
    };

    const useCase = new GetRunResultUseCase(query);
    const result = await useCase.execute('r1');

    expect(result.movements).toEqual(movements);
  });

  it('lanza StatementNotFoundError si no existe', async () => {
    const query: WorkflowRunQueryPort = {
      getRunById: vi.fn().mockResolvedValue(null),
    };

    const useCase = new GetRunResultUseCase(query);
    await expect(useCase.execute('r1')).rejects.toBeInstanceOf(StatementNotFoundError);
  });

  it('lanza StatementNotReadyError si la ejecución no terminó exitosamente', async () => {
    const query: WorkflowRunQueryPort = {
      getRunById: vi.fn().mockResolvedValue({ runId: 'r1', status: 'running' }),
    };

    const useCase = new GetRunResultUseCase(query);
    await expect(useCase.execute('r1')).rejects.toBeInstanceOf(StatementNotReadyError);
  });

  it('falla si el resultado no contiene movimientos', async () => {
    const query: WorkflowRunQueryPort = {
      getRunById: vi.fn().mockResolvedValue({ runId: 'r1', status: 'success', result: {} }),
    };

    const useCase = new GetRunResultUseCase(query);
    await expect(useCase.execute('r1')).rejects.toThrow('No se encontraron los movimientos en el resultado.');
  });
});
