import { registerApiRoute } from '@mastra/core/server';
import type { Mastra } from '@mastra/core/mastra';
import { bankSchema } from '../../domain/model/bank.js';
import { InvalidBankError } from '../../domain/errors.js';
import type { ServiceContainer } from '../container.js';

function isPdf(file: File): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}

function getWorkflow(mastra: Mastra) {
  return mastra.getWorkflow('bank-statement-parsing');
}

function createUploadedFile(file: File) {
  return {
    name: file.name,
    type: file.type,
    size: file.size,
    arrayBuffer: () => file.arrayBuffer(),
  };
}

export function createUploadBankStatementRoute(container: ServiceContainer) {
  return registerApiRoute('/bank-statements', {
    method: 'POST',
    createHandler: async ({ mastra }) => {
      return async (c) => {
        let formData: FormData;
        try {
          formData = await c.req.formData();
        } catch {
          return c.json(
            { error: 'El body debe enviarse como multipart/form-data.' },
            400,
          );
        }

        const file = formData.get('file');

        if (!(file instanceof File)) {
          return c.json({ error: 'Se requiere un archivo en el campo "file".' }, 400);
        }

        const bank = bankSchema.safeParse(formData.get('bank'));
        if (!bank.success) {
          return c.json(
            { error: 'Se requiere un campo "bank" con un banco soportado.' },
            400,
          );
        }

        if (!isPdf(file)) {
          return c.json({ error: 'Solo se aceptan archivos PDF.' }, 400);
        }

        try {
          const tempPath = await container.saveStatement.execute({
            file: createUploadedFile(file),
          });

          const workflow = getWorkflow(mastra);
          const run = await workflow.createRun();
          const { runId } = await run.startAsync({
            inputData: { tempPath, bank: bank.data, sourceFileName: file.name },
          });

          return c.json({ runId }, 202);
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Error iniciando el workflow';
          return c.json({ error: message }, 500);
        }
      };
    },
  });
}

export function createGetRunStatusRoute(container: ServiceContainer) {
  return registerApiRoute('/runs/:runId/status', {
    method: 'GET',
    createHandler: async () => {
      return async (c) => {
        const runId = c.req.param('runId');

        try {
          const run = await container.getRunStatus.execute(runId);

          return c.json({
            runId,
            status: run.status,
            ...(run.error ? { error: run.error } : {}),
          });
        } catch (err) {
          if (err instanceof InvalidBankError) {
            return c.json({ error: err.message }, 400);
          }
          const message = err instanceof Error ? err.message : 'Error consultando el estado';
          return c.json({ error: message }, 500);
        }
      };
    },
  });
}

export function createGetRunResultRoute(container: ServiceContainer) {
  return registerApiRoute('/runs/:runId/result', {
    method: 'GET',
    createHandler: async () => {
      return async (c) => {
        const runId = c.req.param('runId');

        try {
          const result = await container.getRunResult.execute(runId);

          return c.json({
            runId,
            movements: result.movements,
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Error consultando el resultado';
          if (message.includes('no encontrada') || message.includes('no encontrados')) {
            return c.json({ error: message }, 404);
          }
          if (message.includes('aún no está disponible') || message.includes('falló')) {
            return c.json({ error: message, status: (err as any).status ?? 'unknown' }, 409);
          }
          return c.json({ error: message }, 500);
        }
      };
    },
  });
}
