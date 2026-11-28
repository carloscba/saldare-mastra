import type { LocalFilePath } from '../../domain/model/file.js';
import type { FileStoragePort } from '../ports/file-storage.port.js';

export class RemoveTempFileUseCase {
  constructor(private readonly fileStorage: FileStoragePort) {}

  async execute(tempPath: LocalFilePath): Promise<void> {
    try {
      await this.fileStorage.remove(tempPath);
    } catch {
      // Ignorar errores de limpieza; no deben fallar el workflow
    }
  }
}
