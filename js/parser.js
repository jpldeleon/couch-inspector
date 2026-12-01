/* ---- HTML parsing (only what is in the pasted source) ---- */
function parseHtml(html,base){const d=new DOMParser().parseFromString(html,'text/html');
const hs=[...d.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h=>({level:+h.tagName[1],text:h.textContent.trim().replace(/\s+/g,' '),mark:''}));
const meta=d.querySelector('meta[name="description" i]'),can=d.querySelector('link[rel="canonical" i]'),rb=d.querySelector('meta[name="robots" i]');
const imgs=[...d.querySelectorAll('img')].filter(i=>!i.closest('noscript')).slice(0,500).map(i=>{const raw=i.getAttribute('src')||i.getAttribute('data-src')||'';let src=raw;try{if(raw&&!raw.startsWith('data:'))src=new URL(raw,base||undefined).href}catch(_){}
return{src,alt:i.hasAttribute('alt')?i.getAttribute('alt'):null,w:i.getAttribute('width')||'',h:i.getAttribute('height')||'',mark:'',size:'',sAlt:'',note:''}});
d.querySelectorAll('script,style,noscript').forEach(e=>e.remove());
const txt=(d.body?d.body.textContent:'').replace(/\s+/g,' ').trim();
return{title:(d.title||'').trim(),desc:meta?meta.getAttribute('content')||'':'',canonical:can?can.getAttribute('href')||'':'',lang:d.documentElement.getAttribute('lang')||'',
robots:rb?rb.getAttribute('content')||'':'',headings:hs,images:imgs,wordCount:txt?txt.split(' ').length:0,ratio:html.length?+(txt.length/html.length*100).toFixed(1):0}}

/* Apply parsed data to an audit. Keeps your classifications and notes when the same heading or image is found again. */
function applyParsed(a,r,m){m=m||{};const oh=new Map((a.headings||[]).map(h=>[h.level+'|'+h.text,h.mark])),oi=new Map((a.images||[]).map(i=>[i.src,i]));
Object.assign(a,{title:r.title,desc:r.desc,canonical:r.canonical,lang:r.lang,wordCount:r.wordCount,ratio:r.ratio});
a.headings=r.headings.map(h=>({...h,mark:oh.get(h.level+'|'+h.text)||''}));
a.images=r.images.map(i=>{const o=oi.get(i.src);return o?{...i,mark:o.mark,size:o.size,sAlt:o.sAlt,note:o.note}:i});
if(m.status){a.status=String(m.status);a.finalUrl=m.finalUrl||''}
if(/noindex/i.test(r.robots+' '+(m.xRobots||'')))a.indexable='Non-indexable';else if(m.status>=200&&m.status<300)a.indexable='Indexable'}
/* Server-side fetch via the Pages Function; falls back to a direct fetch (works only for CORS-enabled sites). */
async function fetchPage(u){let miss=false;
try{const r=await fetch('/api/fetch?url='+encodeURIComponent(u));if((r.headers.get('content-type')||'').includes('json')){const d=await r.json();return d.error?{error:d.error}:d}miss=true}catch(_){miss=true}
try{const r=await fetch(u);return{status:r.status,finalUrl:r.url,html:await r.text(),xRobots:''}}catch(_){}
return{error:miss?'The scan service was not found at /api/fetch, so the page could not be fetched. Put the functions folder at the repository root and redeploy (see README), or use the manual fallback below.':'Could not fetch this page.'}}