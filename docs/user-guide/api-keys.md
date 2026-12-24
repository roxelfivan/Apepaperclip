# API keys

Apepaperclip is **bring your own key**. The board does not sell tokens. Agents call Gemini, MiniMax, OpenCode, or OpenRouter with credentials you provide.

![Key is pasted in Settings, stored on the Pi, used by agents](graphics/keys.svg)

```
  You paste key          Instance secret           Agent
  (Settings)      -->    (Postgres on Pi)   -->    heartbeat
                         not paperclip.ing
                         not browser-only
```

## Where to put a key

**Preferred:** **Settings → API keys** in the UI. Pick a provider, paste the key, optional endpoint and default model, save.

**Also valid:** environment on the host / compose:

| Variable | Provider |
| --- | --- |
| `GEMINI_API_KEY` | Google Gemini |
| `MINIMAX_API_KEY` | MiniMax |
| `OPENCODE_API_KEY` | OpenCode Zen / Console |
| `OPENROUTER_API_KEY` | OpenRouter |

Example: repo-root `.env` copied from `docker/.env.example`. Restart compose after changing env. Keys saved in Settings live in the data directory. Backups of that directory contain keys. Use a dedicated provider key with a spend cap.

UI-saved secrets and env vars both count as “a key exists.” First-run redirect to Settings happens when **none** of them are present.

## Gemini

- Get a key from Google AI Studio (or Cloud).
- Save it under Gemini in Settings, or set `GEMINI_API_KEY`.
- When you hire an agent, pick a Gemini model that key can call.

Gemini can also appear as a first-class AI connection in Paperclip’s connection list.

## MiniMax

- Get a **Token plan** (pay-as-you-go) API key from MiniMax.
- On an agent’s **Connect account** page, choose **MiniMax** → **Token plan or API key**, then paste the key. That stores `MINIMAX_API_KEY` on the connection. If the agent still uses Codex, Connect account switches it to **OpenCode** with **`minimax/MiniMax-M2.7`**. MiniMax does not run on Codex or Custom gateway.
- You can also save it under MiniMax in Settings, or set `MINIMAX_API_KEY` in env.
- Optional endpoint if you do not use the default (`https://api.minimax.io/v1`).
- Chat model picker: paste a **general API** model ID such as `MiniMax-M2.7` (OpenCode stores it as `minimax/MiniMax-M2.7`). You are not limited to the OpenRouter catalog.
- Hire defaults to OpenCode with **`minimax/MiniMax-M2.7`**. OpenCode calls MiniMax first. If that run fails and `OPENCODE_API_KEY` is present, it retries **`opencode/big-pickle`** on the same agent (OpenCode Zen). Do not put MiniMax on Codex or a Custom gateway.

## OpenCode

- Get a key from [OpenCode](https://opencode.ai/auth) (Zen / Console).
- Save it under OpenCode in Settings, or set `OPENCODE_API_KEY`.
- This key is the **fallback** after MiniMax, not the hire default model.
- Fallback model: **`opencode/big-pickle`**.

## OpenRouter

- Get a key from [OpenRouter](https://openrouter.ai/).
- Save it under OpenRouter in Settings, or set `OPENROUTER_API_KEY`.
- Model IDs follow OpenCode-style: **`openrouter/provider/model`** (for example `openrouter/anthropic/claude-sonnet-4`). Use the ID your agent adapter expects, not a display name.

One OpenRouter key can reach many underlying models. You still choose a model per agent.

## You can use more than one

Save MiniMax **and** OpenCode if you want MiniMax first with an OpenCode retry. You can also save Gemini or OpenRouter for other agents. Missing keys for a provider only block **that** provider.

## What a saved key does not do

- It does not create a Paperclip Cloud subscription.
- It does not leave the instance for paperclip.ing.
- It does not by itself start work. You still hire an agent and assign a task.

## After saving

1. [Hire an agent](agents.md) that uses that provider.
2. [Assign a task](tasks.md).
3. If the model never runs, [Troubleshooting](troubleshooting.md).

## Next

- [Agents](agents.md)
- [Privacy](privacy.md)
