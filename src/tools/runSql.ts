import { z } from 'zod';
import { getDb } from '../db.ts';
import type { ToolDef } from './types.ts';

// Escape hatch for questions the other tools don't cover.
export const runSql: ToolDef = {
  name: 'run_sql',
  title: 'Run SQL',
  description:
    'Runs a SQL statement against the Keystone database and returns the rows. Tables: participants, enrollments, ' +
    'placements, employers, trainings, invoices, payments. Use when no other tool answers the question.',
  input: {
    sql: z.string().describe('The SQL to run'),
  },
  run({ sql }) {
    const stmt = getDb().prepare(sql);
    return stmt.columns().length ? stmt.all() : stmt.run();
  },
};
