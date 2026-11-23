import { createWorkflow, createStep } from '@mastra/core/workflows';
import { z } from 'zod';
import fs from 'node:fs';
import path from 'node:path';

const inputSchema = z.object({
  filePath: z.string().describe('Ruta local temporal del PDF.'),
});

const uploadStep = createStep({
  id: 'upload',
  inputSchema,
  outputSchema: z.object({
    fileId: z.string(),
    filePath: z.string(),
  }),
  execute: async ({ inputData, mastra }) => {
    const tool = mastra.getTool('llamaCloudUpload');
    const result = await tool.execute!({ filePath: inputData.filePath }, { mastra });
    return {
      fileId: result.fileId,
      filePath: inputData.filePath,
    };
  },
});

const cleanupStep = createStep({
  id: 'cleanup',
  inputSchema: z.object({
    fileId: z.string(),
    filePath: z.string(),
  }),
  outputSchema: z.object({
    fileId: z.string(),
  }),
  execute: async ({ inputData }) => {
    try {
      fs.unlinkSync(inputData.filePath);
    } catch (err) {
      // Ignorar errores de limpieza; no deben fallar el workflow
    }
    return { fileId: inputData.fileId };
  },
});

const parseStep = createStep({
  id: 'parse',
  inputSchema: z.object({
    fileId: z.string(),
  }),
  outputSchema: z.object({
    json: z.unknown(),
  }),
  execute: async ({ inputData, mastra }) => {
    const tool = mastra.getTool('llamaCloudParseJson');
    const result = await tool.execute!({ fileId: inputData.fileId }, { mastra });
    return {
      json: result.json,
    };
  },
});

export const bankStatementWorkflow = createWorkflow({
  id: 'bank-statement-parsing',
  inputSchema,
  outputSchema: z.object({
    json: z.unknown().describe('Resultado JSON nativo de LlamaParse.'),
  }),
})
  .then(uploadStep)
  .then(cleanupStep)
  .map(async ({ inputData }) => ({ fileId: inputData.fileId }))
  .then(parseStep)
  .map(async ({ inputData }) => ({ json: inputData.json }))
  .commit();
