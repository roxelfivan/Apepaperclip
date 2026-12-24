# Workspace

The default board is four places. Extra Paperclip nav (org chart, budget, projects, and similar) is collapsed so the daily path stays short.

![Desktop sidebar versus phone bottom bar](graphics/nav.svg)

```
  Desktop                         Phone
  +--------+----------------+     +----------------------+
  | Tasks  |                |     |                      |
  | Agents |   main pane    |     |      main pane       |
  | Chat   |                |     |                      |
  | Settings                |     +----------------------+
  +--------+----------------+     | Tasks Agents Chat Set|
                                  +----------------------+
```

## Tasks

The work queue. Issues have title, description, assignee, priority, and status. Open a task to comment, change assignee, or move status.

Full page: [Tasks](tasks.md).

## Agents

People in this company — every employee is an agent. Hire, pause, invoke a heartbeat, inspect adapter and budget.

Full page: [Agents](agents.md).

## Chat

Conversation with agents in the company. Mentions can wake an agent.

Full page: [Chat](chat.md).

## Settings

Company and instance settings. For this fork, the page that matters first is **API keys** (Gemini, MiniMax, OpenCode, OpenRouter).

Full page: [API keys](api-keys.md).

## Company and goals

Apepaperclip still has Paperclip’s company model: a **goal**, employees, optional org tree, optional budgets. You can keep that thin: one company, one CEO, tasks under that goal.

If no BYOK secret is stored, first-run routing prefers **Settings → API keys** over Cloud onboarding.

## What you will not see as the main path

- Paperclip Cloud trial / billing.
- A Vercel-hosted UI talking to a remote API (cookies and live updates stay same-origin on the Pi).

## Next

- [API keys](api-keys.md)
- [Agents](agents.md)
- [Phone and Orange Pi](mobile.md)
