import { describe, it, expect } from 'vitest';
import { createBankAgent, createOpenCodeGoModel, GENERIC_MOVEMENTS_PROMPT } from './bank-agents.js';

describe('createBankAgent', () => {
  it('crea un agente por banco con el prompt genérico', async () => {
    const agent = createBankAgent('Macro', 'test-key');
    expect(agent.id).toBe('macro-agent');
    expect(await agent.getInstructions()).toBe(GENERIC_MOVEMENTS_PROMPT);
  });

  it('usa el modelo opencode-go/deepseek-v4.1-flash con cabecera de sesión', () => {
    const model = createOpenCodeGoModel('test-key');
    expect(model.id).toBe('opencode-go/deepseek-v4.1-flash');
    expect(model.headers['x-opencode-session']).toMatch(/^ses-/);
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
