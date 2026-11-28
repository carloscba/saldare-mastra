import { describe, it, expect, vi } from 'vitest';
import { UploadStatementUseCase } from './upload-statement.use-case.js';
import type { StatementUploaderPort } from '../ports/statement-uploader.port.js';

describe('UploadStatementUseCase', () => {
  it('delega en el uploader y devuelve el fileId', async () => {
    const uploader: StatementUploaderPort = {
      upload: vi.fn().mockResolvedValue('file-123'),
    };

    const useCase = new UploadStatementUseCase(uploader);
    const fileId = await useCase.execute('/tmp/x.pdf');

    expect(uploader.upload).toHaveBeenCalledWith('/tmp/x.pdf');
    expect(fileId).toBe('file-123');
  });
});
