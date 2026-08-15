// Wave Forge Proxy — 1:1 passthrough reverse proxy that strips X-Frame-Options / CSP
// so build-wave-forge.base44.app can be embedded in Wave OS via iframe.
// No path rewriting, no script injection, no prefix.

const TARGET_ORIGIN = process.env.TARGET_ORIGIN || "https://build-wave-forge.base44.app";
const PORT = process.env.PORT || 8080;

const STRIP_HEADERS = new Set([
  "x-frame-options",
  "content-security-policy",
  "content-security-policy-report-only",
]);

Deno.serve({ port: Number(PORT) }, async (req) => {
  const url = new URL(req.url);
  const targetUrl = TARGET_ORIGIN + url.pathname + url.search;

  const fwdHeaders = new Headers(req.headers);
  fwdHeaders.delete("host");
  fwdHeaders.set("host", new URL(TARGET_ORIGIN).host);

  let body = undefined;
  if (req.method !== "GET" && req.method !== "HEAD") {
    body = await req.arrayBuffer();
  }

  let upstream;
  try {
    upstream = await fetch(targetUrl, {
      method: req.method,
      headers: fwdHeaders,
      body,
      redirect: "manual",
    });
  } catch (e) {
    return new Response("Upstream fetch failed: " + e.message, { status: 502 });
  }

  const respHeaders = new Headers();
  for (const [key, value] of upstream.headers.entries()) {
    if (STRIP_HEADERS.has(key.toLowerCase())) continue;
    respHeaders.set(key, value);
  }

  const buf = await upstream.arrayBuffer();
  return new Response(buf, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: respHeaders,
  });
});

console.log("Wave Forge proxy listening on :" + PORT + " -> " + TARGET_ORIGIN);
