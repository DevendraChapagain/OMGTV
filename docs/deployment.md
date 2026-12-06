# Deployment

OMGTV has two deployable pieces:

1. The Next.js web app in `apps/web`.
2. The Socket.IO signaling server in `apps/server`.

The web app is static-friendly and can run on Vercel. The signaling server needs a long-lived Node process with WebSocket support. Serverless functions are not a good fit for Socket.IO matchmaking.

## 1. Signaling server

### Node host (Railway, Render, Fly.io, VPS)

Build command:

```bash
npm ci
npm run build --workspace @omgtv/server
```

Start command:

```bash
node apps/server/dist/index.js
```

Health check:

```text
GET /healthz
```

Set the environment variables from `apps/server/.env.example`. At minimum:

```dotenv
NODE_ENV=production
PORT=4000
WEB_ORIGINS=https://your-web-domain.example
TRUST_PROXY=true
STUN_URLS=stun:stun.l.google.com:19302,stun:stun.cloudflare.com:3478
TURN_URLS=turn:turn.example.com:3478?transport=udp,turn:turn.example.com:3478?transport=tcp,turns:turn.example.com:5349?transport=tcp
TURN_SECRET=replace-with-a-long-random-secret
MODERATION_TOKEN=replace-with-a-long-random-token
```

Only set `TRUST_PROXY=true` when a trusted proxy sits in front of the server and supplies forwarded client IPs.

### Docker

From the repository root:

```bash
docker build -f apps/server/Dockerfile -t omgtv-signal .
docker run --env-file apps/server/.env -p 4000:4000 omgtv-signal
```

### Scaling

Matchmaking, sessions, blocks, rate limits, and in-memory reports are process-local. Run one signaling instance. If you need horizontal scaling, add a shared Socket.IO adapter (for example Redis) and move matchmaking, blocks, and risk state to shared storage. That work is not included.

## 2. Web app on Vercel

- Import the repository into Vercel.
- Set the project root to the repository root.
- Set the framework preset to Next.js.
- Set the app directory to `apps/web` if your Vercel project settings require it.
- Build command: `npm run build --workspace @omgtv/web`
- Install command: `npm ci`
- Output directory: leave the Next.js default.

Environment variables:

```dotenv
NEXT_PUBLIC_SIGNALING_URL=https://signal.your-domain.example
NEXT_PUBLIC_SITE_URL=https://your-web-domain.example
NEXT_PUBLIC_CONTACT_EMAIL=safety@your-domain.example
NEXT_PUBLIC_ICE_TRANSPORT_POLICY=
```

If you leave `NEXT_PUBLIC_SIGNALING_URL` empty, the browser will use the web origin. In that case, reverse-proxy both `/socket.io` and `/rtc-config` to the signaling server.

## 3. Reverse proxy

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
3. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on the signaling server.
4. Keep the service role key server-side only.

Reports contain the report reason, optional details, mode, timestamp, and pseudonymous session references. They never contain chat transcripts.

## 6. Production checklist

- [ ] HTTPS and WSS enabled for web and signaling.
- [ ] `WEB_ORIGINS` contains only real production origins.
- [ ] TURN configured and tested outside localhost.
- [ ] `MODERATION_TOKEN` set to a long random value.
- [ ] Supabase table created and RLS locked down if reports are persisted.
- [ ] Health checks and restart policy configured.
- [ ] Log aggregation configured without logging message contents or secrets.
- [ ] Privacy, terms, and guidelines pages updated with the operator’s contact details.
- [ ] Manual camera/mic tests completed on desktop and mobile.
- [ ] Load and abuse testing completed for the expected audience.
