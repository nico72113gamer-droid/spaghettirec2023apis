# Spaghetti Rec 2023 API

A Cloudflare Pages Functions + D1 implementation and API Explorer for the Spaghetti Rec 2023 community server. This is an independent compatibility implementation; it is not an official Rec Room service and does not contain proprietary server code.

## Deploy on Cloudflare Pages (no Wrangler)

1. In Cloudflare Dashboard, choose **Workers & Pages → Create → Pages → Connect to Git** and select this repository.
2. Choose **None** for framework preset, leave the build command empty, and set **Build output directory** to `/` (repository root).
3. Create a D1 database. In Pages → Settings → Functions → D1 database bindings, bind it with the variable name **DB**.
4. In the D1 console, execute the complete `schema.sql` file.
5. Add the environment variable `MAIN_SERVER` with value `https://spaghrec2023.nico72113gamer.workers.dev` (the code has this default if omitted).
6. Save and deploy. No Wrangler CLI or wrangler.toml is required.

The API Explorer is served at the Pages project root. The Functions are deployed automatically by Pages. The OAuth token route is an explicit Pages Function at `/connect/token` (it is outside the `/api/*` catch-all), and the service-discovery document advertises the correct `/connect/` and `/api/accounts/` paths. No `wrangler deploy` command is used or required.

## Main server

Configured main server: https://spaghrec2023.nico72113gamer.workers.dev/

The Pages app provides API routes on its own Pages origin. Service discovery advertises the configured main server as the upstream/main host and reports the Pages API origin for this implementation. If you want clients to send every API request to the main Worker, that Worker must proxy those paths to this Pages project; setting MAIN_SERVER alone does not install code into or modify the separately deployed Worker.

## Automatically approved connections

- `POST /api/v1/device/connect` creates a guest account and bearer session for a new device, or reuses its existing device account.
- `POST /api/v1/auth/register` and `POST /api/v1/auth/login` create/sign in regular accounts.
- Guest device connection is automatically accepted; it does not bypass credentials for an existing regular account.
- Device IDs are pseudonymous client-provided identifiers. Do not use them as proof of a real-world identity.

## Routes

The interactive API Explorer lists the implemented routes and lets you send requests. Key routes:
- `GET /api/v1/status`, `GET /api/v1/catalog`
- `POST /api/v1/device/connect`
- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`
- `GET /api/v1/me`, `GET/PATCH /api/v1/players`
- `GET/POST /api/v1/rooms`
- `GET /api/v1/friends`, `POST /api/v1/friends/requests`
- `GET /api/v1/poll`, `POST /api/v1/poll/vote`
- `GET /api/v1/challenges`, `GET /api/v1/store`, `GET /api/v1/stats`
- `GET /api/versioncheck/v4`, `GET /api/config/v2`
- `POST /connect/token` (explicitly routed Pages Function), `GET /api/accounts/me`, `GET /api/avatar/v2`, `GET /api/equipment/v1/getUnlocked`

The Rec Room compatibility endpoints are best-effort starter contracts, not a verified byte-for-byte reproduction of every historical proprietary API. Client versions may require additional payload fields or service paths. The website marks the implemented routes.

## D1 and security

Run `schema.sql` once. Passwords use PBKDF2-SHA-256 with per-account salts; session tokens are stored as SHA-256 hashes. For public deployment, configure Cloudflare rate limiting/WAF, review moderation and privacy requirements, and add account recovery and operational monitoring. The guest device route is deliberately rate-limited by a basic D1 timestamp check, but an edge rate-limit rule is still recommended. No real-time multiplayer, voice, matchmaking, purchases, or official Rec Room services are claimed.
