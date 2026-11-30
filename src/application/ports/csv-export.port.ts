export interface CsvExportPort {
  write(directory: string, fileName: string, contents: string): Promise<string>;
}
