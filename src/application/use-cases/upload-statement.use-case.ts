import type { FileId, LocalFilePath } from '../../domain/model/file.js';
import type { StatementUploaderPort } from '../ports/statement-uploader.port.js';

export class UploadStatementUseCase {
  constructor(private readonly uploader: StatementUploaderPort) {}

  async execute(tempPath: LocalFilePath): Promise<FileId> {
    return this.uploader.upload(tempPath);
  }
}
