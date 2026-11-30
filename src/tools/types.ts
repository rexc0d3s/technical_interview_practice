import type { z } from 'zod';

export const PROGRAMS = ['healthcare-pathway', 'career-navigation', 'adult-education'] as const;
export type Program = (typeof PROGRAMS)[number];

export interface ToolDef {
  name: string;
  title: string;
  /** What the model reads to decide when to call this tool. */
  description: string;
  /** zod shape for the tool's arguments. */
  input: z.ZodRawShape;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  run(args: Record<string, any>): unknown;
}
