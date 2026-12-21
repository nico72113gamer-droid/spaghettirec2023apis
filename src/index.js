const UPSTREAM = "https://spaghrec2023.nico72113gamer.workers.dev";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Expose-Headers": "*",
  "Access-Control-Max-Age": "86400",
};

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
]);

function addCors(headers) {
  for (const [name, value] of Object.entries(CORS_HEADERS)) {
    headers.set(name, value);
  }
  return headers;
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: addCors(new Headers({ "Content-Type": "application/json; charset=utf-8" })),
  });
}

export default {
  async fetch(request) {
    const incoming = new URL(request.url);

    // Lightweight local status endpoint; all other paths are forwarded.
    if (incoming.pathname === "/__proxy_status") {
      return json({
        ok: true,
        service: "Spaghetti Rec 2023 API",
        proxy: "online",
        upstream: UPSTREAM,
      });
    }

    // Browser CORS preflight is answered by this proxy.
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: addCors(new Headers()),
      });
    }

    // Keep the destination fixed. Only copy the incoming path and query string.
    const destination = new URL(UPSTREAM);
    destination.pathname = incoming.pathname;
    destination.search = incoming.search;

    const headers = new Headers(request.headers);
    for (const name of HOP_BY_HOP_HEADERS) headers.delete(name);
    headers.set("X-Forwarded-Host", incoming.host);
    headers.set("X-Forwarded-Proto", incoming.protocol.replace(":", ""));

    const init = {
      method: request.method,
      headers,
      redirect: "manual",
    };

    // GET and HEAD requests must not include a body.
    if (request.method !== "GET" && request.method !== "HEAD") {
      init.body = request.body;
    }

    try {
      const upstreamResponse = await fetch(destination.toString(), init);
      const responseHeaders = new Headers(upstreamResponse.headers);
      for (const name of HOP_BY_HOP_HEADERS) responseHeaders.delete(name);
      addCors(responseHeaders);
      responseHeaders.set("X-Spaghetti-Rec-API-Proxy", "1");

      return new Response(upstreamResponse.body, {
        status: upstreamResponse.status,
        statusText: upstreamResponse.statusText,
        headers: responseHeaders,
      });
    } catch (error) {
      return json({
        ok: false,
        error: "The upstream server could not be reached.",
        detail: error instanceof Error ? error.message : "Unknown network error",
        upstream: UPSTREAM,
      }, 502);
    }
  },
};
