import { describe, it, expect } from 'vitest';
import {
  movementsResultSchema,
  movementsResultWithVectorsSchema,
  movementSchema,
  movementWithVectorSchema,
} from './movement.js';

const movimientoNormalizado = {
  cuenta: '1234-567890/1',
  fecha: '2025-01-15',
  descripcion: 'Compra supermercado',
  referencia: 'REF-001',
  debito: 1250.5,
  credito: 0,
  saldo: 9875.25,
  categoria: '',
};

describe('movementSchema', () => {
  it('acepta un movimiento con las columnas normalizadas', () => {
    expect(movementSchema.parse(movimientoNormalizado)).toEqual(movimientoNormalizado);
  });

  it('representa debito, credito y saldo como números', () => {
    const parsed = movementSchema.parse(movimientoNormalizado);
    expect(typeof parsed.debito).toBe('number');
    expect(typeof parsed.credito).toBe('number');
    expect(typeof parsed.saldo).toBe('number');
  });

  it('acepta fecha en formato YYYY-MM-DD', () => {
    expect(movementSchema.parse({ ...movimientoNormalizado, fecha: '2025-01-15' }).fecha).toBe(
      '2025-01-15',
    );
  });

  it('rechaza una fecha inválida', () => {
    expect(() => movementSchema.parse({ ...movimientoNormalizado, fecha: '15/01/2025' })).toThrow();
  });

  it('completa referencia vacía cuando falta', () => {
    const parsed = movementSchema.parse({ ...movimientoNormalizado, referencia: undefined });
    expect(parsed.referencia).toBe('');
  });

  it('completa categoria vacía', () => {
    const parsed = movementSchema.parse({ ...movimientoNormalizado, categoria: undefined });
    expect(parsed.categoria).toBe('');
  });

  it('descarta claves extra al parsear', () => {
    const parsed = movementSchema.parse({ ...movimientoNormalizado, Sucursal: 'Centro' });
    expect(parsed).not.toHaveProperty('Sucursal');
  });
});

describe('movementsResultSchema', () => {
  it('acepta una lista de movimientos normalizados', () => {
    const result = movementsResultSchema.parse({ movements: [movimientoNormalizado] });
    expect(result.movements).toHaveLength(1);
  });

  it('acepta una lista vacía', () => {
    const result = movementsResultSchema.parse({ movements: [] });
    expect(result.movements).toHaveLength(0);
  });
});

describe('movementWithVectorSchema', () => {
  it('acepta un movimiento con descripcion_vector numérico', () => {
    const parsed = movementWithVectorSchema.parse({
      ...movimientoNormalizado,
      descripcion_vector: [0.1, -0.2, 0.3],
    });
    expect(parsed.descripcion_vector).toEqual([0.1, -0.2, 0.3]);
  });

  it('rechaza un descripcion_vector no numérico', () => {
    expect(() =>
      movementWithVectorSchema.parse({ ...movimientoNormalizado, descripcion_vector: ['a', 'b'] }),
    ).toThrow();
  });

  it('rechaza un movimiento sin descripcion_vector', () => {
    expect(() => movementWithVectorSchema.parse(movimientoNormalizado)).toThrow();
  });
});

describe('movementsResultWithVectorsSchema', () => {
  it('acepta una lista de movimientos enriquecidos', () => {
    const result = movementsResultWithVectorsSchema.parse({
      movements: [{ ...movimientoNormalizado, descripcion_vector: [0.1, 0.2] }],
    });
    expect(result.movements).toHaveLength(1);
  });

  it('acepta una lista vacía', () => {
    const result = movementsResultWithVectorsSchema.parse({ movements: [] });
    expect(result.movements).toHaveLength(0);
  });
});
