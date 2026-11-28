import { describe, it, expect, vi } from 'vitest';
import { RemoveTempFileUseCase } from './remove-temp-file.use-case.js';
import type { FileStoragePort } from '../ports/file-storage.port.js';

describe('RemoveTempFileUseCase', () => {
  it('elimina el archivo temporal', async () => {
    const fileStorage: FileStoragePort = {
      save: vi.fn(),
      remove: vi.fn().mockResolvedValue(undefined),
    };

    const useCase = new RemoveTempFileUseCase(fileStorage);
    await useCase.execute('/tmp/x.pdf');

    expect(fileStorage.remove).toHaveBeenCalledWith('/tmp/x.pdf');
  });

  it('no lanza error si la eliminación falla', async () => {
    const fileStorage: FileStoragePort = {
      save: vi.fn(),
      remove: vi.fn().mockRejectedValue(new Error('no existe')),
    };

    const useCase = new RemoveTempFileUseCase(fileStorage);
    await expect(useCase.execute('/tmp/x.pdf')).resolves.toBeUndefined();
  });
});
