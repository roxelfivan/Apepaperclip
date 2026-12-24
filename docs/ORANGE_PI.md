# Install Apepaperclip on an Orange Pi 4 Pro (Tailscale)

This is the path for a **home server**. The Paperclip engine (Node, Postgres, agents) runs in **one Docker container** on the Orange Pi. You open it from a **phone or laptop on the same Tailscale network**.

This guide matches a verified install on an **Orange Pi 4 Pro** (ARM64, 12 GB RAM, NVMe root filesystem, Docker, Tailscale in **userspace-networking** because the vendor kernel has no TUN module).

Day-to-day use (keys, hire, tasks, phone UI): **[user guide](user-guide/README.md)**. This file is install only.

There is no Vercel step. Do **not** use Tailscale Funnel. Do **not** use subnet routing, exit-node, or direct Tailnet-IP `:3100` — those assume kernel-mode Tailscale with TUN.

## What you need

| Item | Notes |
| --- | --- |
| Orange Pi 4 Pro | Allwinner A733, **aarch64**. 12 GB RAM is comfortable. 8 GB works. 4 GB can run a small personal instance if you keep one agent at a time. |
| Storage | **NVMe SSD** as root. Avoid Postgres and agent worktrees on a microSD card. |
| OS | 64-bit Debian or Ubuntu for the board (vendor image is fine). You need a shell as a user in the `docker` group. |
| Network | Ethernet if you can. The Pi must reach Docker Hub / GitHub to build. |
| Tailscale | Same tailnet on the Pi and the phone. On this board, Tailscale runs with **userspace networking**. |
| LLM key | Gemini, MiniMax, OpenCode, and/or OpenRouter. You pay the provider, not Apepaperclip. |

