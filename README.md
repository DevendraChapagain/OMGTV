# OMGTV

Anonymous random video and text chat. No account, no profile, no stored conversations. Visitors are matched one-to-one in real time, can skip instantly, and can report or block without exposing identities.

This repository is a complete monorepo: a Next.js web app, a Node.js/Socket.IO signaling server, and shared protocol validation.

## What it does

- Random one-to-one video chat with WebRTC, in-call text chat, and emoji
- Random one-to-one text chat with typing indicators and emoji
- Video or text mode selection before starting
- Self-reported gender plus gender, language, and country preferences
- Nepal and Nepali options
- Instant next-stranger, leave, report, and block controls
- Camera/mic permission flow with device toggles and camera switching
- Responsive, accessible UI with light/dark themes
- Rate limits, connection limits, payload validation, and abuse heuristics
- Optional Supabase persistence for abuse reports
- Optional TURN relay with Coturn REST credentials
- Health, ICE config, and token-protected moderation endpoints

## What it does not do

- It does not record video, audio, or text conversations.
- It does not require or create user accounts.
- It does not pre-screen every participant or guarantee safety.
- It does not make anyone fully anonymous. WebRTC can expose network-level information to a peer unless relay mode is forced, and the other person can always record their screen.
- It does not store chat transcripts, so moderation cannot review conversations that were not reported.

## Stack

| Layer | Technology |
| --- | --- |
| Web | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4 |
| UI | shadcn-style Radix primitives, Lucide icons, Sonner |
| Signaling | Node.js, Express 5, Socket.IO 4 |
| Media | WebRTC, STUN, Coturn-compatible TURN |
| Validation | Zod 4 schemas shared by client and server |
| Reports | Supabase (optional) or bounded in-memory buffer |
| Tests | Vitest unit and Socket.IO integration tests |

## Project layout

```
apps/
  web/       Next.js frontend
  server/    Socket.IO signaling and matchmaking server
packages/
  shared/    Shared event types, limits, and Zod schemas
docs/        Deployment, Coturn, and Supabase setup
```

## Quick start

Requirements: Node.js 20.19 or newer and npm.

```powershell
npm.cmd install
Copy-Item apps/server/.env.example apps/server/.env
Copy-Item apps/web/.env.example apps/web/.env.local
npm.cmd run dev
```

Open `http://localhost:3000`. The signaling server listens on `http://localhost:4000`.

Camera and microphone access requires a secure context. `localhost` is treated as secure; a LAN IP over plain HTTP is not. Use HTTPS or a tunnel when testing from another device.

### Useful commands

```powershell
npm.cmd run dev          # web + signaling server
npm.cmd run dev:web      # web only
npm.cmd run dev:server   # signaling only
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run start:server
```

On systems where `npm.ps1` is blocked by PowerShell execution policy, keep using `npm.cmd`.

## Configuration

### Web (`apps/web/.env.local`)

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SIGNALING_URL` | No | Socket.IO server URL, no trailing slash. Defaults to `http://localhost:4000` in development. Leave empty when `/socket.io` and `/rtc-config` are reverse-proxied on the web origin. |
| `NEXT_PUBLIC_SITE_URL` | Production | Public URL used for canonical metadata. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | No | Contact address shown on policy pages. |
| `NEXT_PUBLIC_ICE_TRANSPORT_POLICY` | No | Set to `relay` to force all media through TURN. Requires working TURN; hides direct network paths from peers. |

### Signaling server (`apps/server/.env`)

