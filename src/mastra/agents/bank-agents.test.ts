import { describe, it, expect } from 'vitest';
import {
  createBankAgent,
  createOpenCodeGoModel,
  BANK_PROMPTS,
  NORMALIZATION_INSTRUCTIONS,
} from './bank-agents.js';
import type { Bank } from '../../domain/model/bank.js';

const BANKS: Bank[] = ['Macro', 'Galicia', 'Santander', 'Frances'];

describe('createBankAgent', () => {
  it('crea un agente por banco con el prompt específico de su banco', async () => {
    const agent = createBankAgent('Macro', 'test-key');
    expect(agent.id).toBe('macro-agent');
    expect(await agent.getInstructions()).toBe(BANK_PROMPTS.Macro);
  });

  it('usa el modelo opencode-go/deepseek-v4.1-flash con cabecera de sesión', () => {
    const model = createOpenCodeGoModel('test-key');
    expect(model.providerId).toBe('opencode-go');
    expect(model.modelId).toBe('deepseek-v4.1-flash');
    expect(model.headers['x-opencode-session']).toMatch(/^ses-/);
  });
});

describe('prompts por banco', () => {
  it('define prompts distintos para los cuatro bancos', () => {
    const prompts = BANKS.map((bank) => BANK_PROMPTS[bank]);
    expect(new Set(prompts).size).toBe(4);
  });

  it('cada prompt incluye la instrucción común de normalización', () => {
    for (const bank of BANKS) {
      expect(BANK_PROMPTS[bank]).toContain(NORMALIZATION_INSTRUCTIONS);
    }
  });

  it('cada agente expone el prompt esperado para su banco', async () => {
    for (const bank of BANKS) {
      const agent = createBankAgent(bank, 'test-key');
      expect(await agent.getInstructions()).toBe(BANK_PROMPTS[bank]);
    }
  });
});

describe('registro en Mastra', () => {
  it('expone los agentes vía mastra.getAgent', async () => {
    process.env.MASTRA_STORAGE_URL = ':memory:';
    const { mastra } = await import('../index.js');
    expect(mastra.getAgent('macro-agent').id).toBe('macro-agent');
    expect(mastra.getAgent('galicia-agent').id).toBe('galicia-agent');
    expect(mastra.getAgent('santander-agent').id).toBe('santander-agent');
    expect(mastra.getAgent('frances-agent').id).toBe('frances-agent');
  });
});
