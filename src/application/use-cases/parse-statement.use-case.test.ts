import { describe, it, expect, vi } from 'vitest';
import { ParseStatementUseCase } from './parse-statement.use-case.js';
import type { PdfParserPort } from '../ports/pdf-parser.port.js';

describe('ParseStatementUseCase', () => {
  it('delega en el parser y devuelve el resultado', async () => {
    const parser: PdfParserPort = {
      parse: vi.fn().mockResolvedValue({ markdown: '# Extracto', pageCount: 2 }),
    };

    const useCase = new ParseStatementUseCase(parser);
    const result = await useCase.execute('file-123');

    expect(parser.parse).toHaveBeenCalledWith('file-123');
    expect(result).toEqual({ markdown: '# Extracto', pageCount: 2 });
  });
});
