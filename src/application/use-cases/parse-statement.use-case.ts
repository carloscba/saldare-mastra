import type { FileId } from '../../domain/model/file.js';
import type { PdfParseResult } from '../../domain/model/pdf-result.js';
import type { PdfParserPort } from '../ports/pdf-parser.port.js';

export class ParseStatementUseCase {
  constructor(private readonly parser: PdfParserPort) {}

  async execute(fileId: FileId): Promise<PdfParseResult> {
    return this.parser.parse(fileId);
  }
}
