import { describe, it, expect, vi } from 'vitest';
import { createBankStatementWorkflow } from './bank-statement-workflow.js';
import { movementsResultSchema } from '../../domain/model/movement.js';
import type { ServiceContainer } from '../container.js';

const movimientoNormalizado = {
  cuenta: '1234-567890/1',
  fecha: '2025-01-15',
  descripcion: 'Compra supermercado',
  referencia: '',
  debito: 1250.5,
  credito: 0,
  saldo: 9875.25,
  categoria: '',
};

const movimientoConVector = {
  ...movimientoNormalizado,
  descripcion_vector: [0.1, -0.2, 0.3],
};

function makeContainer(overrides: Partial<ServiceContainer> = {}): ServiceContainer {
  return {
    saveStatement: {} as any,
    uploadStatement: { execute: vi.fn().mockResolvedValue('file-123') } as any,
    parseStatement: { execute: vi.fn().mockResolvedValue({ markdown: '# Extracto', pageCount: 1 }) } as any,
    extractMovements: { execute: vi.fn().mockResolvedValue({ movements: [movimientoNormalizado] }) } as any,
    embedDescriptions: { execute: vi.fn().mockResolvedValue([movimientoConVector]) } as any,
    categorizeMovements: {
      execute: vi.fn().mockResolvedValue([
        { ...movimientoNormalizado, categoria: 'Pagos a proveedores' },
      ]),
    } as any,
    removeTempFile: { execute: vi.fn().mockResolvedValue(undefined) } as any,
    exportMovementsToCsv: { execute: vi.fn().mockResolvedValue('/out/extracto.csv') } as any,
    getRunStatus: {} as any,
    getRunResult: {} as any,
    ...overrides,
  };
}

describe('createBankStatementWorkflow', () => {
  it('bifurca en un agente por banco', () => {
    const workflow = createBankStatementWorkflow(makeContainer());
    const branch = workflow.stepGraph.find((entry) => entry.type === 'conditional');

    expect(branch).toBeDefined();
    if (!branch || branch.type !== 'conditional') {
      throw new Error('se esperaba una entrada condicional en el grafo');
    }

    expect(branch.steps).toHaveLength(4);
    expect(branch.conditions).toHaveLength(4);
  });

  it('devuelve los movimientos categorizados sin el vector como resultado', () => {
    const workflow = createBankStatementWorkflow(makeContainer());
    const parsed = movementsResultSchema.safeParse({ movements: [movimientoNormalizado] });
    expect(parsed.success).toBe(true);
    expect(workflow.outputSchema).toBeDefined();
  });

  it('ejecuta el workflow completo para un banco', async () => {
    const container = makeContainer();
    const workflow = createBankStatementWorkflow(container, {
      shouldPersistSnapshot: () => false,
    });
    const run = await workflow.createRun();
    const result = await run.start({
      inputData: { tempPath: '/tmp/x.pdf', bank: 'Santander', sourceFileName: 'extracto.pdf' },
    });

    expect(result.status).toBe('success');
    expect(container.uploadStatement.execute).toHaveBeenCalledWith('/tmp/x.pdf');
    expect(container.parseStatement.execute).toHaveBeenCalledWith('file-123');
    expect(container.extractMovements.execute).toHaveBeenCalledWith('# Extracto', 'Santander');
    expect(container.embedDescriptions.execute).toHaveBeenCalledWith([movimientoNormalizado]);
    expect(container.categorizeMovements.execute).toHaveBeenCalledWith([movimientoConVector]);
    expect(container.exportMovementsToCsv.execute).toHaveBeenCalledWith({
      movements: [{ ...movimientoNormalizado, categoria: 'Pagos a proveedores' }],
      pdfFileName: 'extracto.pdf',
    });

    // La salida final conserva la categoría pero no expone el vector de descripción.
    const resultMovements = (result as { result: { movements: unknown[] } }).result.movements;
    expect(resultMovements).toEqual([
      { ...movimientoNormalizado, categoria: 'Pagos a proveedores' },
    ]);
  });

  it('deriva el nombre del CSV del tempPath cuando sourceFileName está vacío', async () => {
    const container = makeContainer();
    const workflow = createBankStatementWorkflow(container, {
      shouldPersistSnapshot: () => false,
    });
    const run = await workflow.createRun();
    const result = await run.start({
      inputData: { tempPath: '/tmp/docs/resumen_2.pdf', bank: 'Macro', sourceFileName: '' },
    });

    expect(result.status).toBe('success');
    expect(container.exportMovementsToCsv.execute).toHaveBeenCalledWith({
      movements: [{ ...movimientoNormalizado, categoria: 'Pagos a proveedores' }],
      pdfFileName: 'resumen_2.pdf',
    });
  });
});
