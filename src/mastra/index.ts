import { Mastra } from '@mastra/core/mastra';
import { LibSQLStore } from '@mastra/libsql';
import { bankStatementWorkflow } from './workflows/bank-statement-workflow.js';
import { llamaCloudUploadTool, llamaCloudParseJsonTool } from './tools/llama-cloud-tools.js';
import {
  uploadBankStatementRoute,
  getRunStatusRoute,
  getRunResultRoute,
} from './routes/bank-statements.js';

export const mastra = new Mastra({
  server: {
    bodySizeLimit: 6 * 1024 * 1024,
    apiRoutes: [uploadBankStatementRoute, getRunStatusRoute, getRunResultRoute],
  },
  workflows: { 'bank-statement-parsing': bankStatementWorkflow },
  tools: {
    llamaCloudUpload: llamaCloudUploadTool,
    llamaCloudParseJson: llamaCloudParseJsonTool,
  },
  storage: new LibSQLStore({
    id: 'mastra-storage',
    url: process.env.MASTRA_STORAGE_URL || 'file:./mastra.db',
  }),
});
