import { describe, it, expect, vi } from 'vitest';
import { GetRunStatusUseCase } from './get-run-status.use-case.js';
import { StatementNotFoundError } from '../../domain/errors.js';
import type { WorkflowRunQueryPort } from '../ports/workflow-run.port.js';

describe('GetRunStatusUseCase', () => {
  it('devuelve la ejecución si existe', async () => {
    const query: WorkflowRunQueryPort = {
      getRunById: vi.fn().mockResolvedValue({ runId: 'r1', status: 'success' }),
    };

    const useCase = new GetRunStatusUseCase(query);
    const result = await useCase.execute('r1');

    expect(result.status).toBe('success');
  });

  it('lanza StatementNotFoundError si no existe', async () => {
    const query: WorkflowRunQueryPort = {
      getRunById: vi.fn().mockResolvedValue(null),
    };

    const useCase = new GetRunStatusUseCase(query);
    await expect(useCase.execute('r1')).rejects.toBeInstanceOf(StatementNotFoundError);
  });
});
