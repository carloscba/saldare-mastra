import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { VectorCategoryClassifierAdapter } from './vector-category-classifier.adapter.js';

const catalogos: string[] = [];

async function createCatalog(entries: object[]): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'saldare-categorias-'));
  catalogos.push(dir);
  const file = join(dir, 'categorias.json');
  await writeFile(file, JSON.stringify(entries), 'utf-8');
  return file;
}

afterEach(async () => {
  await Promise.all(catalogos.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
});

describe('VectorCategoryClassifierAdapter', () => {
  it('asigna la categoría del vector de referencia más similar', async () => {
    const path = await createCatalog([
      { descripcion: 'A', descripcion_vector: [1, 0], categoria: 'Categoria A' },
      { descripcion: 'B', descripcion_vector: [0, 1], categoria: 'Categoria B' },
    ]);
    const adapter = new VectorCategoryClassifierAdapter({ categoriasPath: path, minSimilarity: 0.7 });

    const result = await adapter.classify([
      [0.98, 0.1],
      [0.1, 0.98],
    ]);

    expect(result).toEqual(['Categoria A', 'Categoria B']);
  });

  it('devuelve cadena vacía cuando la similitud no supera el umbral', async () => {
    const path = await createCatalog([
      { descripcion: 'A', descripcion_vector: [1, 0], categoria: 'Categoria A' },
    ]);
    const adapter = new VectorCategoryClassifierAdapter({ categoriasPath: path, minSimilarity: 0.95 });

    const result = await adapter.classify([[0.7, 0.7]]);

    expect(result).toEqual(['']);
  });

  it('lanza un error cuando la dimensión del vector no coincide con el catálogo', async () => {
    const path = await createCatalog([
      { descripcion: 'A', descripcion_vector: [1, 0], categoria: 'Categoria A' },
    ]);
    const adapter = new VectorCategoryClassifierAdapter({ categoriasPath: path, minSimilarity: 0.7 });

    await expect(adapter.classify([[1, 0, 0]])).rejects.toThrow(/dimensión/i);
  });

  it('lanza un error cuando el catálogo no existe', async () => {
    const adapter = new VectorCategoryClassifierAdapter({
      categoriasPath: '/ruta/inexistente/categorias.json',
      minSimilarity: 0.7,
    });

    await expect(adapter.classify([[1, 0]])).rejects.toThrow();
  });
});
