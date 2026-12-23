# Install Apepaperclip on an Orange Pi 4 Pro (Tailscale)

This is the path for a **home server**. The Paperclip engine (Node, Postgres, agents) runs in Docker on the Orange Pi. You open it from a **phone or laptop that is on the same Tailscale network**. There is no Vercel step: Vercel cannot reach Tailscale, and Paperclip is not a serverless app.

Day-to-day use (keys, hire, tasks, phone UI): **[user guide](user-guide/README.md)**. This file is install only.

The UI is already a mobile-responsive website (bottom nav, 44px touch targets). After this guide, Safari or Chrome on the phone loads the same URL as the desktop.

## What you need

| Item | Notes |
| --- | --- |
| Orange Pi 4 Pro | Allwinner A733, **aarch64**. 8 GB RAM or more is comfortable. 4 GB can run a small personal instance if you keep one agent at a time. |
| Storage | **NVMe SSD** (M.2) strongly preferred. Avoid running Postgres and agent worktrees on a microSD card. |
| OS | 64-bit Debian or Ubuntu for the board (vendor image is fine). You need a shell as a user in the `docker` group. |
| Network | Ethernet if you can. Wi‑Fi 6 works. The Pi must reach Docker Hub / GitHub to pull images. |
| Tailscale | Account on [tailscale.com](https://tailscale.com). Install the **Tailscale app on the phone** too. |
| LLM key | Gemini ([Google AI Studio](https://aistudio.google.com/api-keys)), MiniMax ([platform.minimax.io](https://platform.minimax.io/user-center/basic-information/interface-key)), and/or OpenRouter ([openrouter.ai/keys](https://openrouter.ai/keys)). You pay the provider, not Apepaperclip. |

Apepaperclip is a fork of [Paperclip](https://github.com/paperclipai/paperclip) (MIT). The Docker image is large (Node 24 + adapter CLIs). First build on the Pi can take a long time; a prebuilt `linux/arm64` image is faster if one is available.

## 1. Update the board

```sh
sudo apt-get update
sudo apt-get upgrade -y
sudo apt-get install -y git curl ca-certificates openssl
```

Confirm you are on 64-bit ARM:

```sh
uname -m
# expect: aarch64
```

If this prints `armv7l`, you have a 32-bit OS. Reinstall a 64-bit image before continuing.

## 2. Install Docker Engine

Follow Docker’s Debian/Ubuntu instructions, or:

```sh
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker "$USER"
```

Log out and back in so the group applies. Check:

```sh
docker version
docker compose version
```

## 3. Install Tailscale on the Pi

```sh
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

Note the MagicDNS name:

```sh
tailscale status
tailscale ip -4
```

You want something like `orangepi.tailXXXX.ts.net`. Enable MagicDNS in the Tailscale admin console if hostnames do not resolve.

On your **phone**: install Tailscale, sign in to the **same** tailnet, and leave it connected.

## 4. Clone this repo

```sh
git clone https://github.com/roxelfivan/Apepaperclip.git
cd Apepaperclip
```

## 5. Create `docker/.env`

```sh
cd docker
cp .env.example .env
nano .env
```

Set **once** and do not rotate them unless you mean to reset logins:

```sh
openssl rand -hex 32   # paste into BETTER_AUTH_SECRET
openssl rand -hex 32   # paste into PAPERCLIP_TOOL_ACTION_SIGNING_SECRET
```

Then set the public URL to the Tailscale hostname and port:

```txt
PAPERCLIP_PUBLIC_URL=http://orangepi.tailXXXX.ts.net:3100
PAPERCLIP_ALLOWED_HOSTNAMES=orangepi.tailXXXX.ts.net
```

Optional: paste `GEMINI_API_KEY`, `MINIMAX_API_KEY`, and/or `OPENROUTER_API_KEY` here. You can also leave them empty and paste keys later in **Settings → API keys**.

Leave `PAPERCLIP_TELEMETRY_DISABLED=1`.

## 6. Start the stack

From `docker/`:

```sh
docker compose -f docker-compose.orangepi.yml up -d --build
```

`--build` compiles the image for **arm64** on this board. Expect the first run to take a long time and a few GB of disk.

Watch logs:

```sh
docker compose -f docker-compose.orangepi.yml logs -f
```

When it is up:

```sh
curl -sS http://127.0.0.1:3100/api/health
```

Expect JSON with `"status":"ok"` (or an equivalent healthy payload).

From another Tailscale device:

```sh
curl -sS http://orangepi.tailXXXX.ts.net:3100/api/health
```

If that fails, check: both devices online in `tailscale status`, port `3100` published, `HOST` is `0.0.0.0` (the compose file already sets this).

## 7. Open it on a phone

1. Connect the phone to Tailscale.
2. Open `http://orangepi.tailXXXX.ts.net:3100` in the mobile browser.
3. Create an account and **claim this instance** (first user becomes admin).
4. Go to **Settings → API keys**. Choose Gemini, MiniMax, or OpenRouter, paste the key, save.
5. Hire an agent that uses that provider and assign a task.

The site is a normal webpage. Add it to the home screen if you want a full-screen icon; it is not a Vercel PWA.

### HTTPS (optional, nicer on phones)

Browsers warn on mixed content if you later put a TLS frontend in front. For Tailscale-only access, HTTP on the tailnet is what Paperclip documents. For a trusted HTTPS name on the tailnet, use [Tailscale Serve](https://tailscale.com/kb/1242/tailscale-serve) on the Pi and set `PAPERCLIP_PUBLIC_URL` to the `https://` Serve URL, then add that hostname with `PAPERCLIP_ALLOWED_HOSTNAMES`.

Do **not** use Tailscale Funnel (public internet) unless you intend to expose the instance beyond your tailnet.

## 8. Day-to-day

```sh
cd ~/Apepaperclip/docker
docker compose -f docker-compose.orangepi.yml ps
docker compose -f docker-compose.orangepi.yml pull   # if you switch to a published image
docker compose -f docker-compose.orangepi.yml up -d
docker compose -f docker-compose.orangepi.yml down
```

Data lives in `data/docker-paperclip` (or `PAPERCLIP_DATA_DIR`). Back that directory up if the instance matters.

## Hardware notes

- **RAM:** one Gemini/MiniMax agent plus the UI is the intended load. Do not expect a large org of concurrent Claude Code processes on 4 GB.
- **CPU:** A76+A55 is fine for the control plane. Agent CLIs are the heavy part.
- **Disk:** bind-mount the data dir onto NVMe. Embedded Postgres and worktrees will wear out an SD card.
- **amd64 images:** if `docker pull ghcr.io/paperclipai/paperclip:latest` only has `linux/amd64`, build from this repo on the Pi (`--build`) instead of pulling. qemu-user emulation of amd64 on ARM is too slow for agents.
- **Swap:** 2–4 GB swap on NVMe helps 4–8 GB boards during image build, not during healthy runtime.

## What this does *not* do

- It does not deploy to Vercel. The UI and API stay on the Pi so cookies and live updates stay same-origin.
- It does not require a Paperclip Cloud account.
- Keys in Settings are instance secrets. They never go to paperclip.ing.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Phone cannot load the site | Tailscale connected on **both** devices; same tailnet; `curl` health from the phone’s network via another machine. |
| Redirect / host errors after login | `PAPERCLIP_PUBLIC_URL` and `PAPERCLIP_ALLOWED_HOSTNAMES` match the hostname in the address bar. |
| Agents idle with no model | Settings → API keys, or `GEMINI_API_KEY` / `MINIMAX_API_KEY` / `OPENROUTER_API_KEY` in `docker/.env`, then `compose up -d` again. |
| Container OOM | Close extra agents; add swap or use 8 GB+ RAM. |
| Lost data after recreate | The compose volume path was different; keep `PAPERCLIP_DATA_DIR` stable. |
