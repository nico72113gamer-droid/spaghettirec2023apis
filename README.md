# Spaghetti Rec API

Cloudflare Pages Functions API with D1 persistence, plus an independent Rec.net-inspired community website.

## Deploy the API (Cloudflare Pages)
1. Create a D1 database in Cloudflare Dashboard → Storage & databases → D1.
2. Open the database Console and run the complete contents of `schema.sql`.
3. In the Pages project settings, add a D1 database binding named **DB** and select that database.
4. Deploy this repository as Cloudflare Pages. Framework: None; build command blank; output directory `/`.
5. The API is available under `/api/v1/*`; the API Lab is the root `index.html`.

## Deploy the website
Deploy `spaghettirec2023web` as a separate Cloudflare Pages project (framework None, blank build command, output directory `/`). It calls the API at its own origin by default. To use a separately hosted API, change the `API` constant in its `index.html` to the API origin plus `/api/v1`, and configure CORS for that origin in the API function.

## Implemented API
- Status and catalog
- Account registration/login/logout (passwords hashed with Web Crypto; bearer sessions)
- Current account, public player search, profile updates
- Room listing and authenticated room creation
- Friend requests and accepted-friend listing (acceptance/admin flow is not yet exposed)
- One active community poll with one vote per account and aggregate results
- Challenge and store demo catalogs
- Registered-player count

## Limitations
This is an early community backend, not Rec Room compatibility. Online-player count is currently 0 because presence/heartbeat tracking is not implemented. Store purchases, currency, challenge completion, clubs, events, room matchmaking, voice, and real-time multiplayer are not implemented. Add rate limiting, email/account recovery, stronger password hashing (PBKDF2/Argon2 via a suitable service), moderation, and production security review before public launch. Never use this for sensitive passwords.
