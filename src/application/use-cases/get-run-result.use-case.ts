import { StatementNotFoundError, StatementNotReadyError } from '../../domain/errors.js';
import type { MovementsResult } from '../../domain/model/movement.js';
import type { WorkflowRunQueryPort } from '../ports/workflow-run.port.js';
import { movementsResultSchema } from '../../domain/model/movement.js';

export class GetRunResultUseCase {
  constructor(private readonly query: WorkflowRunQueryPort) {}

  async execute(runId: string): Promise<MovementsResult> {
    const run = await this.query.getRunById(runId);
    if (!run) {
      throw new StatementNotFoundError(runId);
    }

    if (run.status !== 'success') {
      throw new StatementNotReadyError(run.status);
    }

    const parsed = movementsResultSchema.safeParse(run.result);
    if (!parsed.success) {
      throw new Error('No se encontraron los movimientos en el resultado.');
    }

    return parsed.data;
  }
}
