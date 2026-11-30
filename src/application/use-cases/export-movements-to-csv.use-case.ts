import type { Movement } from '../../domain/model/movement.js';
import { csvFileNameFromPdf, movementsToCsv } from '../../domain/model/csv.js';
import type { CsvExportPort } from '../ports/csv-export.port.js';

export interface ExportMovementsToCsvInput {
  movements: Movement[];
  pdfFileName: string;
}

export class ExportMovementsToCsvUseCase {
  constructor(
    private readonly exporter: CsvExportPort,
    private readonly outputDir: string,
  ) {}

  async execute(input: ExportMovementsToCsvInput): Promise<string> {
    const csv = movementsToCsv(input.movements);
    const fileName = csvFileNameFromPdf(input.pdfFileName);
    return this.exporter.write(this.outputDir, fileName, csv);
  }
}
