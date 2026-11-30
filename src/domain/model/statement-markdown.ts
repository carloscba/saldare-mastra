// Utilidades puras para dividir el markdown de un extracto bancario en
// fragmentos autocontenidos, de modo que la extracción con el agente pueda
// hacerse en varios requests en lugar de uno solo con salida gigante.
//
// El markdown proviene de LlamaCloud y contiene tablas HTML. No todas las
// tablas son de movimientos: hay tablas de resumen ("CONSOLIDADO"),
// transferencias, servicios y cheques con formatos distintos. La tabla de
// movimientos es la única cuya cabecera combina una columna de fecha (FECHA)
// y una columna de saldo (SALDO); esa señal es común a los cuatro bancos.

const TABLE_RE = /<table>[\s\S]*?<\/table>/g;
const THEAD_RE = /<thead>[\s\S]*?<\/thead>/i;
const MOVEMENT_ROW_RE = /<tr>(<td[^>]*>[\s\S]*?<\/td>){6}<\/tr>/g;
// Primera celda con fecha (DD/MM o DD/MM/YYYY): descarta filas de etiqueta
// como "SALDO ANTERIOR", cuya primera celda va vacía.
const DATE_FIRST_CELL_RE = /^<tr><td[^>]*>\s*\d{1,2}\/\d{1,2}(\/\d{2,4})?\s*<\/td>/i;

function isMovementTableThead(thead: string): boolean {
  return /FECHA/i.test(thead) && /SALDO/i.test(thead);
}

function findMovementRows(markdown: string): { rows: string[]; thead: string; header: string } {
  const rows: string[] = [];
  let thead = '';
  let header = '';

  const tables = markdown.match(TABLE_RE) ?? [];
  for (const table of tables) {
    const tableThead = table.match(THEAD_RE)?.[0] ?? '';
    if (!isMovementTableThead(tableThead)) {
      continue;
    }

    if (thead === '') {
      thead = tableThead;
      header = markdown.slice(0, markdown.indexOf(table));
    }

    MOVEMENT_ROW_RE.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = MOVEMENT_ROW_RE.exec(table)) !== null) {
      if (DATE_FIRST_CELL_RE.test(match[0])) {
        rows.push(match[0]);
      }
    }
  }

  return { rows, thead, header };
}

/**
 * Devuelve la cantidad de filas de movimiento detectadas en el markdown.
 */
export function countMovementRows(markdown: string): number {
  return findMovementRows(markdown).rows.length;
}

/**
 * Divide el markdown de un extracto en fragmentos autocontenidos de hasta
 * `maxMovementsPerChunk` movimientos. Cada fragmento conserva la cabecera
 * original (número de cuenta) y el encabezado de columnas de la tabla de
 * movimientos, seguido de un subconjunto ordenado de movimientos.
 *
 * - Si no se detecta una tabla de movimientos, devuelve el documento tal cual.
 * - Si `maxMovementsPerChunk` es menor que 1, devuelve el documento tal cual.
 */
export function splitStatementMarkdown(
  markdown: string,
  maxMovementsPerChunk: number,
): string[] {
  if (maxMovementsPerChunk < 1) {
    return [markdown];
  }

  const { rows, thead, header } = findMovementRows(markdown);
  if (rows.length === 0 || thead === '') {
    return [markdown];
  }

  const chunks: string[] = [];
  for (let i = 0; i < rows.length; i += maxMovementsPerChunk) {
    const chunkRows = rows.slice(i, i + maxMovementsPerChunk).join('');
    chunks.push(`${header}<table>${thead}<tbody>${chunkRows}</tbody></table>`);
  }

  return chunks;
}
