// Cloudflare Pages Function: GET /api/fetch?url=https://example.com/page
// Fetches a page server-side (browsers block this cross-origin) and returns status, final URL and HTML.
export async function onRequestGet({ request }) {
  const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
  let t;
  try { t = new URL(new URL(request.url).searchParams.get('url')); } catch { return j({ error: 'Invalid URL.' }, 400); }
  if (!/^https?:$/.test(t.protocol)) return j({ error: 'Only http and https URLs are allowed.' }, 400);
  const h = t.hostname.toLowerCase();
  if (h === 'localhost' || h.includes(':') || /\.(local|internal)$/.test(h) || /^(0|10|127)\./.test(h) || /^169\.254\./.test(h) || /^192\.168\./.test(h) || /^172\.(1[6-9]|2\d|3[01])\./.test(h))
    return j({ error: 'Private or local addresses are blocked.' }, 400);
  try {
    const r = await fetch(t.href, { redirect: 'follow', headers: { 'user-agent': 'CouchInspector/1.0 (personal SEO audit tool)', accept: 'text/html,application/xhtml+xml,*/*;q=0.8' }, signal: AbortSignal.timeout(10000) });
    const ct = r.headers.get('content-type') || '';
    const html = /html|xml|text/i.test(ct) ? (await r.text()).slice(0, 3000000) : '';
    return j({ status: r.status, finalUrl: r.url, redirected: r.redirected, contentType: ct, xRobots: r.headers.get('x-robots-tag') || '', html });
  } catch (e) { return j({ error: 'Fetch failed: ' + e.message }, 502); }
}
