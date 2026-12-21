# Spaghetti Rec API

Cloudflare Pages Functions API with D1 persistence, plus an independent Rec.net-inspired community website.

## Deploy the API (Cloudflare Pages)

1. In the Cloudflare dashboard, create a **D1 database**.
2. Open its Console and run the complete contents of `schema.sql`.
3. In the Pages project settings, open **Settings → Functions → D1 database bindings** (wording may vary), add a binding named **DB**, and select the database.
4. Deploy this repository as a **Cloudflare Pages** project. Use **None** as the framework preset, leave the build command blank, and set the build output directory to the repository root (the directory containing `index.html`).
5. Do not remove the `functions/` directory. Cloudflare Pages automatically discovers the existing Functions routes; no Wrangler configuration or separate server process is required.
6. After deployment, open the root URL for the API Lab and test `/api/v1/status`.

The existing `functions/api/[[path]].js` route continues to serve the original `/api/v1/*` endpoints and the added `/api/*` compatibility endpoints. The separate `functions/connect/token.js` file is required because `/connect/token` is outside the `/api/` path. Keep both files in the deployment.

## RecNet name server

The Cloudflare Pages Functions route `functions/2/index.js` implements the service-discovery endpoint at `GET /2/` (and `/2`). It returns a JSON service map for the 2023 client, pointing the main API and Accounts services to this deployment's `/api/` path and Auth to the deployment root. Configure the BepInEx RecNet NameServer Host to the deployed Pages origin so the plugin's `/2/` request reaches this route. The root `/` remains the API Lab website. This is a starter service map; services not implemented by this project are not made functional just by being listed.

## API endpoints

### Existing community API (preserved)
- `GET /api/v1/status`, `GET /api/v1/catalog`
- `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`
- `GET /api/v1/me`, `GET /api/v1/players`, `PATCH /api/v1/players`
- `GET /api/v1/rooms`, `POST /api/v1/rooms`
- `GET /api/v1/friends`, `POST /api/v1/friends/requests`
- `GET /api/v1/poll`, `POST /api/v1/poll/vote`
- `GET /api/v1/challenges`, `GET /api/v1/store`, `GET /api/v1/stats`

### Added 2023 client compatibility routes
- `GET /api/versioncheck/v4` (also accepts POST)
- `GET /api/config/v2`
- `POST /connect/token` (JSON or form-urlencoded credentials)
- `GET /api/accounts/me` (Bearer token required)
- `GET /api/avatar/v2` (Bearer token required)
- `GET /api/equipment/v1/getUnlocked` (Bearer token required)

These compatibility routes currently provide starter response schemas. They are not confirmed exact replicas of Rec Room's proprietary 2023 API contracts; client-specific payload fields or request formats may still need adjustment. Avatar and unlocked-equipment responses currently contain empty starter data. The token endpoint authenticates accounts created in this project's D1-backed account system.

## Deploy the website

Deploy `spaghettirec2023web` as a separate Cloudflare Pages project (framework None, blank build command, output directory set to the repository root). It calls the API at its own origin by default. To use a separately hosted API, change the `API` constant in its `index.html` to the API origin plus `/api/v1`, and configure CORS for that origin in the API function.

## Database and security notes

The D1 schema is in `schema.sql`. Keep the database binding name exactly `DB`. Password handling in this starter project uses SHA-256 and is not suitable for sensitive or production passwords. Before public launch, add a purpose-built password KDF, rate limiting, account recovery, moderation, and a production security review. Junior status is currently a placeholder false value; do not rely on it for age or safety decisions. Online-player presence, real-time multiplayer, store purchases, and other full game services are not implemented.
