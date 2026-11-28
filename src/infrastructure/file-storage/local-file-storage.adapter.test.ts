import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { LocalFileStorageAdapter } from './local-file-storage.adapter.js';

describe('LocalFileStorageAdapter', () => {
  let tempDir: string;
  let adapter: LocalFileStorageAdapter;

  beforeEach(() => {
    tempDir = path.join(os.tmpdir(), crypto.randomUUID());
    adapter = new LocalFileStorageAdapter({ baseDir: tempDir });
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('guarda el archivo y devuelve una ruta absoluta', async () => {
    const savedPath = await adapter.save(Buffer.from('fake-pdf'), 'extracto.pdf');
    expect(path.dirname(savedPath)).toBe(tempDir);
    expect(fs.existsSync(savedPath)).toBe(true);
    expect(fs.readFileSync(savedPath).toString()).toBe('fake-pdf');
  });

  it('elimina el archivo temporal', async () => {
    const savedPath = await adapter.save(Buffer.from('fake-pdf'), 'extracto.pdf');
    await adapter.remove(savedPath);
    expect(fs.existsSync(savedPath)).toBe(false);
  });
});
