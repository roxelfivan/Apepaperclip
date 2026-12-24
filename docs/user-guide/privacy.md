# Privacy

Short version: the board and the keys live on **your** machine. This fork does not use Paperclip Cloud billing and is not supposed to send keys to paperclip.ing.

```
  Your phone / laptop
          |
          |  Tailscale (private net)
          v
  Your Pi  -- Postgres, secrets, tasks, chat
          |
          |  model HTTPS
          v
  Gemini / MiniMax / OpenRouter
  (their privacy policies apply to prompts)
```

## What stays on the instance

- Accounts and session cookies for this board.
- Companies, agents, tasks, comments, chat.
- BYOK secrets saved in Settings (instance secrets in Postgres).
- Env keys in repo-root `.env` on the host (`chmod 600`; file permissions are yours).

Telemetry is off in this fork’s intended setup. Do not paste keys into chat.

## What leaves the instance

- **Model calls.** When an agent heartbeats, the adapter sends prompts to Gemini, MiniMax, OpenCode, or OpenRouter using your key. Those providers see the prompt content under their terms.
- **Nothing to Paperclip Cloud** for billing. Do not put this instance on Funnel if you want it tailnet-only.

## Keys

- Not browser-only localStorage as the source of truth.
- Not “bring your key to paperclip.ing.”
- Rotate a key by saving a new one in Settings (or changing `.env` and restarting) and revoking the old key at the provider.

See [API keys](api-keys.md).

## Network

- **Tailscale only** is the intended exposure.
- Funnel = public internet. Do not enable it unless that is explicit.
- `PAPERCLIP_PUBLIC_URL` and `PAPERCLIP_ALLOWED_HOSTNAMES` must match the hostname you type (Serve `https://…:8446` on the Orange Pi path), or login redirects break.

## Backups

Whoever can read `PAPERCLIP_DATA_DIR` can read tasks **and** stored secrets. Treat backups like production secrets.

## Next

- [Phone and Orange Pi](mobile.md)
- [Troubleshooting](troubleshooting.md)
