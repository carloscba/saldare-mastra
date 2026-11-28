import { z } from 'zod';

export const localFilePathSchema = z.string().min(1);
export type LocalFilePath = z.infer<typeof localFilePathSchema>;

export const fileIdSchema = z.string().min(1);
export type FileId = z.infer<typeof fileIdSchema>;

export const uploadedFileSchema = z.object({
  name: z.string().min(1),
  type: z.string(),
  size: z.number().int().nonnegative(),
});

export type UploadedFile = z.infer<typeof uploadedFileSchema> & {
  arrayBuffer: () => Promise<ArrayBuffer>;
};

export function isPdf(file: { type: string; name: string }): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}
