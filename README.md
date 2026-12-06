# OMGTV

Anonymous random video and text chat with multiplayer games. No account, no profile, no stored conversations. Visitors are matched one-to-one in real time, can skip instantly, and can report or block without exposing identities.

The repository is a monorepo with a **frontend** (Next.js), a **backend** (Express + Socket.IO signaling), and **shared** protocol types:

```text
omg-tv/
├── frontend/                     Next.js web app (deploy: Vercel)
│   ├── app/                      Routes, layout, global styles
│   ├── components/               UI, chat, games, landing sections
│   ├── hooks/                    Socket.IO, WebRTC, games, ICE
│   ├── lib/                      Backend client, peer labels, options
│   ├── public/                   (not present yet - add static assets here)
│   ├── next.config.ts
│   ├── tsconfig.json
│   └── .env.example
├── backend/                      Node.js signaling server (deploy: Render)
│   ├── src/
│   │   ├── server.ts             Entry point (bind, graceful shutdown)
│   │   ├── app.ts                Express app: health, RTC config, reports
│   │   ├── config/               Environment schema
│   │   ├── sockets/realtime.ts   Socket.IO events, sessions, relay
│   │   ├── matching/matchmaking.ts
│   │   ├── webrtc/rtc.ts          STUN/TURN configuration
│   │   ├── services/             Blocks, risk, moderation
│   │   ├── middleware/           Rate limiting
│   │   └── utils/                Logger, hashing, aliases
│   ├── test/                     Vitest unit + Socket.IO integration tests
│   ├── build.mjs                 esbuild production bundle
│   ├── Dockerfile
│   ├── tsconfig.json
│   └── .env.example
├── shared/                       Protocol types + Zod validation
│   ├── src/types.ts
│   ├── src/schemas.ts
│   └── src/index.ts
├── docs/                         Deployment, Coturn, Supabase
├── render.yaml                   Render blueprint for the backend
└── package.json                  Workspace root + convenience scripts
```

## Requirements

- Node.js **20.19 or newer**
- npm (the repo uses npm workspaces and a single root `package-lock.json`)

## Installation

```powershell
npm install
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env.local
```

Both apps depend on `shared` through `file:../shared`, so each can also be installed on its own:

```powershell
npm install --prefix frontend
npm install --prefix backend
```

## Local development

```powershell
npm run dev            # frontend + backend together
npm run dev:frontend   # web only
npm run dev:backend    # signaling only
```

- Frontend: `http://localhost:3000` (Next.js picks the next free port if 3000 is busy)
- Backend: `http://localhost:4000` (`PORT` in `backend/.env`)
- Health check: `http://localhost:4000/health`

`NEXT_PUBLIC_SOCKET_URL` must point at the backend origin. If the frontend ends up on a different port than `WEB_ORIGINS` allows, add that origin to `backend/.env`.

### Other scripts

```powershell
npm run build            # backend bundle + frontend production build
npm run build:frontend
npm run build:backend
npm run typecheck
npm run typecheck:frontend
npm run typecheck:backend
npm run lint
npm test
npm run start:backend
```

## Configuration

### Frontend (`frontend/.env.local`, Vercel env vars)

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | Public URL of the web app, used for canonical metadata. |
| `NEXT_PUBLIC_SOCKET_URL` | Yes* | Backend origin for Socket.IO (no trailing slash). |
| `NEXT_PUBLIC_API_URL` | No | Backend HTTP origin. Defaults to `NEXT_PUBLIC_SOCKET_URL`. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | No | Contact address shown on policy pages. |
| `NEXT_PUBLIC_ICE_TRANSPORT_POLICY` | No | `relay` forces media through TURN. |

\* Leave `NEXT_PUBLIC_SOCKET_URL` empty only when `/socket.io` and `/rtc-config` are reverse-proxied on the web origin. Only `NEXT_PUBLIC_*` values reach the browser - never put secrets there.

### Backend (`backend/.env`, Render env vars)

