import type { Movement, MovementWithVector } from '../../domain/model/movement.js';
import type { MovementCategorizationPort } from '../ports/movement-categorization.port.js';

export class CategorizeMovementsUseCase {
  constructor(private readonly classifier: MovementCategorizationPort) {}

  async execute(movements: MovementWithVector[]): Promise<Movement[]> {
    if (movements.length === 0) {
      return [];
    }

    const nonEmptyIndexes: number[] = [];
    const vectors: number[][] = [];
    movements.forEach((movement, index) => {
      if (movement.descripcion_vector.length > 0) {
        nonEmptyIndexes.push(index);
        vectors.push(movement.descripcion_vector);
      }
    });

    let categories: string[] = [];
    if (vectors.length > 0) {
      categories = await this.classifier.classify(vectors);
    }

    const categoryByIndex = new Map<number, string>();
    nonEmptyIndexes.forEach((movementIndex, i) => {
      categoryByIndex.set(movementIndex, categories[i]);
    });

    return movements.map((movement, index) => {
      const { descripcion_vector: _vector, ...rest } = movement;
      return { ...rest, categoria: categoryByIndex.get(index) ?? '' };
    });
  }
}
