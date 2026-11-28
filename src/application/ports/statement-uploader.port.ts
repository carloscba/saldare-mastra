import type { FileId, LocalFilePath } from '../../domain/model/file.js';

export interface StatementUploaderPort {
  upload(localPath: LocalFilePath): Promise<FileId>;
}
