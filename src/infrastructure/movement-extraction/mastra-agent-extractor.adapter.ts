import type { Agent } from '@mastra/core/agent';
import type { Bank } from '../../domain/model/bank.js';
import type { MovementsResult } from '../../domain/model/movement.js';
import { movementsResultSchema } from '../../domain/model/movement.js';
import type { MovementExtractorPort } from '../../application/ports/movement-extractor.port.js';

export class MastraAgentMovementExtractorAdapter implements MovementExtractorPort {
  constructor(private readonly agent: Agent) {}

  async extract(markdown: string, _bank: Bank): Promise<MovementsResult> {
    const response = await this.agent.generate(markdown, {
      structuredOutput: {
        schema: movementsResultSchema,
      },
    });

    return movementsResultSchema.parse(response.object);
  }
}
