import { StatementNotFoundError, StatementNotReadyError } from '../../domain/errors.js';
import type { MovementsResultWithVectors } from '../../domain/model/movement.js';
import type { WorkflowRunQueryPort } from '../ports/workflow-run.port.js';
import { movementsResultWithVectorsSchema } from '../../domain/model/movement.js';

export class GetRunResultUseCase {
  constructor(private readonly query: WorkflowRunQueryPort) {}

  async execute(runId: string): Promise<MovementsResultWithVectors> {
    const run = await this.query.getRunById(runId);
    if (!run) {
      throw new StatementNotFoundError(runId);
    }

    if (run.status !== 'success') {
      throw new StatementNotReadyError(run.status);
    }

    const parsed = movementsResultWithVectorsSchema.safeParse(run.result);
    if (!parsed.success) {
      throw new Error('No se encontraron los movimientos en el resultado.');
    }

    return parsed.data;
  }
}
