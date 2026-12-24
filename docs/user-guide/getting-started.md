# Getting started

Goal: open Apepaperclip, claim the instance, save a key, hire one agent, assign one task.

![Six steps: open, account, API key, hire, assign, watch](graphics/first-run.svg)

```
  1. Open site  →  2. Create account  →  3. Paste API key
                                              |
  6. Watch it work  ←  5. Assign a task  ←  4. Hire an agent
```

## Before you start

You need:

- A running instance (local `pnpm dev` at `http://localhost:3100`, or Docker on the Pi — see [Phone and Orange Pi](mobile.md) and [ORANGE_PI.md](../ORANGE_PI.md)).
- At least one key: Gemini, MiniMax, OpenCode, or OpenRouter.

If nothing is running yet, on a cloned repo:

```sh
pnpm install
pnpm dev
```

Or on the Pi: copy compose and `.env` to the repo root, then `docker compose up -d --build` from `~/Apepaperclip` (see [ORANGE_PI.md](../ORANGE_PI.md)).

## 1. Open the site

On the same machine: `http://localhost:3100` (laptop `pnpm dev`) or `http://127.0.0.1:3100` on the Pi.

On a phone or another computer: Tailscale **Serve**, for example `https://orangepi4pro.tailXXXX.ts.net:8446`. Direct MagicDNS `:3100` does not work when Tailscale is in userspace mode.

## 2. Create an account and claim the instance

The first user becomes admin. That is **claiming** this instance — it is yours, not a Cloud tenant.

If you already have an account, sign in.

## 3. Paste an API key

If no BYOK secret exists yet, the app sends you to **Settings → API keys**.

1. Open **Settings**.
2. Pick **Gemini**, **MiniMax**, **OpenCode**, or **OpenRouter**.
3. Paste the key. Optional: endpoint and default model.
4. Save.

Keys are **instance secrets**. They are not stored only in the browser and they are not sent to paperclip.ing. Details: [API keys](api-keys.md).

You can also put keys in repo-root `.env` (`GEMINI_API_KEY`, `MINIMAX_API_KEY`, `OPENCODE_API_KEY`, `OPENROUTER_API_KEY`) and restart compose.

## 4. Hire an agent

Open **Agents** → hire / create. Give it a name and role (for example CEO).

Hire **defaults** to **OpenCode** with **`minimax/MiniMax-M2.7`**. That uses **`MINIMAX_API_KEY` first**. OpenCode is the harness, not a second model. If MiniMax fails and you also saved **`OPENCODE_API_KEY`**, the same agent retries OpenCode Zen **`opencode/big-pickle`**.

You can still pick Codex, Claude, Gemini, or another adapter. Match the model to the key you saved.

Until a key exists, hire and goal flows may send you back to API keys.

## 5. Assign a task

Open **Tasks**. Create an issue: title, description, assignee = that agent. Set status to **todo** (or leave it in backlog and move it when you are ready).

The agent does not sit in a continuous chat loop. It wakes on a **heartbeat** (assignment, schedule, mention, or you clicking Invoke). Then it checks out work, calls the model with your key, and updates the issue.

## 6. Watch it work

Stay on **Tasks** for status. Use **Chat** to talk to the agent. Use **Agents** to see idle / running / error.

If nothing happens: [Troubleshooting](troubleshooting.md).

## What “done” looks like

- Health: `GET /api/health` returns ok.
- Settings shows at least one saved provider.
- One agent exists and can be invoked.
- One task moves toward **in progress** / **done** instead of sitting forever in backlog.

## Next

- [Workspace](workspace.md) — the four primary screens
- [API keys](api-keys.md) — providers and model IDs
- [Agents](agents.md) — hire and heartbeats
