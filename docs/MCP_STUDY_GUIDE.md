# MCP study guide: explain it, draw it, debug it

## 1. MCP in 30 seconds

**Model Context Protocol (MCP)** is an open standard for connecting an AI app to outside data and actions.
Instead of building a custom integration for every model and every system, you write one **MCP server** that
exposes a fixed set of **tools** (and optionally resources and prompts). Any MCP-capable app (Claude Code,
Claude Desktop, claude.ai connectors) can discover and call them.

**The key point for Keystone:** the model never touches the database. It can only call the tools we wrote,
with the arguments we allow, and it sees only what those tools return. **The tools are the security boundary.**

## 2. Vocabulary (be able to say each in one sentence)

| Term | What it is | In this repo |
|---|---|---|
| **Host** | The AI app the person uses | Claude Code / Claude Desktop |
| **Client** | The connector inside the host, one per server, that speaks MCP | Built into Claude Code, configured by `.mcp.json` |
| **Server** | The program that exposes tools/resources | `src/server.ts` |
| **Tool** | A function the model can call: name + description + input schema + handler | `src/tools/*.ts` |
| **Resource** | Read-only content the app can load as context (docs, glossary), addressed by URI | (none here; Keystone's real one has a glossary) |
| **Prompt** | A reusable prompt template the server offers | (none here) |
| **Transport** | How messages travel. **stdio**: the host starts the server as a child process and talks over stdin/stdout (local). **Streamable HTTP**: the server is a web endpoint, e.g. `/mcp` (remote, needs auth) | stdio here; Keystone's real server is HTTP on Vercel |
| **JSON-RPC 2.0** | The message format: `{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{...}}` | Handled by the SDK |
| **Input schema** | JSON Schema for a tool's arguments; here written in **zod** and converted by the SDK. Bad args are rejected before your code runs | `input:` in each tool |
| **Tool description** | Text the **model** reads to decide when and how to call the tool. A vague description leads to wrong calls | `description:` in each tool |
| **Annotations** | Hints about behavior (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`). Clients use them to decide whether to ask the user before running. **They're hints, not enforcement**, so they must be true | `server.ts` |
| **isError** | How a tool reports failure *to the model* (as a result) rather than crashing the protocol | `server.ts` catch block |

## 3. The lifecycle of one question

```
Person: "How many Healthcare placements in FY27 Q1?"
  1. Host starts server (stdio) ──► initialize  (client & server swap versions + capabilities)
  2. Client ──► tools/list        ◄── [{name, description, inputSchema}, ...]  (only this role's tools)
  3. Model reads descriptions, picks program_counts, fills args from the schema
  4. Client ──► tools/call {name:"program_counts", arguments:{program:"healthcare-pathway", period:"FY27-Q1"}}
  5. Server: validate args (zod) → access check (role) → parse period → fixed parameterized SQL
             → suppress counts < 5 → JSON result
  6. Client ◄── {content:[{type:"text", text:"{...}"}], isError?:true}
  7. Model writes the answer in plain language (and should say which period it covers)
```

## 4. Whiteboard: draw this

Practice drawing it from memory in under 3 minutes, talking while you draw.

```
 ┌──────────────── HOST (Claude Code / Desktop / claude.ai) ────────────────┐
 │  Person ⇄ LLM (Claude)                                                    │
 │               │ decides which tool to call, based on tool descriptions    │
 │          MCP CLIENT  (one per server)                                     │
 └───────────────┼───────────────────────────────────────────────────────────┘
                 │  JSON-RPC 2.0 over a TRANSPORT
                 │   • stdio  (local child process)      ← this repo
                 │   • Streamable HTTP + bearer/OAuth     ← Keystone prod (/mcp on Vercel)
 ┌───────────────▼──────────── MCP SERVER ───────────────────────────────────┐
 │ 1. Identify caller → ROLE        (env var here; token/OAuth in prod)      │
 │ 2. Register ONLY that role's tools        (access.ts)                     │
 │ 3. Validate args against schema           (zod)                           │
 │ 4. Tool handler: fixed, parameterized SQL (model never writes SQL)        │
 │ 5. Privacy rules: counts < 5 → "<5", strip names unless allowed           │
 │ 6. Return result or isError; (prod: attach as-of date, audit log)         │
 │                                                                           │
 │  Tools: list_datasets · program_counts · billable_placements · ...       │
 │  Resources: glossary / data dictionary (optional)                         │
 └───────────────┬───────────────────────────────────────────────────────────┘
                 │ read-only connection (least privilege)
        ┌────────▼─────────┐        CSVs ──seed──► SQLite (here)
        │   DATABASE       │        Raw exports ─clean─► Neon Postgres views (prod)
        └──────────────────┘
```

**What to say while drawing**, left to right:
1. *"The person talks to the host. The model can't reach any system directly."*
2. *"The host has an MCP client per server. At startup it asks the server what tools it has."*
3. *"Messages are JSON-RPC over a transport: stdio for local, HTTP for remote, and remote needs auth."*
4. *"Inside the server: who's calling → which tools they get → validate → fixed query → privacy rules → result."*
5. *"The database connection is read-only, so even a bug in a tool can't change data."*
6. *"Where wrong answers come from: the **data** (bottom), the **query** (step 4), or the **server** (steps 1–3, 5–6)."*

## 5. Explaining a server you've never seen (the live 10 minutes)

Read it in this order and narrate it:

1. **Entry point and transport.** Find `new McpServer(...)` and `.connect(...)`. Is it stdio or HTTP?
2. **Who's calling.** How does it decide the role or identity? Is there auth? What happens if it's missing?
3. **Tool list.** For each tool: name, what question it answers, inputs, output, and who can call it.
4. **Data path.** Where does the data come from? Is the SQL fixed or model-written? Is the connection read-only?
5. **Guardrails.** Privacy rules, validation, error handling, logging.
6. **Risks you notice.** Say them out loud: "this tool can write", "this returns PII", "this swallows errors".

A template sentence: *"This is a [stdio/HTTP] MCP server built on the [TS/Python] SDK. It identifies the caller
by [X], exposes [N] tools for [domain], each runs a [fixed/dynamic] query against [DB] through a [read-only/
read-write] connection. The main risks I see are [A, B]."*

## 6. Data, query or server? A diagnosis method

Reproduce first (`npm run call` or `npm run eval`), then narrow it down:

| Step | Check | If this is where it breaks → |
|---|---|---|
| 1 | Did the tool get the args you think? Log or print what `run()` receives. Right param names? Default used silently? | **Server** (arg handling, routing, wrong tool registered) |
| 2 | Run the tool's SQL yourself with the same params (e.g. `node -e` with `node:sqlite`, or temporarily print it). Does the raw SQL return the wrong number? | **Query** (joins that multiply rows, `AND`/`OR` precedence, date bounds, exact-match filters) |
| 3 | Run a *simple, obviously right* query (`select * ... where id = ?`). Are the underlying rows themselves wrong? Duplicates, inconsistent labels, wrong signs, missing rows? | **Data** (fix at the source or in cleaning, document it, and tell the data owner) |
| 4 | SQL and data are right but the answer is still wrong? Look at what happens after the query: post-processing, suppression, error handling, "not found → 0" | **Server** |

Name the category, then be ready to defend it: *"It's the query, not the data, because the rows are correct
and a correct query over the same rows gives 7."* Sometimes it's two at once (dirty labels **and** a query that
uses exact match). Say so, and say where you fixed it and why there.

**Fix the cause, not the symptom.** Don't hard-code 7. Then **look for the same pattern elsewhere**: if one
query has the bug, others written the same way probably do too.

## 7. Least-privilege checklist (run it on every tool)

- [ ] **Who** can call it? Only the roles that need it. Is the default for an unlisted tool *deny*?
- [ ] **What** can it do? Read-only by default. If it must write: **create-only** (plain `INSERT`, fails on an existing ID), never update, delete or `INSERT OR REPLACE`.
- [ ] **Which connection?** Read tools use a read-only connection, so the database enforces it, not just the code.
- [ ] **What does it return?** Only the fields the question needs. No DOB, phone, or names unless the role must have them.
- [ ] **Can the model widen its own power?** Free-form SQL, file paths or URLs as arguments are red flags.
- [ ] **Are annotations honest?** `readOnlyHint: true` on a tool that writes misleads the client into not asking the user.
- [ ] **Privacy rules applied to every number**, including breakdowns, not just totals.

## 8. Self-check: can you answer these without looking?

1. What's the difference between a tool and a resource? When would you use each?
2. Why would you pick stdio vs Streamable HTTP? What does HTTP add that you must handle?
3. Why can't you `console.log` in a stdio server?
4. What does the model actually see about a tool before calling it? Why does the description matter so much?
5. Why fixed, parameterized SQL instead of letting the model write SQL? What's still risky about a "read-only SQL" tool?
6. Where is the access check, and why filter at registration *and* at call time?
7. What does `readOnlyHint` do, and what does it *not* do?
8. A count is too high. Name three different causes, one from each of data, query and server.
9. Why are counts under 5 suppressed, and why does it matter for breakdowns?
10. How would you know a fix didn't break something else?
