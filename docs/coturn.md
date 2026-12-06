# Coturn setup

STUN helps browsers discover a network path. TURN relays encrypted media when a direct peer-to-peer connection is impossible. Production video chat should have TURN.

## Install

On Debian/Ubuntu:

```bash
sudo apt update
sudo apt install coturn
sudo systemctl enable coturn
```

Enable the daemon by setting `TURN_SERVER_ENABLED=true` in `/etc/default/coturn` where required by your distribution.

## turnserver.conf

```conf
listening-port=3478
tls-listening-port=5349

fingerprint
lt-cred-mech
use-auth-secret
static-auth-secret=REPLACE_WITH_TURN_SECRET
realm=turn.example.com

external-ip=203.0.113.10
min-port=49160
max-port=49200

no-multicast-peers
no-cli

cert=/etc/letsencrypt/live/turn.example.com/fullchain.pem
pkey=/etc/letsencrypt/live/turn.example.com/privkey.pem
```

Notes:

- `static-auth-secret` must match the signaling server’s `TURN_SECRET`.
- Replace `realm`, `external-ip`, and certificate paths with your own values.
- Keep the relay port range open in the firewall and align it with your provider’s security groups.

## Firewall

Allow:

- `3478/udp` and `3478/tcp`
- `5349/tcp`
- `49160-49200/udp` (or your configured relay range)

## Signaling server

```dotenv
TURN_URLS=turn:turn.example.com:3478?transport=udp,turn:turn.example.com:3478?transport=tcp,turns:turn.example.com:5349?transport=tcp
TURN_SECRET=REPLACE_WITH_TURN_SECRET
TURN_TTL_SECONDS=3600
```

Leave `TURN_USERNAME` and `TURN_CREDENTIAL` empty when using `TURN_SECRET`. The signaling server generates short-lived Coturn REST credentials and returns them from `/rtc-config`.

## Verify

Use the Trickle ICE test page from a browser on the target network and confirm that a `relay` candidate is produced. Then test OMGTV video from:

- The same machine
- A different network
- A mobile network
- A restrictive corporate or school network

If only `host` and `srflx` candidates appear, TURN is not reachable or the credentials are wrong.

## Privacy mode

By default, WebRTC tries a direct peer-to-peer connection first. Set:

```dotenv
NEXT_PUBLIC_ICE_TRANSPORT_POLICY=relay
```

in the web environment to force all media through TURN. This reduces direct network exposure but uses more relay bandwidth and requires working TURN.
