import { registerApiRoute } from '@mastra/core/server';
import type { Mastra } from '@mastra/core/mastra';
import { config } from '../../config.js';
import fs from 'node:fs';
import path from 'node:path';

function isPdf(file: File): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}

function getWorkflow(mastra: Mastra) {
  return mastra.getWorkflow('bank-statement-parsing');
}

export const uploadBankStatementRoute = registerApiRoute('/bank-statements', {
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

      if (!isPdf(file)) {
        return c.json({ error: 'Solo se aceptan archivos PDF.' }, 400);
      }

      if (file.size > config.maxPdfSizeBytes) {
        return c.json(
          {
            error: 'El archivo excede el tamaño máximo permitido.',
            maxBytes: config.maxPdfSizeBytes,
          },
          413,
        );
      }

      const tempDir = config.tempDir;
      fs.mkdirSync(tempDir, { recursive: true });
      const tempPath = path.join(tempDir, `${crypto.randomUUID()}.pdf`);

      const arrayBuffer = await file.arrayBuffer();
      fs.writeFileSync(tempPath, Buffer.from(arrayBuffer));

      try {
        const workflow = getWorkflow(mastra);
        const run = await workflow.createRun();
        const { runId } = await run.startAsync({
          inputData: { filePath: tempPath },
        });

        return c.json({ runId }, 202);
      } catch (err) {
        try {
          fs.unlinkSync(tempPath);
        } catch {
          // ignorar
        }
        const message = err instanceof Error ? err.message : 'Error iniciando el workflow';
        return c.json({ error: message }, 500);
      }
    };
  },
});

export const getRunStatusRoute = registerApiRoute('/runs/:runId/status', {
  method: 'GET',
  createHandler: async ({ mastra }) => {
    return async (c) => {
      const runId = c.req.param('runId');
      const workflow = getWorkflow(mastra);

      try {
        const result = await workflow.getWorkflowRunById(runId);

        if (!result) {
          return c.json({ error: 'Ejecución no encontrada.' }, 404);
        }

        return c.json({
          runId,
          status: result.status,
          ...(result.error ? { error: result.error } : {}),
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error consultando el estado';
        return c.json({ error: message }, 500);
      }
    };
  },
});

export const getRunResultRoute = registerApiRoute('/runs/:runId/result', {
  method: 'GET',
  createHandler: async ({ mastra }) => {
    return async (c) => {
      const runId = c.req.param('runId');
      const workflow = getWorkflow(mastra);

      try {
        const result = await workflow.getWorkflowRunById(runId);

        if (!result) {
          return c.json({ error: 'Ejecución no encontrada.' }, 404);
        }

        if (result.status !== 'success') {
          return c.json(
            {
              error: 'El resultado aún no está disponible o la ejecución falló.',
              status: result.status,
            },
            409,
          );
        }

        const json = (result.result as { json?: unknown })?.json;

        if (json === undefined) {
          return c.json({ error: 'No se encontró el JSON de LlamaParse en el resultado.' }, 500);
        }

        return c.json({ runId, json });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error consultando el resultado';
        return c.json({ error: message }, 500);
      }
    };
  },
});
