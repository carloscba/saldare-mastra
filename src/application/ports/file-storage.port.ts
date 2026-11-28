import type { LocalFilePath } from '../../domain/model/file.js';

export interface FileStoragePort {
  save(data: Buffer, fileName: string): Promise<LocalFilePath>;
  remove(path: LocalFilePath): Promise<void>;
}
