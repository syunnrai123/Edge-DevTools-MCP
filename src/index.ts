#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError
} from '@modelcontextprotocol/sdk/types.js';
import { EdgeMCPTools } from './mcp-tools.js';
import { EdgeConnectionConfig } from './types.js';

async function main() {
  const server = new Server(
    {
      name: 'edge-devtools-mcp',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  const edgeTools = new EdgeMCPTools(server, {
    port: parseInt(process.env.EDGE_DEBUG_PORT || '9222'),
    host: process.env.EDGE_DEBUG_HOST || 'localhost',
    headless: process.env.EDGE_HEADLESS === 'true',
    browserPath: process.env.EDGE_BROWSER_PATH
  });

  server.onerror = (error) => console.error('[MCP Error]', error);
  process.on('SIGINT', async () => {
    await edgeTools['edgeConnection']?.disconnect();
    edgeTools['devTools']?.disconnect();
    process.exit(0);
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('Edge DevTools MCP服务器已启动');
}

main().catch((error) => {
  console.error('服务器启动失败:', error);
  process.exit(1);
});