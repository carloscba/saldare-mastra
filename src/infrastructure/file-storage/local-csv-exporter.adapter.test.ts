import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { LocalCsvExporterAdapter } from './local-csv-exporter.adapter.js';

describe('LocalCsvExporterAdapter', () => {
  let baseDir: string;
  let adapter: LocalCsvExporterAdapter;

  beforeEach(() => {
    baseDir = path.join(os.tmpdir(), crypto.randomUUID());
    adapter = new LocalCsvExporterAdapter();
  });

  afterEach(() => {
    fs.rmSync(baseDir, { recursive: true, force: true });
  });

  it('escribe el contenido y devuelve la ruta completa', async () => {
    const savedPath = await adapter.write(baseDir, 'extracto.csv', 'cuenta\n1234');
    expect(savedPath).toBe(path.join(baseDir, 'extracto.csv'));
    expect(fs.existsSync(savedPath)).toBe(true);
    expect(fs.readFileSync(savedPath, 'utf-8')).toBe('cuenta\n1234');
  });

  it('crea directorios intermedios', async () => {
    const nested = path.join(baseDir, 'a', 'b', 'c');
    await adapter.write(nested, 'extracto.csv', 'x');
    expect(fs.existsSync(path.join(nested, 'extracto.csv'))).toBe(true);
  });

  it('sobrescribe un archivo existente', async () => {
    await adapter.write(baseDir, 'extracto.csv', 'primero');
    await adapter.write(baseDir, 'extracto.csv', 'segundo');
    expect(fs.readFileSync(path.join(baseDir, 'extracto.csv'), 'utf-8')).toBe('segundo');
  });
});
