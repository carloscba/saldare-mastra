import type { Workflow } from '@mastra/core/workflows';
import type { WorkflowRun, WorkflowRunQueryPort } from '../../application/ports/workflow-run.port.js';

export class MastraWorkflowRunQueryAdapter implements WorkflowRunQueryPort {
  private workflow: Workflow | undefined;

  setWorkflow(workflow: Workflow): void {
    this.workflow = workflow;
  }

  async getRunById(runId: string): Promise<WorkflowRun | null> {
    if (!this.workflow) {
      throw new Error('Workflow not initialized');
    }
    return this.workflow.getWorkflowRunById(runId) as Promise<WorkflowRun | null>;
  }
}
