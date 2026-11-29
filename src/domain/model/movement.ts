import { z } from 'zod';

export const movementSchema = z.object({
  cuenta: z.string().describe('Número de cuenta del extracto'),
  fecha: z.iso.date().describe('Fecha del movimiento en formato YYYY-MM-DD'),
  descripcion: z.string().describe('Descripción del movimiento'),
  referencia: z.string().default('').describe('Referencia del movimiento, vacía si no está disponible'),
  debito: z.number().default(0).describe('Importe debitado en número, 0 si no aplica'),
  credito: z.number().default(0).describe('Importe acreditado en número, 0 si no aplica'),
  saldo: z.number().describe('Saldo resultante en número'),
  categoria: z.string().default('').describe('Categoría del movimiento, vacía'),
});
export type Movement = z.infer<typeof movementSchema>;

export const movementsResultSchema = z.object({
  movements: z.array(movementSchema),
});
export type MovementsResult = z.infer<typeof movementsResultSchema>;

export const movementWithVectorSchema = movementSchema.extend({
  descripcion_vector: z.array(z.number()),
});
export type MovementWithVector = z.infer<typeof movementWithVectorSchema>;

export const movementsResultWithVectorsSchema = z.object({
  movements: z.array(movementWithVectorSchema),
});
export type MovementsResultWithVectors = z.infer<typeof movementsResultWithVectorsSchema>;
