import fs from 'node:fs';
import path from 'node:path';
import type { CsvExportPort } from '../../application/ports/csv-export.port.js';

export class LocalCsvExporterAdapter implements CsvExportPort {
  async write(directory: string, fileName: string, contents: string): Promise<string> {
    fs.mkdirSync(directory, { recursive: true });
    const fullPath = path.join(directory, fileName);
    fs.writeFileSync(fullPath, contents, 'utf-8');
    return fullPath;
  }
}
