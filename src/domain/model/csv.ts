import path from 'node:path';
import type { Movement } from './movement.js';

const CSV_COLUMNS = [
  'cuenta',
  'fecha',
  'descripcion',
  'referencia',
  'debito',
  'credito',
  'saldo',
  'categoria',
] as const;

function escapeCsvField(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function movementToRow(movement: Movement): string {
  return CSV_COLUMNS.map((column) => {
    const value = movement[column];
    const text = typeof value === 'number' ? String(value) : value;
    return escapeCsvField(text);
  }).join(',');
}

export function movementsToCsv(movements: Movement[]): string {
  const header = CSV_COLUMNS.join(',');
  const rows = movements.map(movementToRow);
  return `${[header, ...rows].join('\n')}\n`;
}

export function csvFileNameFromPdf(pdfFileName: string): string {
  const normalized = pdfFileName.replace(/\\/g, '/');
  const base = path.posix.basename(normalized);
  const lower = base.toLowerCase();

  if (lower.endsWith('.pdf')) {
    return `${base.slice(0, -4)}.csv`;
  }
  return `${base}.csv`;
}
