export interface WorkflowRun {
  runId: string;
  status: string;
  error?: string;
  result?: unknown;
}

export interface WorkflowRunQueryPort {
  getRunById(runId: string): Promise<WorkflowRun | null>;
}
