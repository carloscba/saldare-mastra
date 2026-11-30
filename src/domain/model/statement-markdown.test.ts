import { describe, it, expect } from 'vitest';
import {
  countMovementRows,
  splitStatementMarkdown,
} from './statement-markdown.js';

const ACCOUNT = 'CUENTA DÉBITO CC $084-334404/4';
const MOVEMENT_THEAD =
  '<thead><tr><th>FECHA</th><th>ORIGEN</th><th>CONCEPTO</th><th>DÉBITO</th><th>CRÉDITO</th><th>SALDO</th></tr></thead>';

function buildMarkdown(movementCount: number): string {
  const preamble = `1/1 00169324\n\n${ACCOUNT}\n\n`;
  const consolidated =
    '<table><thead><tr><th>MANTENIMIENTO $ 59.000,00</th><th>MOVIMIENTOS $ 0,00</th><th>BONIFICACIONES $ 0,00</th><th>CUENTA DÉBITO CC $084-334404/4</th></tr></thead><tbody><tr><td>CC $ 084-334404/4</td><td>CBU 01700848</td><td>Sucursal: 0084</td><td>Saldo $ 5.581.508,63</td><td></td><td></td></tr></tbody></table>';
  const saldoAnterior =
    '<tr><td></td><td></td><td>SALDO ANTERIOR</td><td></td><td></td><td></td></tr>';
  const rows = Array.from(
    { length: movementCount },
    (_, i) =>
      `<tr><td>${String(i + 1).padStart(2, '0')}/12</td><td>D</td><td>CONCEPTO ${i}</td><td>-1,00</td><td></td><td>100,00</td></tr>`,
  ).join('');

  return `${preamble}${consolidated}<table>${MOVEMENT_THEAD}<tbody>${saldoAnterior}${rows}</tbody></table>`;
}

describe('countMovementRows', () => {
  it('cuenta solo los movimientos, ignorando consolidado y "SALDO ANTERIOR"', () => {
    expect(countMovementRows(buildMarkdown(3))).toBe(3);
    expect(countMovementRows(buildMarkdown(0))).toBe(0);
  });
});

describe('splitStatementMarkdown', () => {
  it('divide en chunks preservando cabecera y descartando filas no-movimiento', () => {
    const chunks = splitStatementMarkdown(buildMarkdown(5), 2);

    expect(chunks).toHaveLength(3);

    for (const chunk of chunks) {
      expect(chunk).toContain(ACCOUNT);
      expect(chunk).toContain('FECHA');
      expect(chunk).toContain('SALDO');
      expect(chunk.endsWith('</tbody></table>')).toBe(true);
      expect(chunk).not.toContain('SALDO ANTERIOR');
    }

    expect(countMovementRows(chunks[0])).toBe(2);
    expect(countMovementRows(chunks[1])).toBe(2);
    expect(countMovementRows(chunks[2])).toBe(1);
  });

  it('mantiene el orden de los movimientos entre chunks', () => {
    const chunks = splitStatementMarkdown(buildMarkdown(4), 2);

    expect(chunks[0]).toContain('<td>01/12</td>');
    expect(chunks[0]).toContain('<td>02/12</td>');
    expect(chunks[1]).toContain('<td>03/12</td>');
    expect(chunks[1]).toContain('<td>04/12</td>');
  });

  it('devuelve el documento tal cual cuando no hay tabla de movimientos', () => {
    const markdown = '# Extracto sin movimientos';
    expect(splitStatementMarkdown(markdown, 200)).toEqual([markdown]);
  });

  it('devuelve el documento tal cual cuando el tamaño de chunk es inválido', () => {
    const markdown = buildMarkdown(3);
    expect(splitStatementMarkdown(markdown, 0)).toEqual([markdown]);
  });
});
