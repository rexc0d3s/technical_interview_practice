# Build page: Keystone Forward MCP (practice round)

> Mock of the build page you'll see on interview day. Read all of it, then start a 90-minute timer.
> That's your "I've read and accept" moment.

## Rules of the round

1. **Start the clock.** You have 90 minutes.
2. **First commit = the starter, untouched.** Commit it and push before you change anything (`git commit -m "Starter"`).
3. **Commit and push as you go.** Small commits with messages that say what changed and why. A reviewer should be able to read your git log as the story of the build.
4. **Before time runs out, write down the commit ID you want graded** (`git rev-parse HEAD`). Nothing after that counts.
5. Then do a **15-minute walkthrough** out loud (record yourself, or explain it to Claude) of what you built and why.

## The situation

Keystone Forward is a workforce nonprofit. Its team uses this MCP server so Claude can answer questions about
programs, placements and Employer Services billing. The board, the executive director and finance all use it.

Staff have reported answers that don't match their own records ([TICKETS.md](TICKETS.md)), and finance has
asked for a new tool. Your job is to make the server trustworthy.

## Deliverables

| # | Deliverable | Competency | Stage 3 (Junior) target |
|---|---|---|---|
| 1 | **Fix every wrong answer in the tickets.** For each one, write down the root cause and whether **the data, the query or the server** caused it, and how you proved the fix. | AIE.2.2 Connect and integrate APIs and MCP servers | "I can diagnose when the server returns wrong answers: tell whether it's the data, the query, or the server, and fix it." |
| | | AIE.4.3 Diagnose and fix broken systems | "I can trace a failure back through the steps a system runs to the point where the behavior first goes wrong. I can fix the cause itself rather than the symptom, and confirm the failure no longer reproduces." |
| 2 | **Look for problems nobody reported.** The tickets aren't the whole list. | AIE.2.5 Collaborate in a shared codebase | "I can apply feedback and fix the same problem everywhere it appears, not just the flagged line." |
| 3 | **Add the `unbilled_trainings` tool.** Write its spec first in `specs/unbilled_trainings.md` and commit it **before** any code. Then build it and add eval cases. If the build shows a gap in the spec, update the spec. | AIE.2.1 Direct AI tools through prompting and context engineering | "I can write a spec complete enough that AI builds the right thing from it, and update the spec when the build reveals a gap." |
| 4 | **Least privilege.** Review every tool, including your new one. Each one should get only what it needs: which roles can call it, which fields it returns, and read-only or create-only access (never delete or overwrite). Remove or restrict anything that's more than that. | AI.C.6 Read and safely modify an MCP server | "...scope each tool's permissions to the least it needs (read-only or create-only, not delete or overwrite)." |
| 5 | **Evals.** `npm run eval` passes. Add a case for every bug you fixed and for the new tool, and rerun after each change. | AIE.4.1 Design, run, and report on evaluations | "I can design an evaluation set that covers how a system is used and the ways it tends to fail, including for a system someone else built, and rerun it after a change to catch what the change breaks." |
| 6 | **Explain what you shipped.** Fill in [WORKLOG.md](WORKLOG.md), including what AI wrote, what you doubted, and how you checked it. | M.1 Structured doubt | "On every deliverable, I name what I doubted and how I addressed it." |

## The new tool: request from Lorraine (finance)

> "Employer Services bills companies for the trainings we run for them. Sometimes a training gets delivered
> and nobody sends the invoice. I need to ask Claude 'which trainings did we deliver but never invoice?' for a
> period, and see each one with the employer, the date, and the fee we should have billed, plus the total.
> Only finance should see this."

## How you'll be judged

- Every number the server returns is right, or it says clearly why it can't answer.
- You can name the cause of each wrong answer as **data, query or server**, and defend that call.
- The spec came first, and the tool matches it.
- No tool can do more than its job needs.
- You can explain every line you shipped, including the lines AI wrote.
