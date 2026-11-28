import type { LocalFilePath, UploadedFile } from '../../domain/model/file.js';
import { isPdf } from '../../domain/model/file.js';
import { FileTooLargeError, UnsupportedFileTypeError } from '../../domain/errors.js';
import type { FileStoragePort } from '../ports/file-storage.port.js';

export interface SaveStatementInput {
  file: UploadedFile;
}

export class SaveStatementUseCase {
  constructor(
    private readonly fileStorage: FileStoragePort,
    private readonly maxSizeBytes: number,
  ) {}

  async execute(input: SaveStatementInput): Promise<LocalFilePath> {
    if (!isPdf(input.file)) {
      throw new UnsupportedFileTypeError(input.file.type);
    }

    if (input.file.size > this.maxSizeBytes) {
      throw new FileTooLargeError(this.maxSizeBytes);
    }

    const arrayBuffer = await input.file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return this.fileStorage.save(buffer, input.file.name);
  }
}
