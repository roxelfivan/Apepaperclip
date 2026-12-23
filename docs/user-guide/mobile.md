# Phone and Orange Pi

Apepaperclip is meant to live on a **board you own** (Orange Pi 4 Pro + Docker) and be opened from a **phone on Tailscale**. The UI is a normal website, not a Vercel PWA.

```
  Phone (Tailscale)          Orange Pi 4 Pro
  +----------------+         +------------------+
  | browser        |  HTTP   | Docker           |
  | :3100          | ------->| Apepaperclip     |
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

1. Install Docker and Tailscale on the Pi.
2. Clone this repo (or copy it) to `~/Apepaperclip`.
3. Copy `docker/.env.example` → `docker/.env`. Set `HOST=0.0.0.0`, public URL / allowed hostnames to the Tailscale name.
4. Optional: put keys in `.env`, or paste them later in Settings.
5. `docker compose -f docker-compose.orangepi.yml up -d --build`
6. `curl http://127.0.0.1:3100/api/health`

## On the phone

1. Install Tailscale and join the **same tailnet**.
2. Open `http://<pi-magicdns>:3100`.
3. Create the first account (admin).
4. **Settings → API keys** if you did not set env keys.
5. Hire an agent, assign a task.

Add the page to the home screen if you want an icon. It is still a webpage.

Bottom bar: **Tasks · Agents · Chat · Settings**.

## HTTPS (optional)

HTTP on the tailnet is the documented default. For a trusted `https://` name, use [Tailscale Serve](https://tailscale.com/kb/1242/tailscale-serve), set `PAPERCLIP_PUBLIC_URL` to that URL, and list the hostname in `PAPERCLIP_ALLOWED_HOSTNAMES`.

Do **not** turn on Tailscale Funnel unless you intend to expose the instance beyond your tailnet.

## Hardware (intended load)

- One or a few agents (Gemini / MiniMax / OpenRouter), not a large Claude Code farm on 4 GB.
- Bind-mount data onto **NVMe**, not an SD card.
- If GHCR only publishes `linux/amd64`, **build on the Pi** (`--build`). QEMU amd64 on ARM is too slow for agents.

## Day-to-day

```sh
cd ~/Apepaperclip/docker
docker compose -f docker-compose.orangepi.yml ps
docker compose -f docker-compose.orangepi.yml up -d
docker compose -f docker-compose.orangepi.yml logs -f
docker compose -f docker-compose.orangepi.yml down
```

Back up `data/docker-paperclip` (or `PAPERCLIP_DATA_DIR`). That directory is the instance.

## Next

- [Getting started](getting-started.md)
- [Privacy](privacy.md)
- [Troubleshooting](troubleshooting.md)
