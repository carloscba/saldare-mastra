import type { SaveStatementUseCase } from '../application/use-cases/save-statement.use-case.js';
import type { UploadStatementUseCase } from '../application/use-cases/upload-statement.use-case.js';
import type { ParseStatementUseCase } from '../application/use-cases/parse-statement.use-case.js';
import type { ExtractMovementsUseCase } from '../application/use-cases/extract-movements.use-case.js';
import type { EmbedDescriptionsUseCase } from '../application/use-cases/embed-descriptions.use-case.js';
import type { CategorizeMovementsUseCase } from '../application/use-cases/categorize-movements.use-case.js';
import type { RemoveTempFileUseCase } from '../application/use-cases/remove-temp-file.use-case.js';
import type { ExportMovementsToCsvUseCase } from '../application/use-cases/export-movements-to-csv.use-case.js';
import type { GetRunStatusUseCase } from '../application/use-cases/get-run-status.use-case.js';
import type { GetRunResultUseCase } from '../application/use-cases/get-run-result.use-case.js';

export interface ServiceContainer {
  saveStatement: SaveStatementUseCase;
  uploadStatement: UploadStatementUseCase;
  parseStatement: ParseStatementUseCase;
  extractMovements: ExtractMovementsUseCase;
  embedDescriptions: EmbedDescriptionsUseCase;
  categorizeMovements: CategorizeMovementsUseCase;
  removeTempFile: RemoveTempFileUseCase;
  exportMovementsToCsv: ExportMovementsToCsvUseCase;
  getRunStatus: GetRunStatusUseCase;
  getRunResult: GetRunResultUseCase;
}
