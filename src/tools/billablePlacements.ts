import { z } from 'zod';
import { all } from '../db.ts';
import { parsePeriod } from '../period.ts';
import type { ToolDef } from './types.ts';

// The Workforce Board reimburses Keystone per placement. A placement is billable when its funder is the
// Workforce Board. Older records use the label "Workforce Board (WIOA)" for the same funder.
export const billablePlacements: ToolDef = {
  name: 'billable_placements',
  title: 'Billable placements (Workforce Board invoice)',
  description:
    'The placements Keystone can bill to the Workforce Board for a period: the count and one line per placement. ' +
    'Finance uses this to build the monthly and quarterly invoice backup.',
  input: {
    period: z.string().optional().describe('FY27-Q1 (default), FY27, FY26-Q3, or "all"'),
  },
  run({ period }) {
    const r = parsePeriod(period);
    const rows = all(
      `select placement_id, participant_id, employer_id, program, start_date
         from placements
        where funder = 'Workforce Board' or funder = 'Workforce Board (WIOA)'
          and start_date >= ? and start_date < ?
        order by start_date, placement_id`,
      [r.start, r.end],
    );
    return { period: r, count: rows.length, placements: rows };
  },
};
