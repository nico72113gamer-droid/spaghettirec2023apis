# Spaghetti Rec 2023 Revival Backend

This repository tracks the open-source **RecFlare server** as a Git submodule. RecFlare is a clean-room implementation of RecNet for compatible 2023 Rec Room clients.

- Upstream server source: https://github.com/recflare/server
- Upstream license: MIT (see the upstream `LICENSE`)
- Target 2023 client build: `20230414`
- This is an unofficial fan project and is not affiliated with Rec Room Inc.

## Get the complete server source

Clone this repository with its submodule:

```bash
git clone --recurse-submodules https://github.com/nico72113gamer-droid/spaghettirec2023apis.git
```

If you already cloned it without submodules:

```bash
git submodule update --init --recursive
```

The complete server source will be in `recflare-server/`. The submodule tracks the upstream RecFlare server commit recorded in this repository. Read `recflare-server/README.md`, `recflare-server/SERVICES.md`, and `recflare-server/DEPLOYING.md` before deploying.

## What the backend provides

RecFlare is a multi-Worker backend, not a single API script. Its services cover authentication, accounts, game API, rooms, matchmaking, economy, chat, notifications, friends/social and supporting web/storage services. Each service is deployed independently and shares Cloudflare infrastructure.

## Cloudflare deployment — important limitation

**This cannot be deployed by uploading one file or by creating one Worker.** The upstream project currently documents a multi-service deployment that uses Node.js 24, pnpm, Bun, Wrangler, a Cloudflare zone/domain you control, and Cloudflare resources (D1, KV, R2, a Secrets Store, and Durable Objects). The 2023 multiplayer experience also needs a Photon Realtime and Photon Voice account or compatible self-hosted Photon service.

You asked to deploy without personally running `wrangler deploy`. Cloudflare's dashboard can be used to connect GitHub and manage Workers, but it does not remove the upstream project's multi-worker infrastructure setup or automatically create its databases, namespaces, secrets, routing, and Photon services. The upstream deployment guide currently uses the Wrangler CLI for provisioning, migrations, and deploying all workers. Do not assume a single dashboard deployment will install the whole backend.

Follow the upstream deployment guide exactly: https://github.com/recflare/server/blob/main/DEPLOYING.md

### Your existing Worker URL

You supplied:

`https://spaghrec2023.nico72113gamer.workers.dev/`

That is one Worker hostname. RecFlare advertises multiple service hostnames through its name-server service; the supplied URL alone cannot host every service or replace the required service routing. Keep it only if you intentionally configure it as one service or a front door after the full deployment is designed. Do not point all RecFlare service discovery entries at the same URL without configuring compatible path routing.

## Cross-platform clients

The backend targets the compatible 2023 client build `20230414`; clients must be patched/configured to use your own service discovery and multiplayer endpoints. PC and Quest client setup are separate projects/instructions. A mobile client is **not guaranteed** by the backend alone: its build must be compatible and must have a platform-specific endpoint patch. Do not promise PC/mobile/Quest cross-play until each client has been tested against the same backend and Photon configuration.

## What is and is not included here

- Included: a pinned link to the complete upstream server source and these project-specific deployment notes.
- Not included: a deployed server, Cloudflare account resources, domain ownership, Photon credentials, modified game binaries, or a verified mobile client.
- Never commit API keys, JWT signing secrets, passwords, or Cloudflare tokens to GitHub.

## Next setup requirements

1. A domain/zone in your Cloudflare account for service hostnames.
2. Cloudflare D1, KV, R2, Secrets Store, and Worker resources as specified upstream.
3. A shared JWT signing secret and required service secrets.
4. Photon Realtime and Voice credentials or a compatible self-hosted Photon server for 2023 multiplayer.
5. Compatible patched clients configured for your deployed name-server/service URLs.
6. End-to-end tests from PC, Quest, and (if available) a compatible mobile build.
