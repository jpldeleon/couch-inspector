# CouchInspector

Static app, no build step. Scripts are classic files that share globals, so keep the load order in index.html: util, db, headings, parser, views, app.

## Run locally
`python3 -m http.server 8000` then open http://localhost:8000

## Deploy on Render
New > Static Site, connect the repo, build command empty, publish directory `.`
