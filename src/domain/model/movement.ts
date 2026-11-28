import { z } from 'zod';

export const movementSchema = z.record(z.string(), z.string());
export type Movement = z.infer<typeof movementSchema>;

export const movementsResultSchema = z.object({
  movements: z.array(movementSchema),
});
export type MovementsResult = z.infer<typeof movementsResultSchema>;
