import { Mastra } from '@mastra/core/mastra';
import { LibSQLStore } from '@mastra/libsql';
import { config } from '../config.js';
import { SUPPORTED_BANKS } from '../domain/model/bank.js';
import { LocalFileStorageAdapter } from '../infrastructure/file-storage/local-file-storage.adapter.js';
import { LocalCsvExporterAdapter } from '../infrastructure/file-storage/local-csv-exporter.adapter.js';
import { LlamaCloudStatementUploaderAdapter } from '../infrastructure/pdf/llama-cloud-uploader.adapter.js';
import { LlamaCloudPdfParserAdapter } from '../infrastructure/pdf/llama-cloud-parser.adapter.js';
import { MastraAgentMovementExtractorAdapter } from '../infrastructure/movement-extraction/mastra-agent-extractor.adapter.js';
import { MastraDescriptionEmbeddingAdapter } from '../infrastructure/embedding/mastra-description-embedding.adapter.js';
import { VectorCategoryClassifierAdapter } from '../infrastructure/categorization/vector-category-classifier.adapter.js';
import { BankAgentRegistry } from '../infrastructure/movement-extraction/bank-agent-registry.js';
import { MastraWorkflowRunQueryAdapter } from '../infrastructure/workflow/mastra-workflow-run-query.adapter.js';
import { SaveStatementUseCase } from '../application/use-cases/save-statement.use-case.js';
import { UploadStatementUseCase } from '../application/use-cases/upload-statement.use-case.js';
import { ParseStatementUseCase } from '../application/use-cases/parse-statement.use-case.js';
import { ExtractMovementsUseCase } from '../application/use-cases/extract-movements.use-case.js';
import { EmbedDescriptionsUseCase } from '../application/use-cases/embed-descriptions.use-case.js';
import { CategorizeMovementsUseCase } from '../application/use-cases/categorize-movements.use-case.js';
import { RemoveTempFileUseCase } from '../application/use-cases/remove-temp-file.use-case.js';
import { ExportMovementsToCsvUseCase } from '../application/use-cases/export-movements-to-csv.use-case.js';
import { GetRunStatusUseCase } from '../application/use-cases/get-run-status.use-case.js';
import { GetRunResultUseCase } from '../application/use-cases/get-run-result.use-case.js';
import { createBankAgent } from './agents/bank-agents.js';
import { createBankStatementWorkflow } from './workflows/bank-statement-workflow.js';
import {
  createUploadBankStatementRoute,
  createGetRunStatusRoute,
  createGetRunResultRoute,
} from './routes/bank-statements.js';
import type { ServiceContainer } from './container.js';

const fileStorage = new LocalFileStorageAdapter({ baseDir: config.tempDir });
const csvExporter = new LocalCsvExporterAdapter();
const statementUploader = new LlamaCloudStatementUploaderAdapter({
  apiKey: config.llamaCloudApiKey,
});
const pdfParser = new LlamaCloudPdfParserAdapter({ apiKey: config.llamaCloudApiKey });

const bankAgents = Object.fromEntries(
  SUPPORTED_BANKS.map((bank) => [bank, createBankAgent(bank, config.openCodeApiKey)]),
) as Record<(typeof SUPPORTED_BANKS)[number], ReturnType<typeof createBankAgent>>;

const extractors = Object.fromEntries(
  SUPPORTED_BANKS.map((bank) => [
    bank,
    new MastraAgentMovementExtractorAdapter(bankAgents[bank]),
  ]),
) as Record<(typeof SUPPORTED_BANKS)[number], MastraAgentMovementExtractorAdapter>;

const movementExtractorRegistry = new BankAgentRegistry(extractors);

const descriptionEmbedding = new MastraDescriptionEmbeddingAdapter({
  apiKey: config.openCodeApiKey,
  providerId: config.embeddingProviderId,
  modelId: config.embeddingModelId,
  url: config.embeddingUrl,
});

const movementCategorization = new VectorCategoryClassifierAdapter({
  categoriasPath: config.categoriasPath,
  minSimilarity: config.categorizationMinSimilarity,
});

const workflowRunQuery = new MastraWorkflowRunQueryAdapter();

const container: ServiceContainer = {
  saveStatement: new SaveStatementUseCase(fileStorage, config.maxPdfSizeBytes),
  uploadStatement: new UploadStatementUseCase(statementUploader),
  parseStatement: new ParseStatementUseCase(pdfParser),
  extractMovements: new ExtractMovementsUseCase(movementExtractorRegistry),
  embedDescriptions: new EmbedDescriptionsUseCase(descriptionEmbedding),
  categorizeMovements: new CategorizeMovementsUseCase(movementCategorization),
  removeTempFile: new RemoveTempFileUseCase(fileStorage),
  exportMovementsToCsv: new ExportMovementsToCsvUseCase(csvExporter, config.csvOutputDir),
  getRunStatus: new GetRunStatusUseCase(workflowRunQuery),
  getRunResult: new GetRunResultUseCase(workflowRunQuery),
};

const bankStatementWorkflow = createBankStatementWorkflow(container);

export const mastra = new Mastra({
  server: {
    bodySizeLimit: config.maxBodySizeBytes,
    apiRoutes: [
      createUploadBankStatementRoute(container),
      createGetRunStatusRoute(container),
      createGetRunResultRoute(container),
    ],
  },
  workflows: { 'bank-statement-parsing': bankStatementWorkflow },
  agents: Object.fromEntries(
    SUPPORTED_BANKS.map((bank) => [`${bank.toLowerCase()}-agent`, bankAgents[bank]]),
  ),
  storage: new LibSQLStore({
    id: 'mastra-storage',
    url: process.env.MASTRA_STORAGE_URL || 'file:./mastra.db',
  }),
});

workflowRunQuery.setWorkflow(mastra.getWorkflow('bank-statement-parsing'));
