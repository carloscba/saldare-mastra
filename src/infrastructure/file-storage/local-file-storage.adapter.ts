import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { LocalFilePath } from '../../domain/model/file.js';
import type { FileStoragePort } from '../../application/ports/file-storage.port.js';

export interface LocalFileStorageConfig {
  baseDir: string;
}

export class LocalFileStorageAdapter implements FileStoragePort {
  constructor(private readonly config: LocalFileStorageConfig) {}

  async save(data: Buffer, fileName: string): Promise<LocalFilePath> {
    fs.mkdirSync(this.config.baseDir, { recursive: true });
    const extension = path.extname(fileName) || '.pdf';
    const tempPath = path.join(this.config.baseDir, `${crypto.randomUUID()}${extension}`);
    fs.writeFileSync(tempPath, data);
    return tempPath;
  }

  async remove(tempPath: LocalFilePath): Promise<void> {
    fs.unlinkSync(tempPath);
  }
}
