# Troubleshooting

```
  Symptom
     |
     +-- cannot open site     → Tailscale Serve :8446, loopback :3100
     +-- bounce after login   → PUBLIC_URL / ALLOWED_HOSTNAMES
     +-- sent to API keys     → no BYOK secret yet (expected)
     +-- agent idle forever   → no key, wrong model, not invoked
     +-- agent error          → key, adapter, logs
     +-- container dies       → RAM / swap / too many agents
     +-- empty after recreate → data dir path changed
```

## Phone cannot load the site

- Tailscale connected on **both** the phone and the Pi.
- Same tailnet; MagicDNS name matches `PAPERCLIP_PUBLIC_URL` / allowed hostnames.
- From the Pi: `curl -sS http://127.0.0.1:3100/api/health`
- Remote URL is Tailscale Serve `https://<pi>:8446`, not MagicDNS `:3100`.
- `sudo tailscale serve status` shows HTTPS 8446 → `http://127.0.0.1:3100`.

## Redirect / host errors after login

`PAPERCLIP_PUBLIC_URL` and `PAPERCLIP_ALLOWED_HOSTNAMES` must match the hostname in the address bar (including `http` vs `https`).

## Forced to Settings → API keys

Expected when **no** Gemini / MiniMax / OpenCode / OpenRouter secret exists (UI or env). Paste a key or set `GEMINI_API_KEY` / `MINIMAX_API_KEY` / `OPENCODE_API_KEY` / `OPENROUTER_API_KEY` and restart.

## Agents stay idle / never call a model

1. Settings shows a saved key, **or** env vars are set and the container was recreated after `.env` changed.
2. The agent’s **model id** matches that provider (OpenRouter: `openrouter/provider/model`).
3. The issue is **todo** (or assigned), not parked in **backlog**.
4. Click **Invoke** once.
5. From the repo root, `docker compose logs -f` while you invoke.

## Agent status is error

- Key rejected (wrong value, billing, model not allowed).
- Adapter missing on the Pi (CLI not in the image, bad HTTP URL).
- Board OOM-killed the process — see below.
- Codex + Custom gateway against MiniMax is the wrong protocol. Use **OpenCode** with `minimax/MiniMax-M2.7` and `MINIMAX_API_KEY`. Company **AI billing** must allow paid keys (`allow_paid`) if you use MiniMax API.
- OpenCode MiniMax retry needs an OpenCode API key. Without `OPENCODE_API_KEY`, a MiniMax failure stays failed.

## Container OOM / Pi frozen

Intended load is a **small** number of agents. Close extras, add 2–4 GB swap on NVMe, or use 8 GB+ RAM. Do not emulate amd64 images on ARM.

## Lost data after compose recreate

The bind mount path changed. Keep `PAPERCLIP_DATA_DIR` / `data/docker-paperclip` stable. Restore from backup if you have one.

## Health is ok but UI looks like Cloud onboarding

This fork skips Cloud trial when instance health is not Cloud. Hard-refresh. If you still see Cloud CTAs, you may be on an old image — rebuild from this repo.

## Still stuck

1. Health endpoint.
2. Compose logs.
3. Settings → API keys.
4. One agent, one todo, Invoke.

Install reference: [ORANGE_PI.md](../ORANGE_PI.md). Concepts: [Getting started](getting-started.md).
