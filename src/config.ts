import { z } from 'zod';

export const configSchema = z.object({
  llamaCloudApiKey: z.string().min(1, 'LLAMA_CLOUD_API_KEY es requerida'),
  openCodeApiKey: z.string().min(1, 'OPENCODE_API_KEY es requerida'),
  embeddingProviderId: z.string().min(1).default('opencode-go'),
  embeddingModelId: z.string().min(1).default('gemini-embedding-2'),
  embeddingUrl: z.string().url().default('https://opencode.ai/inference/go/openai/v1'),
  categoriasPath: z.string().min(1).default('categorias/categorias.json'),
  categorizationMinSimilarity: z.coerce.number().min(0).max(1).default(0.7),
  port: z.coerce.number().int().positive().default(4111),
  maxPdfSizeBytes: z.coerce.number().int().positive().default(5 * 1024 * 1024),
  maxBodySizeBytes: z.coerce.number().int().positive().default(6 * 1024 * 1024),
  tempDir: z.string().default('/tmp/saldare-mastra'),
  csvOutputDir: z.string().min(1).default('public'),
});

export type Config = z.infer<typeof configSchema>;

function loadConfig() {
  return configSchema.parse({
    llamaCloudApiKey: process.env.LLAMA_CLOUD_API_KEY,
    openCodeApiKey: process.env.OPENCODE_API_KEY,
    embeddingProviderId: process.env.EMBEDDING_PROVIDER_ID,
    embeddingModelId: process.env.EMBEDDING_MODEL_ID,
    embeddingUrl: process.env.EMBEDDING_URL,
    categoriasPath: process.env.CATEGORIAS_PATH,
    categorizationMinSimilarity: process.env.CATEGORIZATION_MIN_SIMILARITY,
    port: process.env.PORT,
    maxPdfSizeBytes: process.env.MAX_PDF_SIZE_BYTES,
    maxBodySizeBytes: process.env.MAX_BODY_SIZE_BYTES,
    tempDir: process.env.TEMP_DIR,
    csvOutputDir: process.env.CSV_OUTPUT_DIR,
  });
}

export const config = process.env.NODE_ENV === 'test' && !process.env.LLAMA_CLOUD_API_KEY
  ? configSchema.parse({
      llamaCloudApiKey: 'test-key',
      openCodeApiKey: 'test-key',
      embeddingProviderId: process.env.EMBEDDING_PROVIDER_ID,
      embeddingModelId: process.env.EMBEDDING_MODEL_ID,
      embeddingUrl: process.env.EMBEDDING_URL,
      categoriasPath: process.env.CATEGORIAS_PATH,
      categorizationMinSimilarity: process.env.CATEGORIZATION_MIN_SIMILARITY,
      port: process.env.PORT,
      maxPdfSizeBytes: process.env.MAX_PDF_SIZE_BYTES,
      maxBodySizeBytes: process.env.MAX_BODY_SIZE_BYTES,
      tempDir: process.env.TEMP_DIR,
      csvOutputDir: process.env.CSV_OUTPUT_DIR,
    })
  : loadConfig();
