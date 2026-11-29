import { ModelRouterEmbeddingModel } from '@mastra/core/llm';
import { randomUUID } from 'node:crypto';
import type { DescriptionEmbeddingPort } from '../../application/ports/description-embedding.port.js';

export interface MastraDescriptionEmbeddingConfig {
  apiKey: string;
  providerId?: string;
  modelId?: string;
  url?: string;
}

// Límite del endpoint de embeddings de gemini-embedding-2: máximo 100 valores por lote.
const MAX_VALUES_PER_BATCH = 100;

const DEFAULT_PROVIDER_ID = 'opencode-go';
const DEFAULT_MODEL_ID = 'gemini-embedding-2';
const DEFAULT_URL = 'https://opencode.ai/inference/go/openai/v1';

export class MastraDescriptionEmbeddingAdapter implements DescriptionEmbeddingPort {
  private readonly embedder: ModelRouterEmbeddingModel;

  constructor(config: MastraDescriptionEmbeddingConfig) {
    this.embedder = new ModelRouterEmbeddingModel({
      providerId: config.providerId ?? DEFAULT_PROVIDER_ID,
      modelId: config.modelId ?? DEFAULT_MODEL_ID,
      url: config.url ?? DEFAULT_URL,
      apiKey: config.apiKey,
      headers: { 'x-opencode-session': `ses-${randomUUID()}` },
    });
  }

  async embed(descriptions: string[]): Promise<number[][]> {
    if (descriptions.length === 0) {
      return [];
    }

    const batches: string[][] = [];
    for (let i = 0; i < descriptions.length; i += MAX_VALUES_PER_BATCH) {
      batches.push(descriptions.slice(i, i + MAX_VALUES_PER_BATCH));
    }

    const embeddings: number[][] = [];
    for (const batch of batches) {
      const result = await this.embedder.doEmbed({ values: batch });
      embeddings.push(...result.embeddings);
    }

    return embeddings;
  }
}
