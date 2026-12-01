/* Image Analyzer: reports only what is in the page HTML. File size is entered by the user. */
const GENALT=/^(image|img|photo|picture|pic|screenshot|untitled|banner|logo|icon)[\s_\-]*\d*$/i;
function imgSignals(i){const s=[],a=i.alt;
if(a===null)s.push('missing alt');else if(!a.trim())s.push('empty alt');
else{if(/\.(jpe?g|png|gif|webp|avif|svg)\b/i.test(a)||/^(img|dsc|image)[_\-]?\d{2,}/i.test(a))s.push('filename-like');if(GENALT.test(a.trim()))s.push('generic');if(a.length>125)s.push('over 125 chars')}
if(i.size&&+i.size>200)s.push('over 200 KB');return s}
function imgFmt(src){const d=src.match(/^data:image\/([a-z0-9+]+)/i);if(d)return d[1].toLowerCase();const m=src.split(/[?#]/)[0].match(/\.([a-z0-9]{2,5})$/i);return m?m[1].toLowerCase():'—'}
function tabImages(){const im=A.images||[],miss=im.filter(i=>i.alt===null).length,emp=im.filter(i=>i.alt!==null&&!i.alt.trim()).length;
const rows=im.map((i,n)=>{const sg=imgSignals(i),u=i.src.length>140?i.src.slice(0,140)+'…':i.src;
return`<tr><td>${n+1}</td><td class="img">${i.src?`<img src="${esc(i.src)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:''}<span class="u" title="${esc(i.src)}">${esc(u)||'(no src)'}</span></td>
<td>${i.alt===null?'<span class="mu">(attribute absent)</span>':i.alt===''?'<span class="mu">(empty)</span>':esc(i.alt)}</td>
<td>${sg.map(x=>`<span class="chip">${x}</span>`).join(' ')||'<span class="mu">none</span>'}</td>
<td>${i.w||i.h?esc(i.w||'?')+'×'+esc(i.h||'?'):'<span class="mu">not set</span>'}</td><td>${esc(imgFmt(i.src))}</td>
<td><input data-im="${n}" data-k="size" value="${esc(i.size)}" inputmode="decimal" aria-label="File size in KB" style="min-width:70px"></td>
<td><select data-im="${n}" data-k="mark" class="m-${i.mark||''}" aria-label="Classify image">${MK.map(([v,l])=>`<option value="${v}"${i.mark===v?' selected':''}>${l}</option>`).join('')}</select></td>
<td><input data-im="${n}" data-k="sAlt" value="${esc(i.sAlt)}" placeholder="Suggested ALT" aria-label="Suggested ALT"><input data-im="${n}" data-k="note" value="${esc(i.note)}" placeholder="Notes" aria-label="Notes"></td></tr>`}).join('');
return`<p class="mu">Signals are prompts, not verdicts. An empty ALT is correct for purely decorative images. Dimensions are the width and height attributes in the HTML, not the real file size, so enter file size yourself (KB) from DevTools or your crawler. The original ALT is never changed.</p>
<div class="row"><span class="tag">Summary</span><span class="cnt">${im.length} images</span><span class="cnt">${miss} missing ALT attribute</span><span class="cnt">${emp} empty ALT</span></div>
${im.length?`<div style="overflow-x:auto;margin-top:10px"><table class="tbl"><thead><tr><th>#</th><th>Image</th><th>ALT (original)</th><th>Signals</th><th>Dimensions</th><th>Format</th><th>Size KB</th><th>Classification</th><th>Suggested ALT and notes</th></tr></thead><tbody>${rows}</tbody></table></div>`:'<div class="empty">No images recorded. Scan the URL or parse page source on the Page tab.</div>'}`}
