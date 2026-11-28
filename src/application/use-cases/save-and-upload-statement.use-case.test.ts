import { describe, it, expect, vi } from 'vitest';
import { SaveAndUploadStatementUseCase } from './save-and-upload-statement.use-case.js';
import { FileTooLargeError, UnsupportedFileTypeError } from '../../domain/errors.js';
import type { FileStoragePort } from '../ports/file-storage.port.js';
import type { StatementUploaderPort } from '../ports/statement-uploader.port.js';

function makeFile(overrides: Partial<{ type: string; name: string; size: number }> = {}): File {
  return {
    type: 'application/pdf',
    name: 'extracto.pdf',
    size: 100,
    arrayBuffer: async () => new ArrayBuffer(0),
    ...overrides,
  } as File;
}

describe('SaveAndUploadStatementUseCase', () => {
  it('rechaza archivos que no son PDF', async () => {
    const useCase = new SaveAndUploadStatementUseCase({} as FileStoragePort, {} as StatementUploaderPort);
    await expect(
      useCase.execute({ file: makeFile({ type: 'text/plain', name: 'x.txt' }), bank: 'Macro', maxSizeBytes: 1000 }),
    ).rejects.toBeInstanceOf(UnsupportedFileTypeError);
  });

  it('rechaza archivos que superan el tamaño máximo', async () => {
    const useCase = new SaveAndUploadStatementUseCase({} as FileStoragePort, {} as StatementUploaderPort);
    await expect(
      useCase.execute({ file: makeFile({ size: 2000 }), bank: 'Macro', maxSizeBytes: 1000 }),
    ).rejects.toBeInstanceOf(FileTooLargeError);
  });

  it('guarda, sube y devuelve fileId y tempPath', async () => {
    const fileStorage: FileStoragePort = {
      save: vi.fn().mockResolvedValue('/tmp/x.pdf'),
      remove: vi.fn().mockResolvedValue(undefined),
    };
    const uploader: StatementUploaderPort = {
      upload: vi.fn().mockResolvedValue('file-123'),
    };

    const useCase = new SaveAndUploadStatementUseCase(fileStorage, uploader);
    const result = await useCase.execute({ file: makeFile(), bank: 'Macro', maxSizeBytes: 1000 });

    expect(result.fileId).toBe('file-123');
    expect(result.tempPath).toBe('/tmp/x.pdf');
    expect(fileStorage.save).toHaveBeenCalledWith(expect.any(Buffer), 'extracto.pdf');
    expect(uploader.upload).toHaveBeenCalledWith('/tmp/x.pdf');
  });

  it('limpia el archivo temporal si la subida falla', async () => {
    const fileStorage: FileStoragePort = {
      save: vi.fn().mockResolvedValue('/tmp/x.pdf'),
      remove: vi.fn().mockResolvedValue(undefined),
    };
    const uploader: StatementUploaderPort = {
      upload: vi.fn().mockRejectedValue(new Error('upload failed')),
    };

    const useCase = new SaveAndUploadStatementUseCase(fileStorage, uploader);
    await expect(useCase.execute({ file: makeFile(), bank: 'Macro', maxSizeBytes: 1000 })).rejects.toThrow('upload failed');
    expect(fileStorage.remove).toHaveBeenCalledWith('/tmp/x.pdf');
  });
});
