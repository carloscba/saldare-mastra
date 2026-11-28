import type { Bank } from '../../domain/model/bank.js';
import type { MovementsResult } from '../../domain/model/movement.js';
import type { MovementExtractorRegistry } from '../ports/movement-extractor.port.js';

export class ExtractMovementsUseCase {
  constructor(private readonly registry: MovementExtractorRegistry) {}

  async execute(markdown: string, bank: Bank): Promise<MovementsResult> {
    const extractor = this.registry.get(bank);
    return extractor.extract(markdown, bank);
  }
}
