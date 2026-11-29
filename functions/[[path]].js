const DESTINATION_URL = "https://avq18b6k8-wze9ueu82utkfbzak4a6g2s-mxz9z5k16749869eqq.pages.dev";

// Only Facebook's link-preview crawlers receive the metadata HTML.
const FACEBOOK_CRAWLERS = /facebookexternalhit|facebot/i;

function noStoreHeaders(extra = {}) {
  return {
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    "Pragma": "no-cache",
    "Expires": "0",
    "X-Content-Type-Options": "nosniff",
    ...extra
  };
}

export async function onRequest({ request, env }) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method Not Allowed", {
      status: 405,
      headers: noStoreHeaders({ "Allow": "GET, HEAD" })
    });
  }

  const userAgent = request.headers.get("user-agent") || "";

  // Facebook crawlers can fetch the HTML metadata and the real image assets.
  if (FACEBOOK_CRAWLERS.test(userAgent)) {
    const url = new URL(request.url);

    // Let Pages serve actual static files (preview.webp, favicon.webp, etc.).
    if (/\.[a-z0-9]{2,8}$/i.test(url.pathname)) {
      return env.ASSETS.fetch(request);
    }

    // For shared page URLs, serve the homepage containing Open Graph metadata.
    url.pathname = "/";
    url.search = "";
    url.hash = "";
    const assetRequest = new Request(url.toString(), request);
    const assetResponse = await env.ASSETS.fetch(assetRequest);

    const response = new Response(assetResponse.body, assetResponse);
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  // All other visitors and bots are redirected; no bot is blocked.
  // This is a server-side redirect and works with JavaScript enabled or disabled.
  return new Response(null, {
    status: 302,
    headers: noStoreHeaders({
      "Location": DESTINATION_URL
    })
  });
}
