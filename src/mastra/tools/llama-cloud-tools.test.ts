import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { llamaCloudUploadTool, llamaCloudParseJsonTool } from './llama-cloud-tools.js';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

describe('llamaCloudUploadTool', () => {
  const originalEnv = process.env.LLAMA_CLOUD_API_KEY;
  let tempFile: string;

  beforeEach(() => {
    process.env.LLAMA_CLOUD_API_KEY = 'test-key';
    tempFile = path.join(os.tmpdir(), `${crypto.randomUUID()}.pdf`);
    fs.writeFileSync(tempFile, 'fake-pdf-content');
  });

  afterEach(() => {
    process.env.LLAMA_CLOUD_API_KEY = originalEnv;
    try {
      fs.unlinkSync(tempFile);
    } catch {
      // ignorar
    }
  });

  it('falla si falta la API key', async () => {
    delete process.env.LLAMA_CLOUD_API_KEY;
    await expect(llamaCloudUploadTool.execute!({ filePath: tempFile })).rejects.toThrow(
      'Missing LLAMA_CLOUD_API_KEY',
    );
  });

  it('falla si el archivo no existe', async () => {
    await expect(
      llamaCloudUploadTool.execute!({ filePath: '/no/existe.pdf' }),
    ).rejects.toThrow('File not found');
  });
});

describe('llamaCloudParseJsonTool', () => {
  const originalEnv = process.env.LLAMA_CLOUD_API_KEY;

  beforeEach(() => {
    process.env.LLAMA_CLOUD_API_KEY = 'test-key';
  });

  afterEach(() => {
    process.env.LLAMA_CLOUD_API_KEY = originalEnv;
  });

  it('falla si falta la API key', async () => {
    delete process.env.LLAMA_CLOUD_API_KEY;
    await expect(llamaCloudParseJsonTool.execute!({ fileId: '123' })).rejects.toThrow(
      'Missing LLAMA_CLOUD_API_KEY',
    );
  });
});
