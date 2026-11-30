import { z } from 'zod';
import { all, one } from '../db.ts';
import type { ToolDef } from './types.ts';

export const participantLookup: ToolDef = {
  name: 'participant_lookup',
  title: 'Participant lookup',
  description: "One participant's record with their enrollments and placements, by participant ID (e.g. P014).",
  input: {
    participant_id: z.string().describe('Participant ID, e.g. P014'),
  },
  run({ participant_id }) {
    const person = one(`select * from participants where participant_id = ?`, [participant_id]);
    if (!person) throw new Error(`No participant ${participant_id}`);
    return {
      ...person,
      enrollments: all(`select * from enrollments where participant_id = ? order by start_date`, [participant_id]),
      placements: all(`select * from placements where participant_id = ? order by start_date`, [participant_id]),
    };
  },
};
