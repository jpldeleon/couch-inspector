# CouchInspector

Static app, no build step. Scripts are classic files that share globals, so keep the load order in index.html: util, db, headings, parser, views, app.

## Run locally
`python3 -m http.server 8000` then open http://localhost:8000

## Deploy on Render
New > Static Site, connect the repo, build command empty, publish directory `.`

## Auto-scan (Cloudflare Pages Function)
`functions/api/fetch.js` fetches pages server-side so Begin Recon can parse them automatically. The `functions` folder must sit at the repository root (next to the folder you publish). Without it the app falls back to pasting page source.
