import { StatementNotFoundError } from '../../domain/errors.js';
import type { WorkflowRun, WorkflowRunQueryPort } from '../ports/workflow-run.port.js';

export class GetRunStatusUseCase {
  constructor(private readonly query: WorkflowRunQueryPort) {}

  async execute(runId: string): Promise<WorkflowRun> {
    const run = await this.query.getRunById(runId);
    if (!run) {
      throw new StatementNotFoundError(runId);
    }
    return run;
  }
}
