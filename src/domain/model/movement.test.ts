import { describe, it, expect } from 'vitest';
import { movementsResultSchema, movementSchema } from './movement.js';

describe('movementSchema', () => {
  it('acepta un movimiento con claves y valores de texto', () => {
    expect(movementSchema.parse({ Fecha: '01/01/2025', Descripción: 'Prueba' })).toEqual({
      Fecha: '01/01/2025',
      Descripción: 'Prueba',
    });
  });

  it('rechaza valores no textuales', () => {
    expect(() => movementSchema.parse({ Fecha: 123 })).toThrow();
  });
});

describe('movementsResultSchema', () => {
  it('acepta una lista de movimientos', () => {
    const result = movementsResultSchema.parse({
      movements: [{ Fecha: '01/01/2025', Descripción: 'Prueba' }],
    });
    expect(result.movements).toHaveLength(1);
  });

  it('acepta una lista vacía', () => {
    const result = movementsResultSchema.parse({ movements: [] });
    expect(result.movements).toHaveLength(0);
  });
});
