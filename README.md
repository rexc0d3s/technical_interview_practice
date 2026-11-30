# Keystone Forward MCP: interview practice

A small MCP server over Keystone Forward data (participants, enrollments, placements, Employer Services
invoices). It is **deliberately broken**: it has wrong answers, privacy leaks and tools with too much power.
Practice finding and fixing them the way the interview's 90-minute solo build will ask.

The real Keystone data isn't here. `data/` holds made-up records shaped like Keystone's, so nothing sensitive
is in this repo.

## Interview day, and how this repo maps to it

| Interview block | Practice here |
|---|---|
| ~10 min live: explain an MCP server, then whiteboard its architecture | Read `src/` and explain it out loud using [docs/MCP_STUDY_GUIDE.md](docs/MCP_STUDY_GUIDE.md) §5, then draw §4 from memory |
| 90-min solo build | [BUILD_PAGE.md](BUILD_PAGE.md): set a timer, commit the starter first, push as you go |
| Submit a commit ID | Write it at the top of [WORKLOG.md](WORKLOG.md) before time's up |
| 15-min walkthrough | Talk through WORKLOG.md: each fix, data/query/server, the spec, least privilege, AI use |

## Setup (once)

```bash
npm install
npm run seed       # builds data/keystone.db from the CSVs; rerun after editing any CSV
```

Needs Node 22.18+ (TypeScript runs directly; there's no build step).

## Commands

```bash
npm run call -- finance list                                   # tools this role can see
npm run call -- board program_counts '{"program":"healthcare-pathway","period":"FY27-Q1"}'
npm run eval                                                   # the evaluation set: 1/6 passing at the start
npm run typecheck
npm run inspect                                                # MCP Inspector in the browser (real MCP calls)
```

**PowerShell:** escape the inner quotes, e.g. `npm run call -- board program_counts '{\"program\":\"healthcare-pathway\"}'`,
or use Git Bash.

**Use it from Claude Code:** `.mcp.json` registers the server (as the `finance` role). Open this folder in
Claude Code, approve the `keystone-practice` server, and ask it the questions in [TICKETS.md](TICKETS.md).
Change `KEYSTONE_ROLE` in `.mcp.json` to see what other roles get.

## Layout

```
src/server.ts          MCP server: stdio transport, registers the role's tools
src/registry.ts        tool list + callTool() (shared by server, CLI and evals)
src/access.ts          which roles may call which tool
src/db.ts              SQLite connection
src/period.ts          fiscal periods (FY runs Jul–Jun)
src/suppress.ts        privacy rule: counts under 5 → "<5"
src/tools/*.ts         one file per tool: description, input schema, query
scripts/seed.ts        CSV → SQLite
scripts/call.ts        call a tool from the command line
tests/eval.ts          eval cases with expected answers
data/*.csv             the data (source of truth for seeding)
docs/                  study guide, tool spec template
```

## Answer key

The `answer-key` branch has every fix, the new tool with its spec, and an explanation of each planted
problem. **Don't open it until you've done a full timed run.**

```bash
git diff main answer-key          # after you're done
```

Then reset and try again: `git checkout main -- . && npm run seed`, or start a fresh branch.
