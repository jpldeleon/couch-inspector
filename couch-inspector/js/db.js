/* IndexedDB layer. Swap these functions to move to a backend later. */
const open=()=>new Promise((res,rej)=>{const r=indexedDB.open('couchinspector',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('projects',{keyPath:'id',autoIncrement:true});d.createObjectStore('audits',{keyPath:'id',autoIncrement:true})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
const tx=(s,m,f)=>new Promise((res,rej)=>{const t=db.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)});
const all=s=>tx(s,'readonly',o=>o.getAll()),get=(s,id)=>tx(s,'readonly',o=>o.get(id)),put=(s,v)=>tx(s,'readwrite',o=>o.put(v)),del=(s,id)=>tx(s,'readwrite',o=>o.delete(id));
const saveA=()=>{A.updated=Date.now();return put('audits',A)};
