// Database access. The data lives in data/keystone.db, built from the CSVs by `npm run seed`.
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import path from 'node:path';

export const DB_PATH = path.join(import.meta.dirname, '..', 'data', 'keystone.db');

export type Row = Record<string, unknown>;

let db: DatabaseSync | undefined;

/** One shared connection that every tool uses. */
export function getDb(): DatabaseSync {
  if (!db) db = new DatabaseSync(DB_PATH);
  return db;
}

export function all(sql: string, params: SQLInputValue[] = []): Row[] {
  return getDb().prepare(sql).all(...params) as Row[];
}

export function one(sql: string, params: SQLInputValue[] = []): Row | undefined {
  return getDb().prepare(sql).get(...params) as Row | undefined;
}
