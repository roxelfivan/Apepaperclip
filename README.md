# Apepaperclip

Self-hosted [Paperclip](https://github.com/paperclipai/paperclip) for a personal agent company. **No Paperclip Cloud bill.** You paste your own Gemini, MiniMax, or OpenRouter API key. The engine stays MIT-licensed Paperclip.

**Using the app?** Start with the **[user guide](docs/user-guide/README.md)** (what you can do, first run, keys, agents, tasks, phone).

- **Home server:** Docker on an Orange Pi 4 Pro, opened from your phone over Tailscale. Step-by-step: **[docs/ORANGE_PI.md](docs/ORANGE_PI.md)**
- **Laptop:** Node 24.11+, pnpm, `pnpm install` then `pnpm dev` → `http://localhost:3100`
- **UI:** Apehealth cream/gold tokens. Settings → **API keys** for bring-your-own keys. Telemetry is off in Docker by default.

This is not a Vercel app. Agents need a 24/7 Node process and a database. Phones use the same website over Tailscale.

## At a glance

```
  You (phone / laptop)
           |
           |  Tailscale or localhost :3100
           v
  +---------------------------+         your keys
  |  Apepaperclip             |      Gemini / MiniMax
  |  Tasks  Agents            |  --> OpenRouter
  |  Chat   Settings          |
  +---------------------------+
           |
           v
      hired agents
      (heartbeats)
```

GitHub Actions on this fork only checks BYOK and Orange Pi files. Paperclip’s lockfile-owned CI stays on `paperclipai/paperclip`.

## First run (local)

```bash
git clone https://github.com/roxelfivan/Apepaperclip.git
cd Apepaperclip
pnpm install
pnpm dev
```

Open `http://localhost:3100`, then **Settings → API keys**. Paste a [Gemini](https://aistudio.google.com/api-keys), [MiniMax](https://platform.minimax.io/user-center/basic-information/interface-key), or [OpenRouter](https://openrouter.ai/keys) key. Hire an agent that uses that provider.

Docker (same as the Orange Pi stack):

```bash
cd docker
cp .env.example .env
# set BETTER_AUTH_SECRET and PAPERCLIP_TOOL_ACTION_SIGNING_SECRET
docker compose -f docker-compose.orangepi.yml up -d --build
```

## Mobile

The UI already has a mobile bottom bar and 44px touch targets. After the Orange Pi guide, open `http://<your-pi>.ts.net:3100` in the phone browser while Tailscale is connected.

## Credits

Upstream: [paperclipai/paperclip](https://github.com/paperclipai/paperclip) (MIT). Colour tone and BYOK Settings pattern follow [Apehealth](https://github.com/roxelfivan/Apehealth). UI guidance from [ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill).

## License

MIT, including Paperclip Labs’ original license in [LICENSE](LICENSE).
