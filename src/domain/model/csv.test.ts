import { describe, it, expect } from 'vitest';
import { csvFileNameFromPdf, movementsToCsv } from './csv.js';
import type { Movement } from './movement.js';

const movimiento: Movement = {
  cuenta: '1234-567890/1',
  fecha: '2025-01-15',
  descripcion: 'Compra supermercado',
  referencia: 'REF-001',
  debito: 1250.5,
  credito: 0,
  saldo: 9875.25,
  categoria: 'Pagos a proveedores',
};

const ENCABEZADO = 'cuenta,fecha,descripcion,referencia,debito,credito,saldo,categoria';

describe('movementsToCsv', () => {
  it('escribe el encabezado con las columnas normalizadas en orden', () => {
    const csv = movementsToCsv([]);
    expect(csv.split('\n')[0]).toBe(ENCABEZADO);
  });

  it('escribe una fila por movimiento', () => {
    const csv = movementsToCsv([movimiento, { ...movimiento, fecha: '2025-01-16' }]);
    const lines = csv.trimEnd().split('\n');
    expect(lines).toHaveLength(3);
  });

  it('produce solo el encabezado cuando no hay movimientos', () => {
    const csv = movementsToCsv([]);
    expect(csv.trimEnd()).toBe(ENCABEZADO);
  });

  it('escribe números sin comillas y textos simples sin comillas', () => {
    const csv = movementsToCsv([movimiento]);
    expect(csv).toContain('1234-567890/1,2025-01-15,Compra supermercado,REF-001,1250.5,0,9875.25,Pagos a proveedores');
  });

  it('escapa un valor que contiene coma', () => {
    const csv = movementsToCsv([{ ...movimiento, descripcion: 'Compra, super' }]);
    expect(csv).toContain('"Compra, super"');
  });

  it('escapa un valor que contiene comillas dobles', () => {
    const csv = movementsToCsv([{ ...movimiento, descripcion: 'Dijo "hola"' }]);
    expect(csv).toContain('"Dijo ""hola"""');
  });

  it('escapa un valor que contiene salto de línea', () => {
    const csv = movementsToCsv([{ ...movimiento, descripcion: 'línea1\nlínea2' }]);
    expect(csv).toContain('"línea1\nlínea2"');
  });
});

describe('csvFileNameFromPdf', () => {
  it('reemplaza la extensión .pdf por .csv', () => {
    expect(csvFileNameFromPdf('1-25 CUENTA 404-04.pdf')).toBe('1-25 CUENTA 404-04.csv');
  });

  it('conserva el nombre sin extensión .pdf', () => {
    expect(csvFileNameFromPdf('extracto')).toBe('extracto.csv');
  });

  it('ignora mayúsculas en la extensión', () => {
    expect(csvFileNameFromPdf('extracto.PDF')).toBe('extracto.csv');
  });

  it('sanea separadores de ruta', () => {
    expect(csvFileNameFromPdf('dir/subdir/extracto.pdf')).toBe('extracto.csv');
    expect(csvFileNameFromPdf('dir\\subdir\\extracto.pdf')).toBe('extracto.csv');
  });
});