| Variable | Default | Description |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`, `test`, or `production`. |
| `PORT` | `4000` | HTTP/WebSocket port. |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, or `error`. |
| `WEB_ORIGINS` | `http://localhost:3000` | Comma-separated allowed browser origins. |
| `TRUST_PROXY` | `false` | Set `true` only behind a trusted reverse proxy. |
| `STUN_URLS` | Google + Cloudflare STUN | Comma-separated STUN URLs. |
| `TURN_URLS` | empty | Comma-separated TURN URLs. |
| `TURN_USERNAME` / `TURN_CREDENTIAL` | empty | Static TURN credentials for local development only. |
| `TURN_SECRET` | empty | Coturn REST shared secret. Preferred in production. |
| `TURN_TTL_SECONDS` | `3600` | Lifetime of generated TURN credentials. |
| `MODERATION_TOKEN` | empty | Bearer token for `GET /internal/reports`. Endpoint disabled when empty. Minimum 16 characters. |
| `CONNECTION_RATE_LIMIT_PER_MINUTE` | `20` | New connections allowed per hashed IP per minute. |
| `MAX_CONNECTIONS_PER_IP` | `5` | Concurrent connections per hashed IP. |
| `SESSION_STALE_MS` | `90000` | Heartbeat staleness threshold. |
| `MAX_QUEUE_SIZE` | `10000` | Total queued users across both modes. |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | empty | Enables report persistence when both are set. |
| `SUPABASE_REPORTS_TABLE` | `reports` | Reports table name. |

Never expose `SUPABASE_SERVICE_ROLE_KEY`, `TURN_SECRET`, or `MODERATION_TOKEN` to the browser.

## How matching works

- Video and text queues are separate.
- The longest-waiting compatible user is matched first.
- A session cannot match itself, and two tabs sharing a client token cannot match each other.
- Language and country filters are strict: if either side selects a value, both sides must select the same value.
- Gender preferences are mutual: each side’s “looking for” choice must accept the other side’s self-reported gender. “Anyone” only constrains the other direction.
- Blocks are stored in memory by hashed client token and prevent re-matching for the block TTL.
- Sessions send a heartbeat every 20 seconds. Stale sessions are removed and their peers are notified.

## Deployment

See [docs/deployment.md](docs/deployment.md) for Vercel + Node hosting, Docker, reverse proxy, TURN, and Supabase instructions.

Highlights:

- Deploy `apps/web` to Vercel with the repository root as the project root and `apps/web` as the app directory.
- Deploy `apps/server` to any Node 20+ host, or build the included Dockerfile.
- Set `WEB_ORIGINS` to the exact production web origin.
- Configure TURN for production. STUN alone fails on many corporate, mobile, and restrictive networks.
- The server keeps matchmaking, blocks, rate limits, and in-memory reports per process. Run a single signaling instance unless you add a shared Socket.IO adapter and external state.
- Run the web app and signaling server over HTTPS/WSS in production.

### Docker

```powershell
docker build -f apps/server/Dockerfile -t omgtv-signal .
docker run --env-file apps/server/.env -p 4000:4000 omgtv-signal
```

## Moderation endpoint

```http
GET /internal/reports?limit=50
Authorization: Bearer <MODERATION_TOKEN>
```

Returns stored reports with pseudonymous session references. Reports never include chat transcripts. When Supabase is not configured, reports are held in a bounded in-memory list and are lost on restart.

## Security and privacy notes

- HTTPS/WSS, Helmet, restrictive browser permissions, and strict payload validation are enabled.
- The server relays signaling messages only between active matches.
- Peer socket IDs are never exposed; display aliases are random.
- Chat messages are validated, length-limited, and rate-limited.
- WebRTC media is encrypted in transit with DTLS-SRTP. Signaling is encrypted by HTTPS/WSS in production.
- WebRTC may reveal network-level IP information to the peer. Set `NEXT_PUBLIC_ICE_TRANSPORT_POLICY=relay` and configure TURN to force relay.
- Report and block actions are abuse controls, not a guarantee of safety.
- The service is open to everyone; younger users should use it with a parent or guardian.

## Testing

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

The server test suite covers filter and gender compatibility, FIFO matching, self-match prevention, blocks, simultaneous matchmaking, signaling isolation, in-call chat during video, chat validation, rate limits, disconnects, reporting, and the moderation endpoint.

Browser camera/microphone behavior, real TURN connectivity, and multi-device WebRTC still require manual testing on the target network.
