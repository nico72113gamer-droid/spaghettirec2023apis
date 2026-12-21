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

The complete server source is in `recflare-server/`.

## Deploy from GitHub without running Wrangler yourself

A GitHub Actions workflow has been added at `.github/workflows/deploy-cloudflare.yml`. You do **not** need to install Wrangler or type `wrangler deploy` on your PC.

1. In Cloudflare, create the resources listed in the upstream deployment guide: a D1 database named `recflare`, KV namespaces `RECFLARE_MATCH_PRESENCE` and `RECFLARE_PLAYER_SETTINGS`, a Workers Secrets Store, and R2 buckets `recflare-cdn` and `recflare-img`.
2. Create a Cloudflare API token with permission to manage Workers, D1, KV, R2, and the required account resources. Copy your Cloudflare Account ID.
3. In GitHub, open this repository → **Settings → Secrets and variables → Actions**.
4. Add these **repository secrets**:
   - `CLOUDFLARE_API_TOKEN` — your Cloudflare API token.
   - `CLOUDFLARE_ACCOUNT_ID` — your Cloudflare account ID.
5. Add these **repository variables**:
   - `RECFLARE_DOMAIN` — a domain/zone you control, such as `rec.example.com` (replace with your own).
   - `RECFLARE_D1` — the D1 database ID.
   - `RECFLARE_KV` — compact JSON containing both KV namespace IDs, e.g. `{"RECFLARE_MATCH_PRESENCE":"id1","RECFLARE_PLAYER_SETTINGS":"id2"}`.
   - `RECFLARE_SECRETS_STORE` — the Workers Secrets Store ID.
6. In the Cloudflare Secrets Store, create the secrets required by the upstream guide. At minimum, configure the shared `JWT_SECRET`, `META_APP_SECRET` (a placeholder is accepted if you do not use Meta sign-in), and `CLOUD_BUILD_KEY` (use `off` if you do not run a cloud-build host). Do not put secret values in GitHub variables or commit them to this repository.
7. Open the GitHub **Actions** tab, choose **Deploy RecFlare to Cloudflare**, click **Run workflow**, and run it from `main`.

The workflow checks out the RecFlare submodule, installs its dependencies, applies database migrations, and deploys all configured Workers. Deployment runs in GitHub's hosted environment. The upstream deployment scripts use Wrangler internally, but **you do not run Wrangler commands locally**.

### Important prerequisites

- This is a multi-Worker deployment. The workflow cannot create or guess your Cloudflare account, domain, resource IDs, or secret values.
- Configure the Cloudflare resources and secrets before running the workflow. The upstream guide lists every required binding and secret: https://github.com/recflare/server/blob/main/DEPLOYING.md
- Email sending, Turnstile, Meta sign-in, Photon Realtime/Voice/Chat, and Tachyon voice services have additional optional or feature-specific setup steps. Multiplayer/voice will not work until you configure compatible services and IDs.
- Use a domain you control. The supplied `spaghrec2023.nico72113gamer.workers.dev` address is not a substitute for the full set of service hostnames and service discovery configured by RecFlare.

## What the backend provides

RecFlare implements a collection of backend services for compatible clients, including authentication, accounts, game API, rooms, matchmaking, economy, chat, notifications, social features and supporting web/storage services. Some Rec Room services remain stubs or unimplemented; see upstream `SERVICES.md` for the exact status.

## Cross-platform clients

The backend targets the compatible 2023 client build `20230414`. PC, Quest, and mobile clients must each be compatible and configured to use your revival's service discovery and multiplayer endpoints. Backend deployment alone does not patch the game clients or guarantee that every platform can connect.

## Security

- Never commit Cloudflare API tokens, JWT signing keys, passwords, or Photon credentials.
- Keep the Cloudflare API token scoped to the account resources needed for deployment.
- This is an unofficial fan revival. Use only client builds and assets you are authorized to use.
