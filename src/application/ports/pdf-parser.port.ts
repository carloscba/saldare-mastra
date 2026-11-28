import type { FileId } from '../../domain/model/file.js';
import type { PdfParseResult } from '../../domain/model/pdf-result.js';

export interface PdfParserPort {
  parse(fileId: FileId): Promise<PdfParseResult>;
}
