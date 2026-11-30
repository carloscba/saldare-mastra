import { createWorkflow, createStep } from '@mastra/core/workflows';
import path from 'node:path';
import { z } from 'zod';
import { bankSchema } from '../../domain/model/bank.js';
import {
  movementSchema,
  movementWithVectorSchema,
  movementsResultSchema,
  movementsResultWithVectorsSchema,
} from '../../domain/model/movement.js';
import type { ServiceContainer } from '../container.js';

const inputSchema = z.object({
  tempPath: z.string().describe('Ruta local temporal del PDF.'),
  bank: bankSchema.describe('Banco al que pertenece el extracto.'),
  sourceFileName: z.string().describe('Nombre original del PDF.'),
});

const movementsResultWithSourceSchema = movementsResultSchema.extend({
  sourceFileName: z.string(),
});

export function createBankStatementWorkflow(
  container: ServiceContainer,
  workflowOptions?: { shouldPersistSnapshot?: () => boolean },
) {
  const uploadStep = createStep({
    id: 'upload',
    inputSchema: z.object({
      tempPath: z.string(),
      bank: bankSchema,
      sourceFileName: z.string(),
    }),
    outputSchema: z.object({
      fileId: z.string(),
      tempPath: z.string(),
      bank: bankSchema,
      sourceFileName: z.string(),
    }),
    execute: async ({ inputData }) => {
      const fileId = await container.uploadStatement.execute(inputData.tempPath);
      const sourceFileName =
        inputData.sourceFileName.trim() || path.basename(inputData.tempPath);
      return {
        fileId,
        tempPath: inputData.tempPath,
        bank: inputData.bank,
        sourceFileName,
      };
    },
  });

  const cleanupStep = createStep({
    id: 'cleanup',
    inputSchema: z.object({
      fileId: z.string(),
      tempPath: z.string(),
      bank: bankSchema,
      sourceFileName: z.string(),
    }),
    outputSchema: z.object({
      fileId: z.string(),
      bank: bankSchema,
      sourceFileName: z.string(),
    }),
    execute: async ({ inputData }) => {
      // await container.removeTempFile.execute(inputData.tempPath);
      return {
        fileId: inputData.fileId,
        bank: inputData.bank,
        sourceFileName: inputData.sourceFileName,
      };
    },
  });

  const parseStep = createStep({
    id: 'parse',
    inputSchema: z.object({
      fileId: z.string(),
      bank: bankSchema,
      sourceFileName: z.string(),
    }),
    outputSchema: z.object({
      markdown: z.string(),
      bank: bankSchema,
      sourceFileName: z.string(),
    }),
    execute: async ({ inputData }) => {
      const result = await container.parseStatement.execute(inputData.fileId);
      return {
        markdown: result.markdown,
        bank: inputData.bank,
        sourceFileName: inputData.sourceFileName,
      };
    },
  });

  const macroStep = createStep({
    id: 'macro-agent',
    inputSchema: z.object({ markdown: z.string(), bank: bankSchema, sourceFileName: z.string() }),
    outputSchema: movementsResultWithSourceSchema,
    execute: async ({ inputData }) => {
      const result = await container.extractMovements.execute(inputData.markdown, 'Macro');
      return { ...result, sourceFileName: inputData.sourceFileName };
    },
  });

  const galiciaStep = createStep({
    id: 'galicia-agent',
    inputSchema: z.object({ markdown: z.string(), bank: bankSchema, sourceFileName: z.string() }),
    outputSchema: movementsResultWithSourceSchema,
    execute: async ({ inputData }) => {
      const result = await container.extractMovements.execute(inputData.markdown, 'Galicia');
      return { ...result, sourceFileName: inputData.sourceFileName };
    },
  });

  const santanderStep = createStep({
    id: 'santander-agent',
    inputSchema: z.object({ markdown: z.string(), bank: bankSchema, sourceFileName: z.string() }),
    outputSchema: movementsResultWithSourceSchema,
    execute: async ({ inputData }) => {
      const result = await container.extractMovements.execute(inputData.markdown, 'Santander');
      return { ...result, sourceFileName: inputData.sourceFileName };
    },
  });

  const francesStep = createStep({
    id: 'frances-agent',
    inputSchema: z.object({ markdown: z.string(), bank: bankSchema, sourceFileName: z.string() }),
    outputSchema: movementsResultWithSourceSchema,
    execute: async ({ inputData }) => {
      const result = await container.extractMovements.execute(inputData.markdown, 'Frances');
      return { ...result, sourceFileName: inputData.sourceFileName };
    },
  });

  const combineMovementsStep = createStep({
    id: 'combine-movements',
    inputSchema: z.object({
      'macro-agent': movementsResultWithSourceSchema.optional(),
      'galicia-agent': movementsResultWithSourceSchema.optional(),
      'santander-agent': movementsResultWithSourceSchema.optional(),
      'frances-agent': movementsResultWithSourceSchema.optional(),
    }),
    outputSchema: movementsResultWithSourceSchema,
    execute: async ({ inputData }) => {
      const result =
        inputData['macro-agent'] ??
        inputData['galicia-agent'] ??
        inputData['santander-agent'] ??
        inputData['frances-agent'];

      if (!result) {
        throw new Error('No branch produced a result');
      }

      return result;
    },
  });

  const embedDescriptionsStep = createStep({
    id: 'embed-descriptions',
    inputSchema: z.object({
      movements: z.array(movementSchema),
      sourceFileName: z.string(),
    }),
    outputSchema: movementsResultWithVectorsSchema.extend({ sourceFileName: z.string() }),
    execute: async ({ inputData }) => {
      const movements = await container.embedDescriptions.execute(inputData.movements);
      return { movements, sourceFileName: inputData.sourceFileName };
    },
  });

  const categorizeStep = createStep({
    id: 'categorize',
    inputSchema: z.object({
      movements: z.array(movementWithVectorSchema),
      sourceFileName: z.string(),
    }),
    outputSchema: movementsResultWithSourceSchema,
    execute: async ({ inputData }) => {
      const movements = await container.categorizeMovements.execute(inputData.movements);
      return { movements, sourceFileName: inputData.sourceFileName };
    },
  });

  const exportCsvStep = createStep({
    id: 'export-csv',
    inputSchema: z.object({
      movements: z.array(movementSchema),
      sourceFileName: z.string(),
    }),
    outputSchema: movementsResultSchema,
    execute: async ({ inputData }) => {
      await container.exportMovementsToCsv.execute({
        movements: inputData.movements,
        pdfFileName: inputData.sourceFileName,
      });
      return { movements: inputData.movements };
    },
  });

  return createWorkflow({
    id: 'bank-statement-parsing',
    inputSchema,
    outputSchema: movementsResultSchema,
    options: workflowOptions,
  })
    .then(uploadStep)
    .then(cleanupStep)
    .then(parseStep)
    .branch([
      [async ({ inputData }) => inputData.bank === 'Macro', macroStep],
      [async ({ inputData }) => inputData.bank === 'Galicia', galiciaStep],
      [async ({ inputData }) => inputData.bank === 'Santander', santanderStep],
      [async ({ inputData }) => inputData.bank === 'Frances', francesStep],
    ])
    .then(combineMovementsStep)
    .then(embedDescriptionsStep)
    .then(categorizeStep)
    .then(exportCsvStep)
    .commit();
}
