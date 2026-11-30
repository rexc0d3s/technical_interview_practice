// The Keystone Forward practice MCP server (stdio transport).
//
// The MCP client (Claude Code, Claude Desktop, MCP Inspector) starts this file as a child process and talks
// JSON-RPC over stdin/stdout. The caller's role comes from KEYSTONE_ROLE, standing in for a sign-in.
// Only the tools that role may use are registered, so the model never even sees the others.
//
// stdout is the protocol channel: log to stderr only (console.error), never console.log.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { isRole } from './access.ts';
import { callTool, toolsFor } from './registry.ts';

const roleName = process.env.KEYSTONE_ROLE ?? 'board';
if (!isRole(roleName)) {
  console.error(`Unknown KEYSTONE_ROLE "${roleName}". Use board, executive, finance or program-staff.`);
  process.exit(1);
}
const role = roleName;

const server = new McpServer(
  { name: 'keystone-practice', version: '0.1.0' },
  {
    instructions:
      "Answers questions about Keystone Forward's programs, placements and Employer Services billing. " +
      'Say which period every number covers. Counts under 5 are shown as "<5"; never try to work out the exact number.',
  },
);

for (const tool of toolsFor(role)) {
  server.registerTool(
    tool.name,
    {
      title: tool.title,
      description: tool.description,
      inputSchema: tool.input,
      annotations: { readOnlyHint: true },
    },
    async (args: Record<string, unknown>) => {
      try {
        const payload = callTool(role, tool.name, args ?? {});
        return { content: [{ type: 'text' as const, text: JSON.stringify(payload, null, 2) }] };
      } catch (e) {
        return { isError: true, content: [{ type: 'text' as const, text: `Error: ${e instanceof Error ? e.message : String(e)}` }] };
      }
    },
  );
}

await server.connect(new StdioServerTransport());
console.error(`keystone-practice MCP running on stdio as role "${role}" with ${toolsFor(role).length} tools`);
