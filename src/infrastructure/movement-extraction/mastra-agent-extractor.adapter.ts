import type { Agent } from '@mastra/core/agent';
import type { Bank } from '../../domain/model/bank.js';
import type { MovementsResult } from '../../domain/model/movement.js';
import { movementsResultSchema } from '../../domain/model/movement.js';
import { splitStatementMarkdown } from '../../domain/model/statement-markdown.js';
import type { MovementExtractorPort } from '../../application/ports/movement-extractor.port.js';

const DEFAULT_MAX_ATTEMPTS = 3;

// Número de movimientos por request. Los extractos exitosos procesaron hasta
// ~500 movimientos en un único request con el default de 8K tokens; se usa 200
// (2,5× por debajo) para que cada llamada quede holgadamente dentro del límite
// de tokens y del timeout de red, dividiendo extractos grandes en varios requests.
export const MAX_MOVEMENTS_PER_CHUNK = 200;

// Límite de tokens de salida por request. deepseek-v4.1-flash en opencode-go
// corre en modo "thinking": una fracción grande del presupuesto se va en
// razonamiento (reasoning_tokens) antes de emitir el JSON. Con ~200 movimientos
// por chunk, 64K (default de thinking) deja margen para razonamiento + respuesta
// sin llegar a generar una salida gigante (lo que causaba el timeout de red).
export const MAX_OUTPUT_TOKENS = 65536;

export class MastraAgentMovementExtractorAdapter implements MovementExtractorPort {
  constructor(
    private readonly agent: Agent,
    private readonly maxAttempts: number = DEFAULT_MAX_ATTEMPTS,
  ) {}

  async extract(markdown: string, _bank: Bank): Promise<MovementsResult> {
    const chunks = splitStatementMarkdown(markdown, MAX_MOVEMENTS_PER_CHUNK);

    const movements: MovementsResult['movements'] = [];
    for (const chunk of chunks) {
      const result = await this.extractFromChunk(chunk);
      movements.push(...result.movements);
    }

    return { movements };
  }

  private async extractFromChunk(markdown: string): Promise<MovementsResult> {
    let lastResult: MovementsResult = { movements: [] };

    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      const response = await this.agent.generate(markdown, {
        structuredOutput: {
          schema: movementsResultSchema,
        },
        modelSettings: {
          maxOutputTokens: MAX_OUTPUT_TOKENS,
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
