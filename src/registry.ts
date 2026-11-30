// Every tool the server knows about, and one function that runs a tool for a role.
// The MCP server, the CLI (scripts/call.ts) and the evals (tests/eval.ts) all go through callTool,
// so what you test is what Claude gets.
import { z } from 'zod';
import { canUse, type Role } from './access.ts';
import { billablePlacements } from './tools/billablePlacements.ts';
import { employerBalance } from './tools/employerBalance.ts';
import { listDatasets } from './tools/listDatasets.ts';
import { participantLookup } from './tools/participantLookup.ts';
import { placementsByEmployer } from './tools/placementsByEmployer.ts';
import { programCounts } from './tools/programCounts.ts';
import { recordPlacement } from './tools/recordPlacement.ts';
import { runSql } from './tools/runSql.ts';
import type { ToolDef } from './tools/types.ts';

export const TOOLS: ToolDef[] = [
  listDatasets,
  programCounts,
  billablePlacements,
  placementsByEmployer,
  employerBalance,
  participantLookup,
  recordPlacement,
  runSql,
];

export function toolsFor(role: Role): ToolDef[] {
  return TOOLS.filter((t) => canUse(role, t.name));
}

export function callTool(role: Role, name: string, args: Record<string, unknown> = {}) {
  const tool = toolsFor(role).find((t) => t.name === name);
  if (!tool) throw new Error(`The ${role} role can't use ${name} (or it doesn't exist)`);
  const parsed = z.object(tool.input).parse(args);
  return { tool: tool.name, role, result: tool.run(parsed) };
}
