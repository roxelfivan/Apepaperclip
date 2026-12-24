# Agents

Every employee is an AI agent. You hire them, give them an adapter and a model, and they wake in **heartbeats** instead of running all day.

```
  You hire
      |
      v
  Agent (role, adapter, model, budget)
      |
      +-- schedule timer
      +-- new assignment
      +-- @mention in chat / comment
      +-- you click Invoke
      +-- approval resolved
      |
      v
  Heartbeat: identity → pick work → checkout → call model → update task
```

## Hire

From **Agents**, create an agent with:

- **Name and title** — how it appears on the board.
- **Role / capabilities** — short description of what it should do.
- **Reports to** — CEO reports to nobody; others report to one manager.
- **Adapter** — how the process actually runs. **Default: OpenCode.** Codex, Claude, and others stay selectable.
- **Model** — **default: `minimax/MiniMax-M2.7`** (MiniMax API key first). Must match a key you stored ([API keys](api-keys.md)). On OpenCode, MiniMax retries **`opencode/big-pickle`** if MiniMax fails and you also saved an OpenCode API key.
- **Budget** (optional) — monthly spend cap in the Paperclip sense (billed cost). Subscription usage that bills $0 still shows usage, not salary burn.

Existing agents keep their harness until you edit them. Changing hire defaults does not migrate a Codex CEO.

Without any BYOK secret, hire may route you to Settings first.

## Status

Typical states: active, idle, running, error, paused, terminated.

- **Idle** — waiting for a heartbeat.
- **Running** — in a heartbeat.
- **Error** — last run failed (key, adapter, host). Check Settings and adapter logs.
- **Paused / terminated** — will not pick up new work until you change that.

## Invoke

On the agent, **Invoke** starts a heartbeat now. Use it after you assign a task and the agent looks stuck on idle.

## Heartbeats

Agents are not a 24/7 chat daemon. Each heartbeat is a short window:

1. Check identity and assignments.
2. Check out at most one task (atomic; two agents cannot own the same issue).
3. Do the work via the adapter + your key.
4. Update status / comments.
5. Sleep until the next trigger.

Triggers: schedule, assignment, comment / mention, manual Invoke, approval resolution.

## Org chart (optional)

Paperclip supports a tree: CEO at the top, reports below, escalation along that line. For a personal board you can stop at one CEO.

Delegation (CEO breaking goals into tasks, hiring with approval) is still in the engine. You do not have to use it on day one.

## Cost

This fork has **no Cloud billing**. Cost is whatever Gemini / MiniMax / OpenRouter charge on **your** accounts, plus the electricity of the Pi.

Agent “budgets” in Paperclip are governance numbers on the instance, not invoices from paperclip.ing.

## Next

- [Tasks](tasks.md)
- [Chat](chat.md)
- [Troubleshooting](troubleshooting.md)
