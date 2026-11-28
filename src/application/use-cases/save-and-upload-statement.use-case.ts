import type { Bank } from '../../domain/model/bank.js';
import type { FileId, LocalFilePath, UploadedFile } from '../../domain/model/file.js';
import {
  FileTooLargeError,
  UnsupportedFileTypeError,
} from '../../domain/errors.js';
import { isPdf } from '../../domain/model/file.js';
import type { FileStoragePort } from '../ports/file-storage.port.js';
import type { StatementUploaderPort } from '../ports/statement-uploader.port.js';

export interface SaveAndUploadStatementInput {
  file: UploadedFile;
  bank: Bank;
  maxSizeBytes: number;
}

export interface SaveAndUploadStatementOutput {
  fileId: FileId;
  tempPath: LocalFilePath;
}

export class SaveAndUploadStatementUseCase {
  constructor(
    private readonly fileStorage: FileStoragePort,
    private readonly uploader: StatementUploaderPort,
  ) {}

  async execute(input: SaveAndUploadStatementInput): Promise<SaveAndUploadStatementOutput> {
    if (!isPdf(input.file)) {
      throw new UnsupportedFileTypeError(input.file.type);
    }

    if (input.file.size > input.maxSizeBytes) {
      throw new FileTooLargeError(input.maxSizeBytes);
    }

    const arrayBuffer = await input.file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const tempPath = await this.fileStorage.save(buffer, input.file.name);

    try {
      const fileId = await this.uploader.upload(tempPath);
      return { fileId, tempPath };
    } catch (err) {
      await this.fileStorage.remove(tempPath).catch(() => {
        // Ignorar errores de limpieza; no deben ocultar el error original
      });
      throw err;
    }
  }
}
