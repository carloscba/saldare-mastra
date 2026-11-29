import { describe, it, expect, vi } from 'vitest';
import { EmbedDescriptionsUseCase } from './embed-descriptions.use-case.js';
import type { DescriptionEmbeddingPort } from '../ports/description-embedding.port.js';
import type { Movement } from '../../domain/model/movement.js';

const movement = (descripcion: string): Movement => ({
  cuenta: '1234-567890/1',
  fecha: '2025-01-15',
  descripcion,
  referencia: '',
  debito: 1250.5,
  credito: 0,
  saldo: 9875.25,
  categoria: '',
});

describe('EmbedDescriptionsUseCase', () => {
  it('embebe solo las descripciones no vacías y preserva el orden', async () => {
    const embedder: DescriptionEmbeddingPort = {
      embed: vi.fn().mockResolvedValue([
        [0.1, 0.2],
        [0.3, 0.4],
      ]),
    };

    const useCase = new EmbedDescriptionsUseCase(embedder);
    const result = await useCase.execute([
      movement('Compra supermercado'),
      movement(''),
      movement('Pago servicios'),
    ]);

    expect(embedder.embed).toHaveBeenCalledWith(['Compra supermercado', 'Pago servicios']);
    expect(result).toHaveLength(3);
    expect(result[0].descripcion_vector).toEqual([0.1, 0.2]);
    expect(result[1].descripcion_vector).toEqual([]);
    expect(result[2].descripcion_vector).toEqual([0.3, 0.4]);
  });

  it('devuelve una lista vacía sin llamar al embedder', async () => {
    const embedder: DescriptionEmbeddingPort = {
      embed: vi.fn(),
    };

    const useCase = new EmbedDescriptionsUseCase(embedder);
    const result = await useCase.execute([]);

    expect(result).toEqual([]);
    expect(embedder.embed).not.toHaveBeenCalled();
  });

  it('asigna vector vacío a todas las descripciones vacías sin llamar al embedder', async () => {
    const embedder: DescriptionEmbeddingPort = {
      embed: vi.fn(),
    };

    const useCase = new EmbedDescriptionsUseCase(embedder);
    const result = await useCase.execute([movement(''), movement('')]);

    expect(embedder.embed).not.toHaveBeenCalled();
    expect(result[0].descripcion_vector).toEqual([]);
    expect(result[1].descripcion_vector).toEqual([]);
  });
});
