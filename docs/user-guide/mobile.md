# Phone and Orange Pi

Apepaperclip is meant to live on a **board you own** (Orange Pi 4 Pro + Docker) and be opened from a **phone on Tailscale**. The UI is a normal website, not a Vercel PWA.

```
  Phone (Tailscale)          Orange Pi 4 Pro
  +----------------+         +------------------+
  | browser        |  HTTPS  | Docker           |
  | Serve :8446    | ------->| 127.0.0.1:3100   |
  | bottom nav     |         | Postgres (data/) |
  +----------------+         +------------------+
         ^                            ^
         |         same tailnet       |
         +----------------------------+
```

## Why not Vercel

The UI and API stay **same origin** on the Pi so cookies and live updates work. Splitting a static UI on Vercel from an API on the Pi is not this fork’s path.

## On the Pi (short)

Full steps: [Orange Pi + Docker + Tailscale](../ORANGE_PI.md).

1. Confirm Docker and Tailscale are already present. Do not reinstall or `apt-get upgrade` as a default step.
2. Clone this repo to `~/Apepaperclip`.
3. Copy `docker/docker-compose.orangepi.yml` → repo-root `docker-compose.yml` (`context: .`, loopback `127.0.0.1:3100`).
4. Copy `docker/.env.example` → repo-root `.env`. Set Serve URL / allowed hostnames, generate secrets, `chmod 600 .env`.
5. From the repo root: `docker compose up -d --build`
6. `curl -s http://127.0.0.1:3100/api/health`
7. `sudo tailscale serve --bg --https=8446 http://127.0.0.1:3100` (never Funnel).

## On the phone

1. Install Tailscale and join the **same tailnet**.
2. Open `https://<pi-magicdns>:8446` (Tailscale Serve). Direct `:3100` on the MagicDNS name does **not** work in userspace Tailscale.
3. Create the first account (admin) promptly.
4. **Settings → API keys** if you did not set env keys.
5. Hire an agent, assign a task.

Add the page to the home screen if you want an icon. It is still a webpage.

Bottom bar: **Tasks · Agents · Chat · Settings**.

## HTTPS (required on this board)

The vendor kernel has no TUN, so Tailscale runs in **userspace-networking**. Remote access is [Tailscale Serve](https://tailscale.com/kb/1242/tailscale-serve) on **8446**. Set `PAPERCLIP_PUBLIC_URL` to that `https://` URL and list the hostname in `PAPERCLIP_ALLOWED_HOSTNAMES`.

Do **not** turn on Tailscale Funnel unless you intend to expose the instance beyond your tailnet.

## Hardware (intended load)

- One or a few agents (Gemini / MiniMax / OpenRouter), not a large Claude Code farm on 4 GB.
- Bind-mount data onto **NVMe**, not an SD card.
- If GHCR only publishes `linux/amd64`, **build on the Pi** (`--build`). QEMU amd64 on ARM is too slow for agents.

## Day-to-day

```sh
cd ~/Apepaperclip
docker compose ps
docker compose up -d
docker compose logs -f
docker compose down
```

Back up `data/docker-paperclip` (or `PAPERCLIP_DATA_DIR`) **and** repo-root `.env`. The data directory is the instance; `.env` holds session secrets.

## Next

- [Getting started](getting-started.md)
- [Privacy](privacy.md)
- [Troubleshooting](troubleshooting.md)
