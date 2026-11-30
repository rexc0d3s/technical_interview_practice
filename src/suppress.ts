// Keystone's privacy rule: any count of people under 5 is reported as "<5", so small groups
// can't be used to identify a participant. Zero is safe to show.
export const SMALL = 5;

export function suppress(n: number): number | '<5' {
  return n > 0 && n < SMALL ? '<5' : n;
}
