import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { createMock, toFileMock } = vi.hoisted(() => ({
  createMock: vi.fn(),
  toFileMock: vi.fn(),
}));

vi.mock('@llamaindex/llama-cloud', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@llamaindex/llama-cloud')>();
  return {
    ...actual,
    default: class {
      files = { create: createMock };
    },
    toFile: toFileMock,
  };
});

import { LlamaCloudStatementUploaderAdapter } from './llama-cloud-uploader.adapter.js';

describe('LlamaCloudStatementUploaderAdapter', () => {
  let tempFile: string;
  const originalEnv = process.env.LLAMA_CLOUD_API_KEY;

  beforeEach(() => {
    process.env.LLAMA_CLOUD_API_KEY = 'test-key';
    tempFile = path.join(os.tmpdir(), `${crypto.randomUUID()}.pdf`);
    fs.writeFileSync(tempFile, 'fake-pdf-content');
    createMock.mockReset();
    toFileMock.mockReset();
  });

  afterEach(() => {
    process.env.LLAMA_CLOUD_API_KEY = originalEnv;
    try {
      fs.unlinkSync(tempFile);
    } catch {
      // ignorar
    }
  });

  it('falla si el archivo no existe', async () => {
    const adapter = new LlamaCloudStatementUploaderAdapter({ apiKey: 'test-key' });
    await expect(adapter.upload('/no/existe.pdf')).rejects.toThrow('File not found');
  });

  it('sube el archivo y devuelve el fileId', async () => {
    toFileMock.mockImplementation(async (stream: any) => {
      await new Promise<void>((resolve, reject) => {
        stream.on('data', () => {});
        stream.on('end', resolve);
        stream.on('error', reject);
      });
      return { consumed: true };
    });
    createMock.mockResolvedValue({ id: 'file-123' });

    const adapter = new LlamaCloudStatementUploaderAdapter({ apiKey: 'test-key' });
    const fileId = await adapter.upload(tempFile);

    expect(fileId).toBe('file-123');
    expect(toFileMock).toHaveBeenCalled();
    expect(createMock).toHaveBeenCalledWith({ file: { consumed: true }, purpose: 'parse' });
  });
});
