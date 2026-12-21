# Spaghetti Rec API Lab

A clean-slate, independently written Rec Room-inspired API explorer and starter. RecFlare and its references are removed from this project.

## Deploy with Cloudflare Pages
1. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
2. Select this repository.
3. Framework preset: None.
4. Build command: leave blank.
5. Build output directory: /.
6. Save and deploy.

Static website: `index.html`. API: Cloudflare Pages Function at `functions/api/[[path]].js`. No build step, package installation, database, secrets, or local Wrangler command is required for this starter.

## Implemented
- GET /api/v1/status
- GET /api/v1/catalog

Other listed routes are planned and return HTTP 501. They are documented, not functional yet. A complete backend still requires secure authentication, authorization, persistent storage, validation, rate limiting, tests, and real-time networking for multiplayer.

These are independent proposed API designs, not a claim of compatibility with Rec Room's private APIs. Unofficial fan project; not affiliated with Rec Room Inc.
