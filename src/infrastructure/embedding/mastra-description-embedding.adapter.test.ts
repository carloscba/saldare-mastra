import { describe, it, expect, vi, beforeEach } from 'vitest';

const { doEmbedMock } = vi.hoisted(() => ({ doEmbedMock: vi.fn() }));

vi.mock('@mastra/core/llm', () => ({
  ModelRouterEmbeddingModel: class {
    doEmbed = doEmbedMock;
  },
}));

import { MastraDescriptionEmbeddingAdapter } from './mastra-description-embedding.adapter.js';

describe('MastraDescriptionEmbeddingAdapter', () => {
  beforeEach(() => {
    doEmbedMock.mockReset();
  });

  it('devuelve los embeddings generados por el modelo', async () => {
    doEmbedMock.mockResolvedValue({
      embeddings: [
        [0.1, 0.2, 0.3],
        [0.4, 0.5, 0.6],
      ],
    });

    const adapter = new MastraDescriptionEmbeddingAdapter({ apiKey: 'test-key' });
    const result = await adapter.embed(['Compra supermercado', 'Pago servicios']);

    expect(result).toEqual([
      [0.1, 0.2, 0.3],
      [0.4, 0.5, 0.6],
    ]);
    expect(doEmbedMock).toHaveBeenCalledWith({
      values: ['Compra supermercado', 'Pago servicios'],
    });
  });

  it('divide en lotes de hasta 100 valores y preserva el orden', async () => {
    doEmbedMock.mockImplementation(async ({ values }: { values: string[] }) => ({
      embeddings: values.map((value) => [value.length]),
    }));

    const adapter = new MastraDescriptionEmbeddingAdapter({ apiKey: 'test-key' });
    const descriptions = Array.from({ length: 150 }, (_, i) => `desc-${i}`);
    const result = await adapter.embed(descriptions);

    expect(doEmbedMock).toHaveBeenCalledTimes(2);
    expect(result).toHaveLength(150);
    expect(doEmbedMock).toHaveBeenNthCalledWith(1, { values: descriptions.slice(0, 100) });
    expect(doEmbedMock).toHaveBeenNthCalledWith(2, { values: descriptions.slice(100) });
  });
});
