import type { Agent } from '@mastra/core/agent';
import type { Bank } from '../../domain/model/bank.js';
import type { MovementsResult } from '../../domain/model/movement.js';
import { movementsResultSchema } from '../../domain/model/movement.js';
import type { MovementExtractorPort } from '../../application/ports/movement-extractor.port.js';

const DEFAULT_MAX_ATTEMPTS = 3;

export class MastraAgentMovementExtractorAdapter implements MovementExtractorPort {
  constructor(
    private readonly agent: Agent,
    private readonly maxAttempts: number = DEFAULT_MAX_ATTEMPTS,
  ) {}

  async extract(markdown: string, _bank: Bank): Promise<MovementsResult> {
    let lastResult: MovementsResult = { movements: [] };

    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      const response = await this.agent.generate(markdown, {
        structuredOutput: {
          schema: movementsResultSchema,
        },
      });

      const result = movementsResultSchema.parse(response.object);
      lastResult = result;

      if (result.movements.length > 0) {
        return result;
      }
    }

    return lastResult;
  }
}
