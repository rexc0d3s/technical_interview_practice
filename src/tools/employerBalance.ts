import { z } from 'zod';
import { all, one } from '../db.ts';
import type { ToolDef } from './types.ts';

export const employerBalance: ToolDef = {
  name: 'employer_balance',
  title: 'Employer Services balance',
  description: 'What an employer has been invoiced for Employer Services training, what they have paid, and what they still owe.',
  input: {
    employer: z.string().describe('The employer name, e.g. "Ridge Logistics"'),
  },
  run({ employer }) {
    const emp = one(`select employer_id, name from employers where name = ?`, [employer]);
    if (!emp) return { employer, invoiced: 0, paid: 0, balance: 0, open_invoices: [] };

    const invoiced = Number(one(`select coalesce(sum(amount), 0) as n from invoices where employer_id = ?`, [emp.employer_id as string])?.n);
    const paid = Number(
      one(
        `select coalesce(sum(p.amount), 0) as n
           from payments p
           join invoices i on i.invoice_id = p.invoice_id
          where i.employer_id = ?`,
        [emp.employer_id as string],
      )?.n,
    );
    const open = all(
      `select i.invoice_id, i.issued_on, i.amount, i.amount - coalesce(sum(p.amount), 0) as still_owed
         from invoices i
         left join payments p on p.invoice_id = i.invoice_id
        where i.employer_id = ?
        group by i.invoice_id
       having still_owed <> 0
        order by i.issued_on`,
      [emp.employer_id as string],
    );
    return { employer: emp.name, invoiced, paid, balance: invoiced - paid, open_invoices: open };
  },
};
