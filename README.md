# wave-forge-proxy

1:1 passthrough reverse proxy for embedding Wave Forge (a Base44-hosted app at build-wave-forge.base44.app)
inside the Wave OS shell via iframe.

Base44 app hosting sends `X-Frame-Options: DENY` on every response, which blocks iframe embedding.
This proxy forwards all requests to the target origin unchanged and strips only the frame-blocking
headers (X-Frame-Options, Content-Security-Policy) from the response — no path rewriting, no
script injection.

Deployed on Railway. TARGET_ORIGIN env var controls the upstream (defaults to Wave Forge).
