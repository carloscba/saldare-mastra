import { describe, it, expect, vi } from 'vitest';
import {
  createUploadBankStatementRoute,
  createGetRunResultRoute,
} from './bank-statements.js';
import type { ServiceContainer } from '../container.js';

function makeCtx(formData: FormData, params: Record<string, string> = {}) {
  return {
    req: {
      formData: async () => formData,
      param: (key: string) => params[key],
    },
    json: (data: unknown, status = 200) => ({ data, status }),
  };
}

function pdfFile(): File {
  return new File(['fake-pdf'], 'extracto.pdf', { type: 'application/pdf' });
}

function makeContainer(overrides: Partial<ServiceContainer> = {}): ServiceContainer {
  return {
    saveStatement: { execute: vi.fn() } as any,
    uploadStatement: { execute: vi.fn() } as any,
    parseStatement: { execute: vi.fn() } as any,
    extractMovements: { execute: vi.fn() } as any,
    embedDescriptions: { execute: vi.fn() } as any,
    categorizeMovements: { execute: vi.fn() } as any,
    removeTempFile: { execute: vi.fn() } as any,
    exportMovementsToCsv: { execute: vi.fn() } as any,
    getRunStatus: { execute: vi.fn() } as any,
    getRunResult: { execute: vi.fn() } as any,
    ...overrides,
  };
}

describe('createUploadBankStatementRoute', () => {
  it('rechaza un banco faltante', async () => {
    const fd = new FormData();
    fd.append('file', pdfFile());

    const route = createUploadBankStatementRoute(makeContainer());
    const handler = await (route as any).createHandler({ mastra: {} });
    const res = await handler(makeCtx(fd));

    expect(res.status).toBe(400);
    expect(res.data.error).toContain('bank');
  });

  it('rechaza un banco no soportado', async () => {
    const fd = new FormData();
    fd.append('file', pdfFile());
    fd.append('bank', 'NoExiste');

    const route = createUploadBankStatementRoute(makeContainer());
    const handler = await (route as any).createHandler({ mastra: {} });
    const res = await handler(makeCtx(fd));

    expect(res.status).toBe(400);
    expect(res.data.error).toContain('bank');
  });

  it('acepta un banco soportado y arranca el workflow', async () => {
    const fd = new FormData();
    fd.append('file', pdfFile());
    fd.append('bank', 'Macro');

    const startAsync = vi.fn().mockResolvedValue({ runId: 'test-run-id' });
    const mockMastra = {
      getWorkflow: vi.fn().mockReturnValue({
        createRun: vi.fn().mockResolvedValue({ startAsync }),
      }),
    };

    const container = makeContainer({
      saveStatement: { execute: vi.fn().mockResolvedValue('/tmp/x.pdf') } as any,
    });

    const route = createUploadBankStatementRoute(container);
    const handler = await (route as any).createHandler({ mastra: mockMastra });
    const res = await handler(makeCtx(fd));

    expect(res.status).toBe(202);
    expect(res.data).toEqual({ runId: 'test-run-id' });
    expect(startAsync).toHaveBeenCalledWith({
      inputData: { tempPath: '/tmp/x.pdf', bank: 'Macro', sourceFileName: 'extracto.pdf' },
    });
  });
});

describe('createGetRunResultRoute', () => {
  it('devuelve los movimientos de una ejecución exitosa', async () => {
    const movements = [
      {
        cuenta: '1234-567890/1',
        fecha: '2025-01-15',
        descripcion: 'Compra supermercado',
        referencia: '',
        debito: 1250.5,
        credito: 0,
        saldo: 9875.25,
        categoria: '',
      },
    ];
    const container = makeContainer({
      getRunResult: { execute: vi.fn().mockResolvedValue({ movements }) } as any,
    });

    const route = createGetRunResultRoute(container);
    const handler = await (route as any).createHandler({ mastra: {} });
    const res = await handler(makeCtx(new FormData(), { runId: 'r1' }));

    expect(res.status).toBe(200);
    expect(res.data).toEqual({ runId: 'r1', movements });
  });
});
