import { z } from 'zod';

export const configSchema = z.object({
  llamaCloudApiKey: z.string().min(1, 'LLAMA_CLOUD_API_KEY es requerida'),
  openCodeApiKey: z.string().min(1, 'OPENCODE_API_KEY es requerida'),
  port: z.coerce.number().int().positive().default(4111),
  maxPdfSizeBytes: z.coerce.number().int().positive().default(5 * 1024 * 1024),
  maxBodySizeBytes: z.coerce.number().int().positive().default(6 * 1024 * 1024),
  tempDir: z.string().default('/tmp/saldare-mastra'),
});

export type Config = z.infer<typeof configSchema>;

function loadConfig() {
  return configSchema.parse({
    llamaCloudApiKey: process.env.LLAMA_CLOUD_API_KEY,
    openCodeApiKey: process.env.OPENCODE_API_KEY,
    port: process.env.PORT,
    maxPdfSizeBytes: process.env.MAX_PDF_SIZE_BYTES,
    maxBodySizeBytes: process.env.MAX_BODY_SIZE_BYTES,
    tempDir: process.env.TEMP_DIR,
  });
}

export const config = process.env.NODE_ENV === 'test' && !process.env.LLAMA_CLOUD_API_KEY
  ? configSchema.parse({
      llamaCloudApiKey: 'test-key',
      openCodeApiKey: 'test-key',
      port: process.env.PORT,
      maxPdfSizeBytes: process.env.MAX_PDF_SIZE_BYTES,
      maxBodySizeBytes: process.env.MAX_BODY_SIZE_BYTES,
      tempDir: process.env.TEMP_DIR,
    })
  : loadConfig();
