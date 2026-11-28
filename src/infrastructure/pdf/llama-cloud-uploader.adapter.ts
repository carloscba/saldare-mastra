import LlamaCloud, { toFile } from '@llamaindex/llama-cloud';
import path from 'node:path';
import fs from 'node:fs';
import type { FileId, LocalFilePath } from '../../domain/model/file.js';
import type { StatementUploaderPort } from '../../application/ports/statement-uploader.port.js';

export interface LlamaCloudUploaderConfig {
  apiKey: string;
}

export class LlamaCloudStatementUploaderAdapter implements StatementUploaderPort {
  private readonly client: LlamaCloud;

  constructor(config: LlamaCloudUploaderConfig) {
    this.client = new LlamaCloud({ apiKey: config.apiKey });
  }

  async upload(localPath: LocalFilePath): Promise<FileId> {
    if (!fs.existsSync(localPath)) {
      throw new Error(`File not found: ${localPath}`);
    }

    const stream = fs.createReadStream(localPath);
    const file = await toFile(stream, path.basename(localPath), { type: 'application/pdf' });
    const fileObj = await this.client.files.create({
      file,
      purpose: 'parse',
    });

    return fileObj.id;
  }
}
