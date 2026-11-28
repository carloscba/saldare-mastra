import type { Bank } from '../../domain/model/bank.js';
import type {
  MovementExtractorPort,
  MovementExtractorRegistry,
} from '../../application/ports/movement-extractor.port.js';

export class BankAgentRegistry implements MovementExtractorRegistry {
  constructor(private readonly extractors: Record<Bank, MovementExtractorPort>) {}

  get(bank: Bank): MovementExtractorPort {
    const extractor = this.extractors[bank];
    if (!extractor) {
      throw new Error(`No extractor registered for bank: ${bank}`);
    }
    return extractor;
  }
}
