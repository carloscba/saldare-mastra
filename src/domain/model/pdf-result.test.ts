import { describe, it, expect } from 'vitest';
import { pdfParseResultSchema } from './pdf-result.js';

describe('pdfParseResultSchema', () => {
  it('acepta un resultado válido', () => {
    const result = pdfParseResultSchema.parse({
      markdown: '# Extracto',
      pageCount: 2,
    });
    expect(result.markdown).toBe('# Extracto');
    expect(result.pageCount).toBe(2);
  });

  it('rechiza pageCount negativo', () => {
    expect(() =>
      pdfParseResultSchema.parse({
        markdown: '# Extracto',
        pageCount: -1,
      }),
    ).toThrow();
  });
});
