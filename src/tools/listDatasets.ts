import { all, one } from '../db.ts';
import type { ToolDef } from './types.ts';

export const listDatasets: ToolDef = {
  name: 'list_datasets',
  title: 'List datasets',
  description: 'Lists the Keystone Forward tables this server can answer from, with row counts and the most recent date in the data.',
  input: {},
  run() {
    const tables = all(`select name from sqlite_master where type = 'table' order by name`).map((r) => String(r.name));
    const datasets = tables.map((t) => ({ table: t, rows: Number(one(`select count(*) as n from "${t}"`)?.n ?? 0) }));
    const asOf = one(`select max(d) as d from (select max(start_date) as d from placements union all select max(received_on) from payments)`)?.d;
    return { as_of: asOf, datasets };
  },
};