| Variable | Default | Description |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`, `test`, or `production`. |
| `PORT` | `4000` | HTTP/WebSocket port (Render provides it). |
| `HOST` | `0.0.0.0` | Interface to bind. |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, or `error`. |
| `WEB_ORIGINS` | `http://localhost:3000` | Comma-separated allowed browser origins (CORS + Socket.IO). |
| `TRUST_PROXY` | `false` | `true` behind Render/nginx so client IPs are read correctly. |
| `STUN_URLS` | Google + Cloudflare STUN | Comma-separated STUN URLs. |
| `TURN_URLS` | empty | Comma-separated TURN URLs. |
| `TURN_USERNAME` / `TURN_CREDENTIAL` | empty | Static TURN credentials (local development only). |
| `TURN_SECRET` | empty | Coturn REST shared secret (preferred in production). |
| `TURN_TTL_SECONDS` | `3600` | Lifetime of generated TURN credentials. |
| `MODERATION_TOKEN` | empty | Bearer token for `GET /internal/reports`. Minimum 16 chars. |
| `CONNECTION_RATE_LIMIT_PER_MINUTE` | `20` | New connections per hashed IP per minute. |
| `MAX_CONNECTIONS_PER_IP` | `5` | Concurrent connections per hashed IP. |
| `SESSION_STALE_MS` | `90000` | Heartbeat staleness threshold. |
| `MAX_QUEUE_SIZE` | `10000` | Total queued users across both modes. |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | empty | Enables report persistence when both are set. |
| `SUPABASE_REPORTS_TABLE` | `reports` | Reports table name. |

Never expose `SUPABASE_SERVICE_ROLE_KEY`, `TURN_SECRET`, or `MODERATION_TOKEN` to the browser.

## Backend HTTP API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/health` | Health + uptime + connection stats (`/healthz` is an alias). |
| GET | `/rtc-config` | STUN/TURN ICE servers (short-lived TURN credentials). |
| GET | `/internal/reports?limit=50` | Stored abuse reports. Requires `Authorization: Bearer <MODERATION_TOKEN>`. |
| - | `/socket.io` | Socket.IO endpoint (WebSocket with polling fallback). |

## Socket.IO protocol

The typed contract lives in `shared/src/types.ts` and is validated with Zod in `shared/src/schemas.ts`.

Client → server: `queue:join`, `queue:leave`, `match:skip`, `match:leave`, `match:block`, `report:user`, `rtc:offer`, `rtc:answer`, `rtc:ice`, `chat:message`, `chat:typing`, `game:event`, `session:heartbeat`.

Server → client: `match:found`, `peer:left`, `rtc:offer`, `rtc:answer`, `rtc:ice`, `chat:message`, `chat:typing`, `game:event`, `session:warning`.

The server only relays signaling, chat, and game events between two matched sockets. Payload sizes, event shapes, and rates are validated.

## WebRTC architecture

1. Both browsers connect to the backend over Socket.IO.
2. After matching, the initiator sends an SDP offer through the server; the peer answers; both exchange ICE candidates.
3. The server relays signaling only - media flows peer-to-peer (or through TURN), encrypted with DTLS-SRTP.
4. ICE servers come from `/rtc-config`. Static TURN credentials and `TURN_SECRET` stay on the backend; generated credentials are short-lived.
5. Media and text are independent: a connected socket does not mean a connected video call. The UI tracks chat connection, match phase, and call status separately (`connecting`, `connected`, `disconnected`, `failed`).

WebRTC can reveal network-level IP information to a peer unless relay mode is forced. Set `NEXT_PUBLIC_ICE_TRANSPORT_POLICY=relay` and configure TURN to hide direct paths.

## Multiplayer games

Games run inside an active match: Tic-Tac-Toe, Rock Paper Scissors, Draw & Guess, and Would You Rather. Game events are relayed through the backend and applied with a deterministic reducer on both clients, so both sides stay in sync. Chess is not implemented yet.

## Matching

- Video and text queues are separate.
- The longest-waiting compatible user is matched first.
- A session cannot match itself, and two tabs sharing a client token cannot match each other.
- Language and country filters are strict; gender preferences are mutual.
- Blocks are stored in memory by hashed client token.
- Sessions send a heartbeat every 20 seconds; stale sessions are removed and peers notified.

## Privacy and security notes

- HTTPS/WSS, Helmet, restrictive browser permissions, and strict payload validation are enabled.
- Peer socket IDs are never exposed; display aliases are random.
- No account or profile is created. A random pseudonymous client token lives in browser storage.
- The service does not record or store video, audio, or chat transcripts.
- Report and block actions are abuse controls, not a guarantee of safety.
- The service is open to everyone; younger users should use it with a parent or guardian.

## Testing

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

The backend suite covers matching, filters, blocks, signaling isolation, chat and game relay, rate limits, disconnects, reports, and the moderation endpoint.

## Deployment

- **Frontend → Vercel**: Root Directory `frontend`, framework Next.js, install `npm install`, build `npm run build`.
- **Backend → Render**: Root Directory `backend`, build `npm install && npm run build`, start `npm start`, health check `/health`.
- Set `WEB_ORIGINS` on the backend to the exact Vercel origin, and `NEXT_PUBLIC_SOCKET_URL` on the frontend to the Render origin.
- TURN is required for reliable video in production.

Full instructions: [docs/deployment.md](docs/deployment.md). Docker: `docker build -f backend/Dockerfile -t omgtv-signal .`
