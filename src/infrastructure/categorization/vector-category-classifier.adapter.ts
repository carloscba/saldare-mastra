import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { MovementCategorizationPort } from '../../application/ports/movement-categorization.port.js';

interface CategoryEntry {
  descripcion: string;
  descripcion_vector: number[];
  categoria: string;
}

interface NormalizedCategory {
  categoria: string;
  vector: number[];
}

export interface VectorCategoryClassifierConfig {
  categoriasPath: string;
  minSimilarity: number;
}

function norm(vector: number[]): number {
  let sum = 0;
  for (const value of vector) {
    sum += value * value;
  }
  return Math.sqrt(sum);
}

function normalize(vector: number[]): number[] {
  const length = norm(vector);
  if (length === 0) {
    return vector;
  }
  return vector.map((value) => value / length);
}

function dot(a: number[], b: number[]): number {
  let result = 0;
  for (let i = 0; i < a.length; i += 1) {
    result += a[i] * b[i];
  }
  return result;
}

function isCategoryEntry(value: unknown): value is CategoryEntry {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.categoria === 'string' &&
    Array.isArray(entry.descripcion_vector) &&
    entry.descripcion_vector.every((item) => typeof item === 'number')
  );
}

export class VectorCategoryClassifierAdapter implements MovementCategorizationPort {
  private readonly categoriasPath: string;
  private readonly minSimilarity: number;
  private catalogPromise: Promise<NormalizedCategory[]> | null = null;

  constructor(config: VectorCategoryClassifierConfig) {
    this.categoriasPath = config.categoriasPath;
    this.minSimilarity = config.minSimilarity;
  }

  async classify(vectors: number[][]): Promise<string[]> {
    const catalog = await this.loadCatalog();
    const dimension = catalog.length > 0 ? catalog[0].vector.length : 0;

    return vectors.map((vector) => {
      if (vector.length !== dimension) {
        throw new Error(
          `La dimensión del vector (${vector.length}) no coincide con la del catálogo (${dimension})`,
        );
      }

      const queryNorm = norm(vector);
      if (queryNorm === 0) {
        return '';
      }

      let bestSimilarity = -Infinity;
      let bestCategory = '';
      for (const entry of catalog) {
        const similarity = dot(vector, entry.vector) / queryNorm;
        if (similarity > bestSimilarity) {
          bestSimilarity = similarity;
          bestCategory = entry.categoria;
        }
      }

      return bestSimilarity >= this.minSimilarity ? bestCategory : '';
    });
  }

  private loadCatalog(): Promise<NormalizedCategory[]> {
    if (!this.catalogPromise) {
      this.catalogPromise = this.readAndNormalizeCatalog();
    }
    return this.catalogPromise;
  }

  private async readAndNormalizeCatalog(): Promise<NormalizedCategory[]> {
    const raw = await readFile(resolve(this.categoriasPath), 'utf-8');
    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed) || !parsed.every(isCategoryEntry)) {
      throw new Error('El catálogo de categorías tiene un formato inválido');
    }

    if (parsed.length === 0) {
      throw new Error('El catálogo de categorías está vacío');
    }

    return parsed.map((entry) => ({
      categoria: entry.categoria,
      vector: normalize(entry.descripcion_vector),
    }));
  }
}
