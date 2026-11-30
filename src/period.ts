// Keystone's fiscal year runs July 1 to June 30. FY27 = 2026-07-01 .. 2027-06-30.
// Accepted periods: "FY27", "FY27-Q1" .. "FY27-Q4", "all". The default is the current quarter.

export const DEFAULT_PERIOD = 'FY27-Q1';

export interface Range {
  label: string;
  /** First day of the period (YYYY-MM-DD). */
  start: string;
  /** Last day of the period (YYYY-MM-DD). */
  end: string;
}

export function parsePeriod(period?: string): Range {
  const label = (period ?? DEFAULT_PERIOD).trim().toUpperCase();
  if (label === 'ALL') return { label, start: '0000-01-01', end: '9999-12-31' };

  const m = /^FY(\d{2})(?:-Q([1-4]))?$/.exec(label);
  if (!m) throw new Error(`Unknown period "${period}". Use FY26, FY27, FY27-Q1 ... FY27-Q4, or "all".`);

  const fy = 2000 + Number(m[1]);
  const quarters: [string, string][] = [
    [`${fy - 1}-07-01`, `${fy - 1}-09-30`],
    [`${fy - 1}-10-01`, `${fy - 1}-12-31`],
    [`${fy}-01-01`, `${fy}-03-31`],
    [`${fy}-04-01`, `${fy}-06-30`],
  ];
  const [start, end] = m[2] ? quarters[Number(m[2]) - 1] : [`${fy - 1}-07-01`, `${fy}-06-30`];
  return { label, start, end };
}
