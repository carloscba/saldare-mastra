import { Agent } from '@mastra/core/agent';
import { randomUUID } from 'node:crypto';
import type { Bank } from '../../domain/model/bank.js';

export const GENERIC_MOVEMENTS_PROMPT = [
  'Eres un asistente que extrae movimientos bancarios de un extracto.',
  'Identifica la tabla de movimientos del documento y devuélvela en JSON.',
  'Usa como claves los encabezados exactos de las columnas que aparecen en el documento,',
  'y como valores el texto de cada celda.',
  'Si el documento no contiene una tabla de movimientos, devuelve una lista vacía.',
].join(' ');

export interface BankAgentModelConfig {
  id: string;
  url: string;
  apiKey: string;
}

export function createOpenCodeGoModel(apiKey: string): BankAgentModelConfig {
  return {
    id: 'opencode-go/deepseek-v4.1-flash',
    url: 'https://opencode.ai/inference/go/openai/v1',
    apiKey,
    headers: {
      'x-opencode-session': `ses-${randomUUID()}`,
    },
  } as BankAgentModelConfig;
}

export function createBankAgent(bank: Bank, apiKey: string): Agent {
  return new Agent({
    id: `${bank.toLowerCase()}-agent`,
    name: `${bank} Agent`,
    instructions: GENERIC_MOVEMENTS_PROMPT,
    model: createOpenCodeGoModel(apiKey),
  });
}
