import { z } from 'zod';

export const bankSchema = z.enum(['Macro', 'Galicia', 'Santander', 'Frances']);
export type Bank = z.infer<typeof bankSchema>;

export const SUPPORTED_BANKS = bankSchema.options;
