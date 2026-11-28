import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { parseMock } = vi.hoisted(() => ({ parseMock: vi.fn() }));

vi.mock('@llamaindex/llama-cloud', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@llamaindex/llama-cloud')>();
  return {
    ...actual,
    default: class {
      parsing = { parse: parseMock };
      files = { create: vi.fn() };
    },
  };
});

import { LlamaCloudPdfParserAdapter } from './llama-cloud-parser.adapter.js';

describe('LlamaCloudPdfParserAdapter', () => {
  const originalEnv = process.env.LLAMA_CLOUD_API_KEY;

  beforeEach(() => {
    process.env.LLAMA_CLOUD_API_KEY = 'test-key';
    parseMock.mockReset();
  });

  afterEach(() => {
    process.env.LLAMA_CLOUD_API_KEY = originalEnv;
  });

  it('devuelve markdown completo y número de páginas', async () => {
    const markdown = '# Extracto';
    parseMock.mockResolvedValue({
      markdown_full: markdown,
      markdown: {
        pages: [
          { page_number: 1, markdown: '# Página 1', success: true },
          { page_number: 2, markdown: '# Página 2', success: true },
        ],
      },
    });

    const adapter = new LlamaCloudPdfParserAdapter({ apiKey: 'test-key' });
    const result = await adapter.parse('file-123');

    expect(result.markdown).toBe(markdown);
    expect(result.pageCount).toBe(2);
    expect(parseMock).toHaveBeenCalledWith(
      {
        file_id: 'file-123',
        tier: 'cost_effective',
        version: 'latest',
        expand: ['markdown'],
      },
      { pollingInterval: 2, timeout: 120 },
    );
  });

  it('une las páginas cuando no hay markdown_full', async () => {
    parseMock.mockResolvedValue({
      markdown_full: null,
      markdown: {
        pages: [
          { page_number: 1, markdown: '# Página 1', success: true },
          { page_number: 2, markdown: '# Página 2', success: true },
        ],
      },
    });

    const adapter = new LlamaCloudPdfParserAdapter({ apiKey: 'test-key' });
    const result = await adapter.parse('file-123');

    expect(result.markdown).toBe('# Página 1\n# Página 2');
    expect(result.pageCount).toBe(2);
  });
});
