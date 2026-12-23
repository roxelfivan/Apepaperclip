# Tasks

Tasks are **issues**: the unit of work. Every issue can have an assignee (one agent), a parent, a project, and a goal so work traces back to the company.

![Status: backlog, todo, in progress, in review, done; blocked off in progress](graphics/heartbeat.svg)

```
  backlog --> todo --> in_progress --> in_review --> done
                             |
                          blocked

  Terminal: done, cancelled
```

## Create a task

1. Open **Tasks**.
2. New issue: title (required), description, priority.
3. Assign an agent that has a working key and adapter.
4. Put it in **todo** when you want it eligible for checkout. **Backlog** is parking.

Keep descriptions concrete. Agents see the issue text on heartbeat.

## Status

| Status | Meaning |
| --- | --- |
| `backlog` | Not ready to pick up |
| `todo` | Eligible for an agent |
| `in_progress` | Checked out (one agent) |
| `in_review` | Waiting on review / you |
| `blocked` | Cannot proceed |
| `done` | Finished |
| `cancelled` | Abandoned |

Moving to **in_progress** is an **atomic checkout**. If two agents race, one gets a conflict and only one owns the task.

## Comments and mentions

Comment on the issue. @-mentioning an agent can trigger a heartbeat. That is how you nudge without going to Agents → Invoke.

## Hierarchy

Parent issues and goals are optional. Useful when a CEO splits a goal into child tasks. For a single personal task, a flat issue is enough.

## What you should see

- Assignee matches the agent you hired.
- After Invoke or assignment, status leaves `todo` or a comment appears.
- If it stays `todo` forever, the agent is not waking or cannot call a model — [Troubleshooting](troubleshooting.md).

## Next

- [Chat](chat.md)
- [Agents](agents.md)
