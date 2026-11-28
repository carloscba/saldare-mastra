import { z } from 'zod';

export const pdfParseResultSchema = z.object({
  markdown: z.string(),
  pageCount: z.number().int().nonnegative(),
});
export type PdfParseResult = z.infer<typeof pdfParseResultSchema>;
