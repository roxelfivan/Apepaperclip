# API keys

Apepaperclip is **bring your own key**. The board does not sell tokens. Agents call Gemini, MiniMax, or OpenRouter with credentials you provide.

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
| `OPENROUTER_API_KEY` | OpenRouter |

Example: repo-root `.env` copied from `docker/.env.example`. Restart compose after changing env. Keys saved in Settings live in the data directory. Backups of that directory contain keys. Use a dedicated provider key with a spend cap.

UI-saved secrets and env vars both count as “a key exists.” First-run redirect to Settings happens when **none** of them are present.

## Gemini

- Get a key from Google AI Studio (or Cloud).
- Save it under Gemini in Settings, or set `GEMINI_API_KEY`.
- When you hire an agent, pick a Gemini model that key can call.

Gemini can also appear as a first-class AI connection in Paperclip’s connection list. MiniMax is env/secret oriented in this fork.

## MiniMax

- Get a key from MiniMax.
- Save it under MiniMax in Settings, or set `MINIMAX_API_KEY`.
- Optional endpoint if you do not use the default (`https://api.minimax.io/v1`).
- Chat model picker: paste a **general API** model ID such as `MiniMax-M2.7` (OpenCode stores it as `minimax/MiniMax-M2.7`). You are not limited to the OpenRouter catalog.
- For the CEO / OpenCode agent, set the model to **`minimax/MiniMax-M2.7`**. OpenCode calls MiniMax first. If that run fails and `OPENROUTER_API_KEY` is present, it retries **`openrouter/nvidia/nemotron-3.5-super-vl:free`** on the same agent. Do not put MiniMax on Codex or a Custom gateway.

## OpenRouter

- Get a key from [OpenRouter](https://openrouter.ai/).
- Save it under OpenRouter in Settings, or set `OPENROUTER_API_KEY`.
- Model IDs follow OpenCode-style: **`openrouter/provider/model`** (for example `openrouter/anthropic/claude-sonnet-4`). Use the ID your agent adapter expects, not a display name.

One OpenRouter key can reach many underlying models. You still choose a model per agent.

## You can use more than one

Save Gemini **and** OpenRouter if you want. Hire one agent on Gemini and another on OpenRouter. Missing keys for a provider only block **that** provider.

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
