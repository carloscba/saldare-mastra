import { createWorkflow, createStep } from '@mastra/core/workflows';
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
    }),
    outputSchema: z.object({
      fileId: z.string(),
      tempPath: z.string(),
      bank: bankSchema,
    }),
    execute: async ({ inputData }) => {
      const fileId = await container.uploadStatement.execute(inputData.tempPath);
      return {
        fileId,
        tempPath: inputData.tempPath,
        bank: inputData.bank,
      };
    },
  });

  const cleanupStep = createStep({
    id: 'cleanup',
    inputSchema: z.object({
      fileId: z.string(),
      tempPath: z.string(),
      bank: bankSchema,
    }),
    outputSchema: z.object({
      fileId: z.string(),
      bank: bankSchema,
    }),
    execute: async ({ inputData }) => {
      await container.removeTempFile.execute(inputData.tempPath);
      return { fileId: inputData.fileId, bank: inputData.bank };
    },
  });

  const parseStep = createStep({
    id: 'parse',
    inputSchema: z.object({
      fileId: z.string(),
      bank: bankSchema,
    }),
    outputSchema: z.object({
      markdown: z.string(),
      bank: bankSchema,
    }),
    execute: async ({ inputData }) => {
      const result = await container.parseStatement.execute(inputData.fileId);
      return {
        markdown: result.markdown,
        bank: inputData.bank,
      };
    },
  });

  const macroStep = createStep({
    id: 'macro-agent',
    inputSchema: z.object({ markdown: z.string(), bank: bankSchema }),
    outputSchema: movementsResultSchema,
    execute: async ({ inputData }) => {
      return container.extractMovements.execute(inputData.markdown, 'Macro');
    },
  });

  const galiciaStep = createStep({
    id: 'galicia-agent',
    inputSchema: z.object({ markdown: z.string(), bank: bankSchema }),
    outputSchema: movementsResultSchema,
    execute: async ({ inputData }) => {
      return container.extractMovements.execute(inputData.markdown, 'Galicia');
    },
  });

  const santanderStep = createStep({
    id: 'santander-agent',
    inputSchema: z.object({ markdown: z.string(), bank: bankSchema }),
    outputSchema: movementsResultSchema,
    execute: async ({ inputData }) => {
      return container.extractMovements.execute(inputData.markdown, 'Santander');
    },
  });

  const francesStep = createStep({
    id: 'frances-agent',
    inputSchema: z.object({ markdown: z.string(), bank: bankSchema }),
    outputSchema: movementsResultSchema,
    execute: async ({ inputData }) => {
      return container.extractMovements.execute(inputData.markdown, 'Frances');
    },
  });

  const combineMovementsStep = createStep({
    id: 'combine-movements',
    inputSchema: z.object({
      'macro-agent': movementsResultSchema.optional(),
      'galicia-agent': movementsResultSchema.optional(),
      'santander-agent': movementsResultSchema.optional(),
      'frances-agent': movementsResultSchema.optional(),
    }),
    outputSchema: movementsResultSchema,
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
    }),
    outputSchema: movementsResultWithVectorsSchema,
    execute: async ({ inputData }) => {
      const movements = await container.embedDescriptions.execute(inputData.movements);
      return { movements };
    },
  });

  const categorizeStep = createStep({
    id: 'categorize',
    inputSchema: z.object({
      movements: z.array(movementWithVectorSchema),
    }),
    outputSchema: movementsResultSchema,
    execute: async ({ inputData }) => {
      const movements = await container.categorizeMovements.execute(inputData.movements);
      return { movements };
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
    .commit();
}
