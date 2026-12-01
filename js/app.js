/* ---- routing ---- */
async function route(){const h=location.hash.slice(1)||'ops',[k,id]=h.split('-');let html;
try{P=A=null;
if(k==='audit'){A=await get('audits',+id);if(!A)return location.hash='ops';P=await get('projects',A.projectId)}
else if(k==='mission'){P=await get('projects',+id);if(!P)return location.hash='missions';P.accessed=Date.now();await put('projects',P)}
html=await({ops:vOps,missions:vMissions,mission:vMission,log:vLog,audit:vAudit,backup:vBackup}[k]||vOps)();
}catch(e){html=`<div class="empty">Local storage failed: ${esc(e&&e.message||e)}. Check that this browser allows IndexedDB for this page.</div>`}
$('#main').innerHTML=html;
const on={mission:'missions',audit:'log'}[k]||k;$('#nav').innerHTML=NAV.map(([a,l])=>`<a href="#${a}" class="${a===on?'on':''}">${l}</a>`).join('')}
let armed=null;
document.addEventListener('click',async e=>{const t=e.target.closest('[data-go],[data-act],[data-tab],[data-hdel]');if(!t)return;
if(t.dataset.go)return location.hash=t.dataset.go;
if(t.dataset.tab){tab=t.dataset.tab;return route()}
try{
if(t.dataset.hdel!==undefined){A.headings.splice(+t.dataset.hdel,1);await saveA();return route()}
const a=t.dataset.act;
if(a==='newp'){const n=$('#np-name').value.trim();if(!n)return toast('Enter a mission name first.');const id=await put('projects',{name:n,domain:$('#np-dom').value.trim(),created:Date.now(),accessed:Date.now()});return location.hash='mission-'+id}
if(a==='newa'){let u=$('#na-url').value.trim();if(!u)return toast('Enter a page URL first.');if(!/^https?:\/\//i.test(u))u='https://'+u;const n=Date.now(),au={projectId:P.id,url:u,status:'',indexable:'',canonical:'',finalUrl:'',title:'',desc:'',lang:'',wordCount:'',ratio:'',readability:'',crawlDate:new Date().toISOString().slice(0,10),headings:[],images:[],sTitle:'',sDesc:'',metaNotes:'',obs:'',rec:'',created:n,updated:n};
t.disabled=true;toast('Scanning '+u+'…');const r=await fetchPage(u);t.disabled=false;
au.scanAt=Date.now();au.scanMsg=r.html?'':(r.error||'No HTML was returned.');if(r.html)applyParsed(au,parseHtml(r.html,r.finalUrl||u),r);else toast('Scan failed. See the Page tab.');
const id=await put('audits',au);tab='page';return location.hash='audit-'+id}
if(a==='parse'){const s=$('#src').value.trim();if(!s)return toast('Paste page HTML first.');const r=parseHtml(s,A.url);applyParsed(A,r);await saveA();toast('Parsed '+r.headings.length+' headings and '+r.images.length+' images.');return route()}
if(a==='rescan'){t.disabled=true;toast('Scanning…');const r=await fetchPage(A.url);t.disabled=false;A.scanAt=Date.now();A.scanMsg=r.html?'':(r.error||'No HTML was returned.');if(r.html)applyParsed(A,parseHtml(r.html,r.finalUrl||A.url),r);await saveA();toast(r.html?'Scan complete.':'Scan failed.');return route()}
if(a==='addh'){const x=$('#h-txt').value.trim();A.headings.push({level:+$('#h-lvl').value,text:x,mark:''});await saveA();return route()}
if(a==='copy'){$('#bk').select();try{await navigator.clipboard.writeText($('#bk').value);toast('Copied.')}catch(_){toast('Press Ctrl+C to copy the selected text.')}return}
if(['delp','dela','imp'].includes(a)){if(armed!==t){armed=t;t.dataset.o=t.textContent;t.textContent='Confirm: this cannot be undone';t.classList.add('armed');return setTimeout(()=>{if(armed===t){armed=null;t.textContent=t.dataset.o;t.classList.remove('armed')}},3500)}armed=null;
if(a==='delp'){for(const x of (await all('audits')).filter(x=>x.projectId===P.id))await del('audits',x.id);await del('projects',P.id);return location.hash='missions'}
if(a==='dela'){await del('audits',A.id);return location.hash='mission-'+P.id}
if(a==='imp'){let d;try{d=JSON.parse($('#bk').value)}catch(_){return toast('That is not valid JSON.')}if(!['couchinspector','sitesnipe'].includes(d.app))return toast('This is not a CouchInspector backup.');
for(const x of await all('projects'))await del('projects',x.id);for(const x of await all('audits'))await del('audits',x.id);for(const x of d.projects||[])await put('projects',x);for(const x of d.audits||[])await put('audits',x);toast('Backup restored.');return location.hash='ops'}}
}catch(err){toast('Action failed: '+(err.message||err))}});
document.addEventListener('change',async e=>{const t=e.target;try{
if(t.dataset.pf){P[t.dataset.pf]=t.value;await put('projects',P);return}
if(t.dataset.f){A[t.dataset.f]=t.value;await saveA();return}
if(t.dataset.im!==undefined){A.images[+t.dataset.im][t.dataset.k]=t.value;if(t.dataset.k==='mark')t.className='m-'+t.value;await saveA();return}
if(t.dataset.mark!==undefined){A.headings[+t.dataset.mark].mark=t.value;t.className='m-'+t.value;await saveA()}
}catch(err){toast('Save failed: '+(err.message||err))}});
document.addEventListener('input',e=>{const f=e.target.dataset.f,c=f&&$('#c-'+f);if(c)c.textContent=[...e.target.value].length+' characters'});
$('#theme').onclick=()=>{const r=document.documentElement,d=getComputedStyle(r).getPropertyValue('--bg').trim()==='#14161a';r.dataset.theme=d?'light':'dark'};
window.addEventListener('hashchange',route);
open().then(d=>{db=d;route()}).catch(e=>{$('#main').innerHTML='<div class="empty">IndexedDB is unavailable here: '+esc(e&&e.message||e)+'</div>'});