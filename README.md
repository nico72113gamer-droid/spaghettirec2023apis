# Spaghetti Rec 2023 API

A lightweight Cloudflare Worker API proxy for the Spaghetti Rec 2023 revival.

**Upstream server:** https://spaghrec2023.nico72113gamer.workers.dev/

The proxy forwards requests to that fixed server, including the HTTP method, URL path, query string, request headers, and request body. It also adds permissive CORS headers so browser-based clients can call this API.

## Deploy without using `wrangler deploy`

### Option A — Cloudflare dashboard + GitHub (recommended)

1. Open the [Cloudflare dashboard](https://dash.cloudflare.com/) and go to **Workers & Pages**.
2. Choose **Create application** and select the GitHub option.
3. Connect GitHub if prompted, then select `nico72113gamer-droid/spaghettirec2023apis`.
4. Set the Worker name to **`spaghettirec2023-api`** (it must match `wrangler.toml`).
5. Select **Save and Deploy**.
6. Cloudflare will build and deploy the Worker. Future commits pushed to `main` will trigger automatic deployments.

No local Wrangler installation or `wrangler deploy` command is needed. Cloudflare's Git integration handles deployments from the dashboard.

### Option B — Paste into the dashboard

1. In **Workers & Pages**, choose **Create application** → **Create Worker**.
2. Name it `spaghettirec2023-api` and create/deploy the starter Worker.
3. Open **Edit code**, replace the starter code with all the contents of `src/index.js`, and select **Deploy**.

## API usage

After deploying, your API base URL will look like:

```text
https://spaghettirec2023-api.<your-subdomain>.workers.dev
```

The proxy preserves the path and query string when forwarding to the upstream server.

Examples (replace the base URL with your deployed Worker URL):

```bash
# Forward a GET request
curl "https://YOUR-API-URL.example.workers.dev/"

# Forward a POST request with JSON data
curl -X POST "https://YOUR-API-URL.example.workers.dev/" \
  -H "Content-Type: application/json" \
  -d '{"example":"data"}'

# Forward a request to another upstream route
curl "https://YOUR-API-URL.example.workers.dev/api/example?test=1"
```

### Proxy status

`GET /__proxy_status` returns a local status response and does not contact the upstream server.

## Important notes

- This is a **proxy**, not a replacement implementation of Rec Room's original 2023 backend. The upstream Worker must already implement the routes and data formats your game/client expects.
- The upstream URL is fixed in `src/index.js`; callers cannot choose another destination.
- Requests other than CORS preflight and `/__proxy_status` are forwarded to the upstream server. Upstream responses (including error status codes) are returned to the caller.
- CORS is open (`*`) for ease of use by revival clients. This does not provide authentication or protect private game data. Add authentication/rate limiting before exposing sensitive endpoints publicly.
- Do not send passwords, account secrets, or other private credentials until you have confirmed the upstream server's security and authentication behavior.
