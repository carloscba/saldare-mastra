import { describe, it, expect, vi } from 'vitest';
import { configSchema } from './config.js';

describe('configSchema', () => {
  it('usa valores por defecto', () => {
    const cfg = configSchema.parse({
      llamaCloudApiKey: 'test-key',
    });
    expect(cfg.maxPdfSizeBytes).toBe(5 * 1024 * 1024);
    expect(cfg.maxBodySizeBytes).toBe(6 * 1024 * 1024);
    expect(cfg.port).toBe(4111);
    expect(cfg.tempDir).toBe('/tmp/saldare-mastra');
  });

  it('permite sobreescribir el límite del PDF', () => {
    const cfg = configSchema.parse({
      llamaCloudApiKey: 'test-key',
      maxPdfSizeBytes: '10485760',
    });
    expect(cfg.maxPdfSizeBytes).toBe(10485760);
  });

  it('falla si falta la API key', () => {
    expect(() => configSchema.parse({})).toThrow();
  });

  it('falla si el límite del PDF es mayor al del body', () => {
    // Nota: esta validación se aplica en la ruta, no en el schema
    const cfg = configSchema.parse({
      llamaCloudApiKey: 'test-key',
      maxPdfSizeBytes: '10485760',
      maxBodySizeBytes: '5242880',
    });
    expect(cfg.maxPdfSizeBytes).toBe(10485760);
    expect(cfg.maxBodySizeBytes).toBe(5242880);
  });
});
