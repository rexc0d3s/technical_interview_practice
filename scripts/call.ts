// Call one tool directly, without an MCP client. Goes through the same access check as the server.
//
//   npm run call -- <role> <tool> '<json args>'
//   npm run call -- board program_counts '{"program":"healthcare-pathway","period":"FY27-Q1"}'
//   npm run call -- finance list
//
// On Windows PowerShell, wrap the JSON in single quotes and escape inner quotes: '{\"program\":\"healthcare-pathway\"}'
import { isRole } from '../src/access.ts';
import { callTool, toolsFor } from '../src/registry.ts';

const [roleName = '', name = 'list', json = '{}'] = process.argv.slice(2);
if (!isRole(roleName)) {
  console.error('Usage: npm run call -- <board|executive|finance|program-staff> <tool|list> [json args]');
  process.exit(1);
}

if (name === 'list') {
  for (const t of toolsFor(roleName)) console.log(`${t.name.padEnd(24)} ${t.description}`);
} else {
  console.log(JSON.stringify(callTool(roleName, name, JSON.parse(json)), null, 2));
}
