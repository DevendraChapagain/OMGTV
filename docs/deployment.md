# Deployment

OMGTV has two independently deployable pieces:

1. The Next.js web app in `frontend` (deploy to Vercel).
2. The Socket.IO signaling server in `backend` (deploy to Render or any long-lived Node host).

The web app is static-friendly. The signaling server needs a long-lived Node process with WebSocket support. Serverless functions are not a good fit for Socket.IO matchmaking.

`shared` is a workspace package consumed by both apps. The whole repository is checked out in both deployments; each app installs its own dependencies from its root directory.

Both deployments target **Node.js 22 LTS**. The root and workspace `package.json` files declare `node >= 22`, `render.yaml` sets `NODE_VERSION=22`, and `backend/Dockerfile` uses `node:22-bookworm-slim`.

## 1. Frontend on Vercel

| Setting | Value |
| --- | --- |
| Root Directory | `frontend` |
| Framework Preset | Next.js |
| Node.js Version | 22.x (Project Settings) |
| Build Command | `npm run build` |
| Install Command | `npm install` |
| Output Directory | `.next` (default) |

Environment variables (Project Settings → Environment Variables):

```dotenv
NEXT_PUBLIC_SITE_URL=https://your-web-domain.example
NEXT_PUBLIC_SOCKET_URL=https://your-backend.onrender.com
NEXT_PUBLIC_API_URL=https://your-backend.onrender.com
NEXT_PUBLIC_CONTACT_EMAIL=safety@your-domain.example
NEXT_PUBLIC_ICE_TRANSPORT_POLICY=
```

- `NEXT_PUBLIC_SOCKET_URL` is the backend origin (no trailing slash).
- Leave `NEXT_PUBLIC_SOCKET_URL` empty only if you reverse-proxy `/socket.io` and `/rtc-config` on the Vercel domain.
- Never put backend secrets in `NEXT_PUBLIC_*` variables.
- Do not run Socket.IO on Vercel: the backend must be the Render service.
- Set the variables per Vercel environment (Production, Preview, Development) and redeploy after any change: `NEXT_PUBLIC_*` values are inlined during `next build`.

## 2. Backend on Render

Create a **Web Service** from the repository:

| Setting | Value |
| --- | --- |
| Root Directory | `backend` |
| Runtime | Node 22 (`NODE_VERSION=22`) |
| Build Command | `npm install --include=dev && npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/health` |

The server binds `HOST` (default `0.0.0.0`) and `PORT` (Render injects it).

No `.env` file is needed in production: the server only loads `backend/.env` if it exists (for local development), and process environment variables always take precedence.

Environment variables:

```dotenv
NODE_ENV=production
WEB_ORIGINS=https://your-frontend.vercel.app
TRUST_PROXY=true
STUN_URLS=stun:stun.l.google.com:19302,stun:stun.cloudflare.com:3478
TURN_URLS=turn:turn.example.com:3478?transport=udp,turn:turn.example.com:3478?transport=tcp,turns:turn.example.com:5349?transport=tcp
TURN_SECRET=replace-with-a-long-random-secret
MODERATION_TOKEN=replace-with-a-long-random-token
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=replace-with-service-role-key
SUPABASE_REPORTS_TABLE=reports
```

- `WEB_ORIGINS` is the CORS/Socket.IO allowlist. Include every frontend origin, comma-separated.
- Only set `TRUST_PROXY=true` when Render's proxy supplies forwarded client IPs (it does on Render).
- TURN credentials are generated on the backend and never exposed as permanent secrets.

Health check:

```text
GET /health
```

`/healthz` is kept as an alias.

A `render.yaml` blueprint is included at the repository root.

### Docker alternative

From the repository root:

```bash
docker build -f backend/Dockerfile -t omgtv-signal .
docker run --env-file backend/.env -p 4000:4000 omgtv-signal
```

### Scaling

Matchmaking, sessions, blocks, rate limits, and in-memory reports are process-local. Run one signaling instance. For horizontal scaling, add a shared Socket.IO adapter (for example Redis) and move matchmaking, blocks, and risk state to shared storage. That work is not included.

## 3. Reverse proxy (optional)

Example nginx location blocks for a same-origin deployment:

```nginx
location /socket.io/ {
    proxy_pass http://127.0.0.1:4000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 120s;
}

location /rtc-config {
    proxy_pass http://127.0.0.1:4000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

Keep `/internal/reports` private. Do not proxy it publicly unless you add your own access control in front of it.

## 4. TURN

TURN is required for reliable video on many networks. Follow [coturn.md](coturn.md).

Recommended production settings:

- Use `TURN_SECRET` with Coturn `use-auth-secret`; avoid long-lived static credentials.
- Open UDP/TCP 3478, TCP 5349, and the configured relay UDP port range.
- Use a public hostname with a valid TLS certificate for `turns:`.
- Test from a mobile network and a corporate network, not only localhost.
- If privacy from network-level IP exposure is required, set `NEXT_PUBLIC_ICE_TRANSPORT_POLICY=relay`.

## 5. Supabase reports

1. Create a Supabase project.
2. Run [supabase.sql](supabase.sql) in the SQL editor.
3. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the backend.

Reports contain the report reason, optional details, mode, timestamp, and pseudonymous session references. They never contain chat transcripts.

## 6. Production checklist

- [ ] HTTPS and WSS enabled for web and signaling.
- [ ] `WEB_ORIGINS` contains only real production origins.
- [ ] `NEXT_PUBLIC_SOCKET_URL` points at the deployed backend.
- [ ] TURN configured and tested outside localhost.
- [ ] `MODERATION_TOKEN` set to a long random value.
- [ ] Supabase table created and RLS locked down if reports are persisted.
- [ ] Health checks and restart policy configured (`/health`).
- [ ] Log aggregation configured without logging message contents or secrets.
- [ ] Privacy, terms, and guidelines pages updated with the operator's contact details.
- [ ] Manual camera/mic tests completed on desktop and mobile.
- [ ] Load and abuse testing completed for the expected audience.