Apepaperclip is a fork of [Paperclip](https://github.com/paperclipai/paperclip) (MIT). The Docker image is large (Node 24 + adapter CLIs). First **build on the Pi is slow** (see [Build time](#6-build-and-start)).

## 1. Prerequisites (check, do not reinstall)

Do **not** run `apt-get upgrade`, reinstall Docker, or reinstall Tailscale as a default step. This board’s NVMe may depend on a device-tree **max-link-speed Gen1** fix. An OS or kernel upgrade can undo that. Treat upgrades as a separate, deliberate change.

Confirm what is already present:

```sh
uname -m          # expect: aarch64
free -h
df -h /
docker version
docker compose version
tailscale version
tailscale status
```

If `uname -m` prints `armv7l`, you have a 32-bit OS. Reinstall a 64-bit image before continuing.

Install only missing pieces (`git`, `curl`, `ca-certificates`, `openssl`, Docker Engine, Tailscale). Skip any step that assumes kernel TUN, subnet routing, or exit node.

If Tailscale is already up, leave it. Userspace mode is required when the vendor kernel has no TUN. Direct `http://orangepi4pro.tailXXXX.ts.net:3100` will **not** work in that mode.

On your **phone**: Tailscale app, same tailnet, leave it connected.

## 2. Clone into a service folder

```sh
git clone https://github.com/roxelfivan/Apepaperclip.git
cd Apepaperclip
```

`~/Apepaperclip` is a fine location. All later commands in this guide run from that **repo root**, unless a snippet says otherwise.

## 3. Copy compose and `.env` to the repo root

The repo has **several** compose files. Docker Compose at the repo root reads **only** `docker-compose.yml`. Editing `docker/docker-compose.orangepi.yml` after you copy it does nothing until you copy again.

```sh
cp docker/docker-compose.orangepi.yml docker-compose.yml
cp docker/.env.example .env
```

`docker-compose.yml` and `.env` at the repo root are **untracked**. Do not commit them. Do not commit real secrets, your Tailnet hostname, or `.env` contents.

## 4. Two compose edits

Open the **root** `docker-compose.yml` (the copy).

1. **Build context.** The template lives under `docker/`, so it says `context: ..`. At the repo root that must be the current directory:

   ```yaml
   build:
     context: .
     dockerfile: Dockerfile
   ```

2. **Loopback port.** The template already publishes loopback-only. Keep this line:

   ```yaml
   ports:
     - "127.0.0.1:${PAPERCLIP_PORT:-3100}:3100"
   ```

Do not publish `3100` on all interfaces. `HOST: "0.0.0.0"` inside the container is correct (other Docker containers can still reach `paperclip:3100`). The **host** bind must stay `127.0.0.1`.

Optional shared network (another container on this host, for example an agent): see [Optional: shared Docker network](#optional-shared-docker-network). Uncomment the `orangepi-net` blocks in the **root** copy if you use that.

## 5. Fill `.env` (placeholders, then real secrets)

Edit **repo-root** `.env`. Use your MagicDNS name in place of the placeholder. Never put a real Tailnet name into git.

```txt
PAPERCLIP_PUBLIC_URL=https://orangepi4pro.tailXXXX.ts.net:8446
PAPERCLIP_ALLOWED_HOSTNAMES=orangepi4pro.tailXXXX.ts.net
PAPERCLIP_DATA_DIR=./data/docker-paperclip
PAPERCLIP_TELEMETRY_DISABLED=1
```

`./data/docker-paperclip` keeps the volume **inside** the repo. The example’s old `../data/...` path escaped the repo folder when compose sat at the root.

`BETTER_AUTH_SECRET` is **required**. If it is empty, `docker compose` fails interpolation (`BETTER_AUTH_SECRET must be set`). Also set `PAPERCLIP_TOOL_ACTION_SIGNING_SECRET`.

These two secrets **sign sessions and tool actions**. You do not need to memorise them. Changing them logs everyone out. Back up `.env` with the data directory.

Write them **without printing** (avoids shell history):

```sh
python3 - <<'PY'
from pathlib import Path
import re, secrets
p = Path(".env")
text = p.read_text()
for key in ("BETTER_AUTH_SECRET", "PAPERCLIP_TOOL_ACTION_SIGNING_SECRET"):
    token = secrets.token_hex(32)
    if re.search(rf"^{key}=", text, flags=re.M):
        text = re.sub(rf"^{key}=.*$", f"{key}={token}", text, count=1, flags=re.M)
    else:
        text += f"\n{key}={token}\n"
p.write_text(text)
print("Wrote secrets into .env (values not printed).")
PY
chmod 600 .env
```

Or generate with `openssl rand -hex 32` and paste into `.env` (that **does** print the value).

**Do not** paste `docker compose config` output into chat, issues, or backups you share. Compose interpolates secret values into that output.

Leave provider keys empty if you will paste them later in **Settings → API keys**.

## 6. Build and start

From the **repo root**:

```sh
docker compose up -d --build
```

### First build is slow (not stuck)

On the verified Orange Pi 4 Pro, the first image build took about **25 minutes** (129 steps). One **Rust compile** stage alone was about **17 minutes**. CPU at 100% with little log output is normal.

Watch progress from a **second** SSH session:

```sh
docker stats
```

Capture logs for debugging:

```sh
docker compose build --progress=plain 2>&1 | tee build.log
```

`build.log` is gitignored. Do not commit it.

## 7. Health check (loopback)

```sh
curl -s http://127.0.0.1:3100/api/health
```

Expect JSON with `status` **ok**, `deploymentMode` **authenticated**, `deploymentExposure` **private**.

`bootstrapStatus` is **bootstrap_pending** until you claim the instance in the browser, then **ready**. A fresh install may show a **database_backup_missing** warning. That is expected until you have backups.

Do **not** expect `http://orangepi4pro.tailXXXX.ts.net:3100` to work in userspace Tailscale.

## 8. Tailscale Serve (remote access)

```sh
sudo tailscale serve --bg --https=8446 http://127.0.0.1:3100
sudo tailscale serve status
```

Remote URL (tailnet only, **never Funnel**):

`https://orangepi4pro.tailXXXX.ts.net:8446`

`PAPERCLIP_PUBLIC_URL` and `PAPERCLIP_ALLOWED_HOSTNAMES` must match that hostname (and `https`, port `8446` on the public URL).

## 9. Claim the instance, then add an API key

1. Phone or laptop on the same tailnet.
2. Open `https://orangepi4pro.tailXXXX.ts.net:8446`.
3. Create the first account **promptly**. That user becomes **admin** (claim).
4. **Settings → API keys**: Gemini, MiniMax, OpenCode, or OpenRouter. Paste the key, save. MiniMax is the hire default; OpenCode is the MiniMax retry key.

Keys travel over **HTTPS inside the tailnet**. They are stored **server-side** in the data directory (Postgres / instance secrets), not only in the browser, and not on paperclip.ing.

**At-rest risk:** the container runs as root, agents execute code on the instance, and backups of the data dir contain keys. Use a **dedicated** provider key with a **spend cap**. Never commit `.env` or `data/` to git.

## Optional: shared Docker network

To let another container on the **same host** reach Paperclip (for example an agent):

```sh
docker network create orangepi-net
```

In the **root** `docker-compose.yml`, uncomment:

```yaml
    networks:
      - orangepi-net

networks:
  orangepi-net:
    external: true
```

Add the compose **service name** to `PAPERCLIP_ALLOWED_HOSTNAMES`, for example:

```txt
PAPERCLIP_ALLOWED_HOSTNAMES=orangepi4pro.tailXXXX.ts.net,paperclip
```

Restart compose. From the other container:

```sh
curl http://paperclip:3100/api/health
```

Without `paperclip` in allowed hostnames, requests fail with **This hostname is not allowed for this Paperclip instance**.

Every container on that shared network then has a **path** to Paperclip. `/api/health` is enough for a connectivity check. API auth / token is still required for real work.

## 10. Day-to-day (repo root)

```sh
docker compose ps
docker compose logs -f
docker compose down
```

Update from git (copied files are untracked — do not overwrite `.env` or blindly replace a compose copy you edited):

```sh
git pull
# if docker/docker-compose.orangepi.yml changed, merge those edits into
# your root docker-compose.yml (keep context: . and loopback ports)
docker compose up -d --build
```

## Backup

Back up **both**:

- `PAPERCLIP_DATA_DIR` (default `./data/docker-paperclip`)
- repo-root `.env` (session and signing secrets)

Whoever can read the data dir can read tasks **and** stored API keys.

## Hardware notes

- **RAM:** one Gemini/MiniMax agent plus the UI is the intended load. Do not expect a large org of concurrent Claude Code processes on 4 GB.
- **CPU:** A76+A55 is fine for the control plane. Agent CLIs and the first image build are the heavy part.
- **Disk:** bind-mount the data dir onto NVMe.
- **amd64 images:** if GHCR only has `linux/amd64`, **build on the Pi** (`--build`). qemu-user emulation of amd64 on ARM is too slow for agents.
- **Swap:** 2–4 GB swap on NVMe helps 4–8 GB boards during image build.

## What this does *not* do

- It does not deploy to Vercel. The UI and API stay on the Pi so cookies and live updates stay same-origin.
- It does not require a Paperclip Cloud account.
- It does not expose the board on the public internet (no Funnel).
- It does not publish port 3100 on the Tailnet IP when Tailscale is in userspace mode.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| `BETTER_AUTH_SECRET must be set` / interpolation error | Repo-root `.env` has a non-empty `BETTER_AUTH_SECRET`. Compose reads `.env` next to the compose file you are using. |
| This hostname is not allowed for this Paperclip instance | Address bar host is in `PAPERCLIP_ALLOWED_HOSTNAMES`. For Docker DNS, add `paperclip`. Restart after `.env` edits. |
| Build looks stuck | First ARM64 build ~25 min; Rust stage ~17 min. `docker stats` in another session. `docker compose build --progress=plain 2>&1 \| tee build.log`. |
| Edited compose but nothing changed | Several compose files exist. The running stack uses **repo-root** `docker-compose.yml`. `docker/docker-compose.orangepi.yml` is the git template. |
| Phone cannot load the site | Tailscale on **both** devices; Serve on **8446** (`sudo tailscale serve status`); health via `curl http://127.0.0.1:3100/api/health` on the Pi. Do not use `:3100` on the MagicDNS name. |
| Redirect / host errors after login | `PAPERCLIP_PUBLIC_URL` is the **https** Serve URL (`:8446`). Hostnames match. |
| Direct MagicDNS `:3100` fails | Expected in userspace Tailscale. Use Serve. |
| Agents idle with no model | Settings → API keys, or env keys, then recreate the container. |
| Container OOM | Close extra agents; add swap or use 8 GB+ RAM. |
| Lost data after recreate | Volume path changed. Keep `PAPERCLIP_DATA_DIR=./data/docker-paperclip`. Restore data dir **and** `.env`. |
| `docker compose config` in a paste | That output contains interpolated secrets. Rotate `BETTER_AUTH_SECRET` / signing secret and treat the paste as leaked. |
