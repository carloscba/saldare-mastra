import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import fs from 'node:fs';
import path from 'node:path';
import LlamaCloud, { toFile } from '@llamaindex/llama-cloud';

function getClient(): LlamaCloud {
  const apiKey = process.env.LLAMA_CLOUD_API_KEY;
  if (!apiKey) {
    throw new Error('Missing LLAMA_CLOUD_API_KEY environment variable');
  }
  return new LlamaCloud({ apiKey });
}

export const llamaCloudUploadTool = createTool({
  id: 'llama_cloud_upload',
  description: 'Sube un archivo PDF a LlamaCloud y devuelve su fileId.',
  inputSchema: z.object({
    filePath: z.string().describe('Ruta local absoluta del PDF.'),
  }),
  outputSchema: z.object({
    fileId: z.string().describe('ID del archivo generado por LlamaCloud.'),
  }),
  execute: async ({ filePath }) => {
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    const stream = fs.createReadStream(filePath);
    const file = await toFile(stream, path.basename(filePath), { type: 'application/pdf' });
    const fileObj = await getClient().files.create({
      file,
      purpose: 'parse',
    });

    return {
      fileId: fileObj.id,
    };
  },
});

export const llamaCloudParseJsonTool = createTool({
  id: 'llama_cloud_parse_json',
  description: 'Parsea un archivo ya subido a LlamaCloud y devuelve el resultado JSON nativo.',
  inputSchema: z.object({
    fileId: z.string().describe('ID del archivo devuelto por llama_cloud_upload.'),
    tier: z
      .enum(['fast', 'cost_effective', 'agentic', 'agentic_plus'])
      .optional()
      .describe('Tier de parseo.'),
    version: z.string().optional().describe('Versión del tier.'),
  }),
  outputSchema: z.object({
    json: z.unknown().describe('Resultado JSON nativo de LlamaParse.'),
  }),
  execute: async ({ fileId, tier, version }) => {
    const result = await getClient().parsing.parse(
      {
        file_id: fileId,
        tier: tier ?? 'cost_effective',
        version: version ?? 'latest',
        expand: ['items'],
      },
      {
        pollingInterval: 2000,
        timeout: 120000,
      },
    );

    return {
      json: result.items ?? result,
    };
  },
});
