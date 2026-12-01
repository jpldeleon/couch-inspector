/* ---- HTML parsing (only what is in the pasted source) ---- */
function parseHtml(html){const d=new DOMParser().parseFromString(html,'text/html');
const hs=[...d.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(h=>({level:+h.tagName[1],text:h.textContent.trim().replace(/\s+/g,' '),mark:''}));
const meta=d.querySelector('meta[name="description" i]'),can=d.querySelector('link[rel="canonical" i]'),rb=d.querySelector('meta[name="robots" i]');
d.querySelectorAll('script,style,noscript').forEach(e=>e.remove());
const txt=(d.body?d.body.textContent:'').replace(/\s+/g,' ').trim();
return{title:(d.title||'').trim(),desc:meta?meta.getAttribute('content')||'':'',canonical:can?can.getAttribute('href')||'':'',lang:d.documentElement.getAttribute('lang')||'',
robots:rb?rb.getAttribute('content')||'':'',headings:hs,wordCount:txt?txt.split(' ').length:0,ratio:html.length?+(txt.length/html.length*100).toFixed(1):0}}
