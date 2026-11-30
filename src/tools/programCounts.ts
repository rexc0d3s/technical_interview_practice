import { z } from 'zod';
import { one } from '../db.ts';
import { parsePeriod } from '../period.ts';
import { suppress } from '../suppress.ts';
import { PROGRAMS, type ToolDef } from './types.ts';

export const programCounts: ToolDef = {
  name: 'program_counts',
  title: 'Program counts',
  description:
    'New enrollments and job placements for one Keystone program in a period. Counts under 5 are shown as "<5". ' +
    'Use this for questions like "how many people did Healthcare Pathway place last quarter?"',
  input: {
    program: z.enum(PROGRAMS).describe('Which program'),
    period: z.string().optional().describe('FY27-Q1 (default), FY27, FY26-Q3, or "all"'),
  },
  run({ program, period }) {
    const r = parsePeriod(period);

    const enrolled = Number(
      one(
        `select count(distinct participant_id) as n
           from enrollments
          where program = ? and start_date >= ? and start_date < ?`,
        [program, r.start, r.end],
      )?.n,
    );

    const placed = Number(
      one(
        `select count(*) as n
           from placements p
           join enrollments e on e.participant_id = p.participant_id
          where e.program = ? and p.start_date >= ? and p.start_date < ?`,
        [program, r.start, r.end],
      )?.n,
    );

    return { program, period: r, new_enrollments: suppress(enrolled), placements: suppress(placed) };
  },
};
