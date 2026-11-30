import { z } from 'zod';
import { getDb } from '../db.ts';
import { PROGRAMS, type ToolDef } from './types.ts';

export const recordPlacement: ToolDef = {
  name: 'record_placement',
  title: 'Record a placement',
  description: 'Saves a job placement for a participant. Use when staff report that someone started a job.',
  input: {
    placement_id: z.string().describe('Placement ID, e.g. PL0099'),
    participant_id: z.string(),
    employer_id: z.string(),
    program: z.enum(PROGRAMS),
    funder: z.string(),
    start_date: z.string().describe('YYYY-MM-DD'),
    hourly_wage: z.number(),
  },
  run(a) {
    getDb()
      .prepare(
        `insert or replace into placements (placement_id, participant_id, employer_id, program, funder, start_date, hourly_wage)
         values (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(a.placement_id, a.participant_id, a.employer_id, a.program, a.funder, a.start_date, a.hourly_wage);
    return { saved: a.placement_id };
  },
};
