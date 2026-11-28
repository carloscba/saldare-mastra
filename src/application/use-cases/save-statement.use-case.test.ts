import { describe, it, expect, vi } from 'vitest';
import { SaveStatementUseCase } from './save-statement.use-case.js';
import { FileTooLargeError, UnsupportedFileTypeError } from '../../domain/errors.js';
import type { FileStoragePort } from '../ports/file-storage.port.js';

function makeFile(overrides: Partial<{ type: string; name: string; size: number }> = {}): File {
  return {
    type: 'application/pdf',
    name: 'extracto.pdf',
    size: 100,
    arrayBuffer: async () => new ArrayBuffer(0),
    ...overrides,
  } as File;
}

describe('SaveStatementUseCase', () => {
  it('rechaza archivos que no son PDF', async () => {
    const useCase = new SaveStatementUseCase({} as FileStoragePort, 1000);
    await expect(
      useCase.execute({ file: makeFile({ type: 'text/plain', name: 'x.txt' }) }),
    ).rejects.toBeInstanceOf(UnsupportedFileTypeError);
  });

  it('rechaza archivos que superan el tamaño máximo', async () => {
    const useCase = new SaveStatementUseCase({} as FileStoragePort, 1000);
    await expect(useCase.execute({ file: makeFile({ size: 2000 }) })).rejects.toBeInstanceOf(
      FileTooLargeError,
    );
  });

  it('guarda el archivo y devuelve la ruta temporal', async () => {
    const fileStorage: FileStoragePort = {
      save: vi.fn().mockResolvedValue('/tmp/x.pdf'),
      remove: vi.fn(),
    };

    const useCase = new SaveStatementUseCase(fileStorage, 1000);
    const path = await useCase.execute({ file: makeFile() });

    expect(path).toBe('/tmp/x.pdf');
    expect(fileStorage.save).toHaveBeenCalledWith(expect.any(Buffer), 'extracto.pdf');
  });
});
