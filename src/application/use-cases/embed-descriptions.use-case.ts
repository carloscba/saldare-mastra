import type { Movement, MovementWithVector } from '../../domain/model/movement.js';
import type { DescriptionEmbeddingPort } from '../ports/description-embedding.port.js';

export class EmbedDescriptionsUseCase {
  constructor(private readonly embedder: DescriptionEmbeddingPort) {}

  async execute(movements: Movement[]): Promise<MovementWithVector[]> {
    if (movements.length === 0) {
      return [];
    }

    const nonEmptyIndexes: number[] = [];
    const descriptions: string[] = [];
    movements.forEach((movement, index) => {
      if (movement.descripcion !== '') {
        nonEmptyIndexes.push(index);
        descriptions.push(movement.descripcion);
      }
    });

    let embeddings: number[][] = [];
    if (descriptions.length > 0) {
      embeddings = await this.embedder.embed(descriptions);
    }

    const vectorByIndex = new Map<number, number[]>();
    nonEmptyIndexes.forEach((movementIndex, i) => {
      vectorByIndex.set(movementIndex, embeddings[i]);
    });

    return movements.map((movement, index) => ({
      ...movement,
      descripcion_vector: vectorByIndex.get(index) ?? [],
    }));
  }
}
