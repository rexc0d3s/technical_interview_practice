// Builds data/keystone.db from the CSV files in data/. Run again any time you change a CSV:
//   npm run seed
// The CSVs are the source of truth; the .db file is rebuilt from scratch each time (and is git-ignored).
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { DB_PATH } from '../src/db.ts';

const DATA = path.dirname(DB_PATH);

const SCHEMA = `
create table employers    (employer_id text primary key, name text not null, industry text, contact_email text);
create table participants (participant_id text primary key, first_name text, last_name text, dob text, phone text, zip text);
create table enrollments  (enrollment_id text primary key, participant_id text not null, program text not null, funder text, start_date text, status text);
create table placements   (placement_id text primary key, participant_id text not null, employer_id text not null, program text not null, funder text, start_date text, hourly_wage real);
create table trainings    (training_id text primary key, employer_id text not null, title text, delivered_on text, fee real);
create table invoices     (invoice_id text primary key, employer_id text not null, training_id text, issued_on text, amount real);
create table payments     (payment_id text primary key, invoice_id text not null, received_on text, amount real);
`;

const TABLES = ['employers', 'participants', 'enrollments', 'placements', 'trainings', 'invoices', 'payments'];

fs.rmSync(DB_PATH, { force: true });
const db = new DatabaseSync(DB_PATH);
db.exec(SCHEMA);

for (const table of TABLES) {
  // Simple CSV: no quoted fields, no commas inside values.
  const [header, ...lines] = fs.readFileSync(path.join(DATA, `${table}.csv`), 'utf8').split(/\r?\n/).filter(Boolean);
  const cols = header.split(',');
  const insert = db.prepare(`insert into ${table} (${cols.join(', ')}) values (${cols.map(() => '?').join(', ')})`);
  db.exec('begin');
  for (const line of lines) insert.run(...line.split(',').map((v) => (v === '' ? null : v)));
  db.exec('commit');
  console.log(`${table.padEnd(13)} ${lines.length} rows`);
}
db.close();
console.log(`\nBuilt ${DB_PATH}`);
