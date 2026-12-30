/* AdrrexUI 1.2 · pomocné funkce AdrrexStudia. Vkládej do <head> hned za adrrex-ui.css. */
(()=>{const W=window;
/* $("id") i $("#id") i $(".trida") */
const ghost={};   // chybějící prvek nesmí shodit celou appku: vrátí se neviditelný náhradník a do konzole jde varování
W.$=(s,root)=>{if(s instanceof Node)return s;s=String(s).trim();if(typeof root==="string")root=$(root);const id=s.replace(/^#/,"");let e=null;
 if(/^[\w-]+$/.test(id)){e=document.getElementById(id);if(e&&root&&!root.contains(e))e=null}
 if(!e)try{e=(root||document).querySelector(s)}catch{}
 if(!e&&root?.matches){try{if(root.matches(s))e=root}catch{}}
 if(!e){console.warn("AdrrexUI: prvek "+s+" na stránce není");e=ghost[s]||(ghost[s]=document.createElement("input"))}return e};
W.$$=(s,root)=>[...(root||document).querySelectorAll(s)];
/* el("li","ax-item","text" | prvek | [prvky], {onclick, id, "aria-label", dataset}) */
W.el=(tag,cls,kids,props)=>{const e=document.createElement(tag);if(cls)e.className=cls;const add=k=>{if(k==null||k===false)return;Array.isArray(k)?k.forEach(add):e.append(k instanceof Node?k:String(k))};add(kids);
 for(const [k,v] of Object.entries(props||{})){if(v==null)continue;if(k==="dataset")Object.assign(e.dataset,v);else if(k==="style"&&typeof v==="object")for(const[a,b]of Object.entries(v))e.style.setProperty(a,b);else if(k.startsWith("on")&&typeof v==="function")e[k.toLowerCase()]=v;else if(k in e&&!k.includes("-"))e[k]=v;else e.setAttribute(k,v)}return e};
W.icon=n=>el("i","ax-i",null,{dataset:{i:n},"aria-hidden":"true"});
/* tlačítko jen s ikonou: iconBtn("trash","Smazat",fn,"danger") */
W.iconBtn=(n,label,fn,kind="quiet")=>el("button","ax-btn icon "+kind,icon(n),{type:"button","aria-label":label,title:label,onclick:fn});
/* tlačítko: btn("Hotovo",fn,"primary","check") */
W.btn=(text,fn,kind="",ic)=>el("button",("ax-btn "+kind).trim(),[ic&&icon(ic),text],{type:"button",onclick:fn});
/* seznam pro .ax-sum: sum("sum",[["Rohlík","12 ks"]]) */
W.sum=(target,rows)=>(typeof target==="string"?$(target):target).replaceChildren(...rows.map(([a,b])=>el("li","",[el("span","",a),el("b","",b)])));
/* tabs("tabs",[["out","Půjčené"]],state.tab,k=>{…}) */
W.tabs=(target,items,active,pick)=>(typeof target==="string"?$(target):target).replaceChildren(...items.map(([k,t])=>el("button","",t,{type:"button","aria-pressed":String(k===active),onclick:()=>pick(k)})));
/* empty("empty",seznam.length===0,"Nadpis","Co dál") */
W.empty=(target,on,title,text)=>{const e=typeof target==="string"?$(target):target;e.classList.add("ax-empty");e.hidden=!on;e.replaceChildren(el("b","",title),el("span","",text||""))};
W.plural=(n,one,few,many)=>{const a=Math.abs(n);return a===1?one:Number.isInteger(a)&&a>1&&a<5?few:many};
W.num=n=>Number(n).toLocaleString("cs-CZ");W.kc=n=>num(n)+" Kč";
W.isoDay=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
W.dayText=(d=new Date())=>(typeof d==="string"?new Date(d.length===10?d+"T12:00":d):d).toLocaleDateString("cs-CZ",{weekday:"long",day:"numeric",month:"long"});
W.shortDay=d=>{if(!d)return"";d=typeof d==="string"?new Date(d.length===10?d+"T12:00":d):d;return`${d.getDate()}. ${d.getMonth()+1}.`};
W.uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
/* const db=store("klic",{items:[]}); db.load() vrátí data, db.save(data) uloží */
W.store=(key,def)=>({load(){const c=structuredClone(def);try{const d=JSON.parse(localStorage.getItem(key)||"null");if(d&&typeof d==="object"&&Array.isArray(d)===Array.isArray(def)){if(Array.isArray(def))return d;for(const k in def)if(k in d&&typeof d[k]===typeof def[k]&&Array.isArray(d[k])===Array.isArray(def[k]))c[k]=d[k]}}catch{}return c},save(d){try{localStorage.setItem(key,JSON.stringify(d));return true}catch{if(!W.__axNoStore){W.__axNoStore=1;console.info("AdrrexUI: v náhledu se data neukládají, po stažení nebo zveřejnění ano")}return false}}});
let timer;W.toast=(text,undo)=>{$$(".ax-toast").forEach(t=>t.remove());clearTimeout(timer);const t=el("div","ax-toast",[el("span","",text),typeof undo==="function"&&el("button","","Vrátit",{type:"button",onclick:()=>{undo();t.remove()}})],{role:"status"});document.body.append(t);timer=setTimeout(()=>t.remove(),6000)};
document.addEventListener("click",e=>{const c=e.target.closest?.("[data-close]");if(c)c.closest("dialog")?.close();else if(e.target.matches?.("dialog.ax-dialog"))e.target.close()});
})();
