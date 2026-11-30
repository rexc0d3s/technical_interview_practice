# Tool spec: `<tool_name>`

> Write this before any code and commit it on its own. It should be complete enough that AI could build the
> right tool from it alone. If the build shows a gap, update the spec in the same commit as the fix.

## Purpose
One or two sentences: who asks, what question it answers, and why it matters to them.

## Example questions it should answer
- "..."
- "..."

## Not in scope
What it deliberately doesn't do (and which tool does it instead, if any).

## Inputs
| Name | Type | Required? | Default | Allowed values / validation |
|---|---|---|---|---|

## Output
The exact shape, with an example:
```json
{ }
```
- Units (dollars? counts?), date format, sort order.
- What's returned when there's nothing to report (empty list, not an error).

## Data and query
- Tables and columns it reads:
- Business rules (e.g. which date decides the period, what counts as "invoiced"):
- The SQL, or the logic in plain words:

## Permissions (least privilege)
- Roles that may call it, and why only these:
- Read-only, create-only, or write? Which database connection does it use?
- Fields it must **not** return:
- Privacy rules (e.g. counts under 5 show as "<5"):

## Errors
| Situation | What the tool returns |
|---|---|
| Bad period | |
| Unknown employer / ID | |
| Database unavailable | |

## Done when (acceptance tests, which become eval cases)
| Question | Role | Args | Expected result | Source of truth |
|---|---|---|---|---|
| | | | | |
| Called by a role that isn't allowed | board | | refused | access rule |
