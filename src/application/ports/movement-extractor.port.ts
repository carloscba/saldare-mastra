import type { Bank } from '../../domain/model/bank.js';
import type { MovementsResult } from '../../domain/model/movement.js';

export interface MovementExtractorPort {
  extract(markdown: string, bank: Bank): Promise<MovementsResult>;
}

export interface MovementExtractorRegistry {
  get(bank: Bank): MovementExtractorPort;
}
