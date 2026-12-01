/* ---- heading analysis ---- */
const GEN=['introduction','overview','more','details','read more','click here','learn more','welcome','home','information','about','untitled','section','content','menu'];
function analyze(hs){const cnt={},fl=hs.map(()=>[]);let prev=0;
hs.forEach(h=>{const k=h.text.toLowerCase();if(k)cnt[k]=(cnt[k]||0)+1});
hs.forEach((h,i)=>{const k=h.text.toLowerCase();if(!k)fl[i].push('empty');else{if(cnt[k]>1)fl[i].push('repeated text');if(GEN.includes(k.replace(/[.:!]+$/,'')))fl[i].push('generic wording')}
if(prev&&h.level>prev+1)fl[i].push('skips from H'+prev);prev=h.level});
return{fl,h1:hs.filter(h=>h.level===1).length,by:[1,2,3,4,5,6].map(l=>hs.filter(h=>h.level===l).length)}}
function tree(hs){const root={c:[]},st=[{l:0,n:root}];hs.forEach((h,i)=>{const n={h,i,c:[]};while(st.length>1&&st[st.length-1].l>=h.level)st.pop();st[st.length-1].n.c.push(n);st.push({l:h.level,n})});return root.c}
const MK=[['','Unreviewed'],['issue','Issue'],['rec','Recommendation'],['info','Informational'],['na','Not applicable']];
function node(n,fl){const h=n.h,f=fl[n.i];
const row=`<div class="hrow"><span class="tag">H${h.level}</span><span class="t${h.text?'':' e'}">${h.text?esc(h.text):'(empty heading)'}</span>${f.map(x=>`<span class="chip">${x}</span>`).join('')}<select data-mark="${n.i}" class="m-${h.mark||''}" aria-label="Classify heading">${MK.map(([v,l])=>`<option value="${v}"${h.mark===v?' selected':''}>${l}</option>`).join('')}</select><button class="btn sm" data-hdel="${n.i}" aria-label="Remove heading">×</button></div>`;
return n.c.length?`<details open><summary>${row}</summary><div class="kids">${n.c.map(c=>node(c,fl)).join('')}</div></details>`:`<div class="leaf">${row}</div>`}
