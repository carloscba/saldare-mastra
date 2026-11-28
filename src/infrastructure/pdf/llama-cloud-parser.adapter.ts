import LlamaCloud from '@llamaindex/llama-cloud';
import type { FileId } from '../../domain/model/file.js';
import type { PdfParseResult } from '../../domain/model/pdf-result.js';
import type { PdfParserPort } from '../../application/ports/pdf-parser.port.js';

export interface LlamaCloudParserConfig {
  apiKey: string;
}

export class LlamaCloudPdfParserAdapter implements PdfParserPort {
  private readonly client: LlamaCloud;

  constructor(config: LlamaCloudParserConfig) {
    this.client = new LlamaCloud({ apiKey: config.apiKey });
  }

  async parse(fileId: FileId): Promise<PdfParseResult> {
    const result = await this.client.parsing.parse(
      {
        file_id: fileId,
        tier: 'cost_effective',
        version: 'latest',
        expand: ['markdown'],
      },
      {
        pollingInterval: 2,
        timeout: 120,
      },
    );

    const pages = result.markdown?.pages ?? [];
    const markdown =
      result.markdown_full ??
      pages.map((page) => ('markdown' in page ? page.markdown : '')).join('\n');

    return {
      markdown,
      pageCount: pages.length,
    };
  }
}
