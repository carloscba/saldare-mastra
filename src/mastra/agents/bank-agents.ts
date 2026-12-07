import { Agent } from '@mastra/core/agent';
import { randomUUID } from 'node:crypto';
import type { Bank } from '../../domain/model/bank.js';

export const NORMALIZATION_INSTRUCTIONS = [
  'Eres un asistente que extrae movimientos bancarios de un extracto en markdown.',
  'Identifica la tabla de movimientos del documento.',
  'Devuelve cada movimiento con exactamente estas claves: cuenta, fecha, descripcion, referencia, debito, credito, saldo y categoria.',
  'La clave "cuenta" es el número de cuenta del extracto (aparece en el encabezado) y se repite en cada movimiento.',
  'La clave "fecha" debe estar en formato ISO 8601 YYYY-MM-DD.',
  'Las claves "debito", "credito" y "saldo" deben ser números, sin símbolo de moneda ni separadores de miles.',
  'Si un movimiento no es de débito, "debito" vale 0; si no es de crédito, "credito" vale 0.',
  'La clave "referencia" vale cadena vacía si el movimiento no trae referencia.',
  'La clave "categoria" siempre vale cadena vacía.',
  'Descarta las columnas del documento que no correspondan a estas claves.',
  'Si el documento no contiene una tabla de movimientos, devuelve una lista vacía.',
].join(' ');

const BANK_SPECIFIC_INSTRUCTIONS: Record<Bank, string> = {
  Macro: [
    'Banco Macro. Las columnas suelen ser: Fecha, Descripción, Referencia, Débitos, Créditos y Saldo.',
    'Los importes usan coma decimal y punto de miles (ej. 1.234,56).',
    'Las fechas aparecen como DD/MM/YYYY.',
    'Convierte cada fecha a YYYY-MM-DD y cada importe a número (1234.56).',
  ].join(' '),

  Galicia: [
    'Banco Galicia. Las columnas suelen ser: Fecha, Detalle, Referencia, Débito, Crédito y Saldo.',
    'Los importes usan coma decimal y punto de miles (ej. 1.234,56); los débitos pueden llevar signo negativo o paréntesis.',
    'Las fechas aparecen como DD/MM/YYYY.',
    'Convierte cada fecha a YYYY-MM-DD y cada importe a número (1234.56, con signo negativo cuando corresponda).',
  ].join(' '),

  Santander: [
    'Banco Santander. Las columnas suelen ser: Fecha, Descripción, Referencia, Débitos, Créditos y Saldo.',
    'Los importes usan coma decimal y punto de miles (ej. 1.234,56).',
    'Las fechas aparecen como DD/MM/YYYY.',
    'Convierte cada fecha a YYYY-MM-DD y cada importe a número (1234.56).',
  ].join(' '),

  Frances: [
    'Banco Frances. Las columnas suelen ser: FECHA, ORIGEN, CONCEPTO, DÉBITO, CRÉDITO y SALDO.',
    'Mapea las columnas a las claves: fecha, descripcion (CONCEPTO), referencia (ORIGEN), debito, credito y saldo.',
    'Los importes usan coma decimal y punto de miles (ej. 1.234,56).',
    'Las fechas aparecen como DD/MM y pueden corresponder al mes actual o al mes anterior.',
    'Convierte cada fecha a YYYY-MM-DD y cada importe a número (1234.56).',
  ].join(' '),

};

export const BANK_PROMPTS: Record<Bank, string> = {
  Macro: `${NORMALIZATION_INSTRUCTIONS} ${BANK_SPECIFIC_INSTRUCTIONS.Macro}`,
  Galicia: `${NORMALIZATION_INSTRUCTIONS} ${BANK_SPECIFIC_INSTRUCTIONS.Galicia}`,
  Santander: `${NORMALIZATION_INSTRUCTIONS} ${BANK_SPECIFIC_INSTRUCTIONS.Santander}`,
  Frances: `${NORMALIZATION_INSTRUCTIONS} ${BANK_SPECIFIC_INSTRUCTIONS.Frances}`,
};

export interface BankAgentModelConfig {
  providerId: string;
  modelId: string;
  url: string;
  apiKey: string;
  headers: Record<string, string>;
}

export function createOpenCodeGoModel(apiKey: string): BankAgentModelConfig {
  return {
    providerId: 'opencode-go',
    modelId: 'deepseek-v4.1-flash',
    url: 'https://opencode.ai/inference/go/openai/v1',
    apiKey,
    headers: {
      'x-opencode-session': `ses-${randomUUID()}`,
    },
  };
}

export function createBankAgent(bank: Bank, apiKey: string): Agent {
  return new Agent({
    id: `${bank.toLowerCase()}-agent`,
    name: `${bank} Agent`,
    instructions: BANK_PROMPTS[bank],
    model: createOpenCodeGoModel(apiKey),
  });
}
