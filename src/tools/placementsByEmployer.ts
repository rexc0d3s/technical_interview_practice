import { z } from 'zod';
import { all } from '../db.ts';
import { parsePeriod } from '../period.ts';
import { suppress } from '../suppress.ts';
import { PROGRAMS, type ToolDef } from './types.ts';

export const placementsByEmployer: ToolDef = {
  name: 'placements_by_employer',
  title: 'Placements by employer',
  description: 'How many participants from one program started jobs at each employer in a period, largest first.',
  input: {
    program: z.enum(PROGRAMS).describe('Which program'),
    period: z.string().optional().describe('FY27-Q1 (default), FY27, FY26-Q3, or "all"'),
  },
  run(args) {
    const r = parsePeriod(args.Period);
    const rows = all(
      `select e.name as employer, count(*) as placements
         from placements p
         join employers e on e.employer_id = p.employer_id
        where p.program = ? and p.start_date >= ? and p.start_date < ?
        group by e.name
        order by placements desc, employer`,
      [args.program, r.start, r.end],
    );
    const total = rows.reduce((sum, row) => sum + Number(row.placements), 0);
    return { program: args.program, period: r, total: suppress(total), by_employer: rows };
  },
};
