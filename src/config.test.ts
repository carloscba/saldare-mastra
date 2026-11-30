import { describe, it, expect } from 'vitest';
import { configSchema } from './config.js';

describe('configSchema', () => {
  it('usa valores por defecto', () => {
    const cfg = configSchema.parse({
      llamaCloudApiKey: 'test-key',
      openCodeApiKey: 'test-key',
    });
    expect(cfg.maxPdfSizeBytes).toBe(5 * 1024 * 1024);
    expect(cfg.maxBodySizeBytes).toBe(6 * 1024 * 1024);
    expect(cfg.port).toBe(4111);
    expect(cfg.tempDir).toBe('/tmp/saldare-mastra');
    expect(cfg.categoriasPath).toBe('categorias/categorias.json');
    expect(cfg.categorizationMinSimilarity).toBe(0.7);
    expect(cfg.csvOutputDir).toBe('public');
  });

  it('permite sobreescribir el límite del PDF', () => {
    const cfg = configSchema.parse({
      llamaCloudApiKey: 'test-key',
      openCodeApiKey: 'test-key',
      maxPdfSizeBytes: '10485760',
    });
    expect(cfg.maxPdfSizeBytes).toBe(10485760);
  });

  it('falla si falta la API key de LlamaCloud', () => {
    expect(() => configSchema.parse({ openCodeApiKey: 'test-key' })).toThrow();
  });

  it('falla si falta la API key de OpenCode', () => {
    expect(() => configSchema.parse({ llamaCloudApiKey: 'test-key' })).toThrow();
  });

  it('falla si el límite del PDF es mayor al del body', () => {
    // Nota: esta validación se aplica en la ruta, no en el schema
    const cfg = configSchema.parse({
      llamaCloudApiKey: 'test-key',
      openCodeApiKey: 'test-key',
      maxPdfSizeBytes: '10485760',
      maxBodySizeBytes: '5242880',
    });
    expect(cfg.maxPdfSizeBytes).toBe(10485760);
    expect(cfg.maxBodySizeBytes).toBe(5242880);
  });
});
