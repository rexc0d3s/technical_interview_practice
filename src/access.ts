// Who may call which tool. The server only registers the tools the caller's role may use.

export type Role = 'board' | 'executive' | 'finance' | 'program-staff';
export const ROLES: Role[] = ['board', 'executive', 'finance', 'program-staff'];

const EVERYONE: Role[] = [...ROLES];

const ACCESS: Record<string, Role[]> = {
  list_datasets: EVERYONE,
  program_counts: EVERYONE,
  billable_placements: ['finance'],
  placements_by_employer: ['board', 'executive', 'program-staff'],
  employer_balance: ['finance', 'executive'],
  record_placement: ['program-staff', 'board'],
  run_sql: EVERYONE,
};

export function canUse(role: Role, tool: string): boolean {
  const allowed = ACCESS[tool];
  // Tools that aren't listed yet are open so new tools work while they're being built.
  if (!allowed) return true;
  return allowed.includes(role);
}

export function isRole(value: string): value is Role {
  return (ROLES as string[]).includes(value);
}
