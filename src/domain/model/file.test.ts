import { describe, it, expect } from 'vitest';
import { isPdf, uploadedFileSchema } from './file.js';

describe('isPdf', () => {
  it('acepta archivos con type application/pdf', () => {
    expect(isPdf({ type: 'application/pdf', name: 'doc.txt' })).toBe(true);
  });

  it('acepta archivos cuyo nombre termina en .pdf', () => {
    expect(isPdf({ type: 'text/plain', name: 'extracto.PDF' })).toBe(true);
    expect(isPdf({ type: 'text/plain', name: 'extracto.pdf' })).toBe(true);
  });

  it('rechaza archivos que no son PDF', () => {
    expect(isPdf({ type: 'text/plain', name: 'extracto.txt' })).toBe(false);
  });
});

describe('uploadedFileSchema', () => {
  it('rechaza archivos sin nombre', () => {
    expect(() =>
      uploadedFileSchema.parse({
        name: '',
        type: 'application/pdf',
        size: 100,
      }),
    ).toThrow();
  });

  it('rechaza tamaños negativos', () => {
    expect(() =>
      uploadedFileSchema.parse({
        name: 'x.pdf',
        type: 'application/pdf',
        size: -1,
      }),
    ).toThrow();
  });

  it('acepta metadatos válidos', () => {
    const file = uploadedFileSchema.parse({
      name: 'x.pdf',
      type: 'application/pdf',
      size: 100,
    });
    expect(file.name).toBe('x.pdf');
  });
});
