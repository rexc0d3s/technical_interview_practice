# Reported problems

Staff sent these in this week. Each one is a wrong answer they got from Claude using this MCP server.

---

### T1: Healthcare placements are too high (Andrea Whitfield, prepares the board report)

> I asked Claude how many Healthcare Pathway participants started jobs in FY27 Q1. It said **11**. Our program
> report says **8**, and I checked it line by line against the placement forms. I can't take 11 to the board.

Role: `board` · Tool used: `program_counts` · `{"program":"healthcare-pathway","period":"FY27-Q1"}`

---

### T2: Workforce Board invoice count is way off (Lorraine Batts, finance)

> For the Q1 Workforce Board invoice backup, Claude said we have **28** billable placements. I reviewed and
> signed the backup myself: it's **7**. If we bill 28 we'll get the invoice sent back, and that delays our cash
> by weeks.

Role: `finance` · Tool used: `billable_placements` · `{"period":"FY27-Q1"}`

---

### T3: Harbor Health owes us $0? (Darnell, executive director)

> I asked "what does Harbor Health owe us?" and Claude said **$0**. Lorraine says there's an open invoice and
> they owe **$3,000**.

Role: `finance` · Tool used: `employer_balance` · `{"employer":"Harbor Health"}`

---

### T4: Ridge Logistics is paid up (Jen, prepares the invoice backup)

> Claude says Ridge Logistics owes **$4,100**. I have their remittance emails: they've paid every invoice. They
> owe **$0**.

Role: `finance` · Tool used: `employer_balance` · `{"employer":"Ridge Logistics"}`
