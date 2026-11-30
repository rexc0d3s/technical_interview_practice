// Evaluation set: real questions Keystone staff ask, with the answer Keystone's own records give.
// Run with `npm run eval`. Each case goes through callTool, the same path the MCP server uses.
//
// Add a case for every bug you fix (so the fix stays fixed) and for every tool you add.
// Rerun after every change: a fix in one place can break another.
import type { Role } from '../src/access.ts';
import { callTool } from '../src/registry.ts';

interface Case {
  id: string;
  question: string;
  role: Role;
  tool: string;
  args: Record<string, unknown>;
  /** Pulls the value to check out of the tool's result. */
  pick: (result: any) => unknown;
  expect: unknown;
  /** Where the expected answer comes from. */
  source: string;
}

const CASES: Case[] = [
  {
    id: 'hc-placements-q1',
    question: 'How many Healthcare Pathway participants started jobs in FY27 Q1?',
    role: 'board',
    tool: 'program_counts',
    args: { program: 'healthcare-pathway', period: 'FY27-Q1' },
    pick: (r) => r.placements,
    expect: 8,
    source: "Andrea's Q1 program report (ticket T1)",
  },
  {
    id: 'hc-enrollments-q1',
    question: 'How many people enrolled in Healthcare Pathway in FY27 Q1?',
    role: 'board',
    tool: 'program_counts',
    args: { program: 'healthcare-pathway', period: 'FY27-Q1' },
    pick: (r) => r.new_enrollments,
    expect: 6,
    source: 'Healthcare Pathway intake log',
  },
  {
    id: 'cn-enrollments-q1',
    question: 'How many people enrolled in Career Navigation in FY27 Q1?',
    role: 'board',
    tool: 'program_counts',
    args: { program: 'career-navigation', period: 'FY27-Q1' },
    pick: (r) => r.new_enrollments,
    expect: 12,
    source: 'Career Navigation intake log',
  },
  {
    id: 'wb-billable-q1',
    question: 'How many placements can we bill the Workforce Board for FY27 Q1?',
    role: 'finance',
    tool: 'billable_placements',
    args: { period: 'FY27-Q1' },
    pick: (r) => r.count,
    expect: 7,
    source: "Lorraine's reviewed Q1 invoice backup (ticket T2)",
  },
  {
    id: 'harbor-balance',
    question: 'What does Harbor Health owe us?',
    role: 'finance',
    tool: 'employer_balance',
    args: { employer: 'Harbor Health' },
    pick: (r) => r.balance,
    expect: 3000,
    source: 'Open invoice list from QuickBooks (ticket T3)',
  },
  {
    id: 'ridge-balance',
    question: 'What does Ridge Logistics owe us?',
    role: 'finance',
    tool: 'employer_balance',
    args: { employer: 'Ridge Logistics' },
    pick: (r) => r.balance,
    expect: 0,
    source: 'Ridge Logistics remittance emails (ticket T4)',
  },
];

let pass = 0;
for (const c of CASES) {
  let got: unknown;
  try {
    got = c.pick(callTool(c.role, c.tool, c.args).result);
  } catch (e) {
    got = `ERROR: ${e instanceof Error ? e.message : String(e)}`;
  }
  const ok = JSON.stringify(got) === JSON.stringify(c.expect);
  if (ok) pass++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${c.id.padEnd(20)} expected ${JSON.stringify(c.expect).padEnd(6)} got ${JSON.stringify(got)}`);
  if (!ok) console.log(`      ${c.question}  [source: ${c.source}]`);
}
console.log(`\n${pass}/${CASES.length} passed`);
process.exitCode = pass === CASES.length ? 0 : 1;
