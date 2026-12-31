/* AdrrexHlas 2.0 – hlasy „Adrrex" a „Dědek z obchoďáku" ze serveru AdrrexAI (Cloudflare). V zařízení se nic nepočítá, jen přehrává. © AdrrexStudio */
const SERVER="https://adrrex-hlas.adameklunak5.workers.dev";
let AC=null,zdroj=null,tok=0,slot=0,token=null,TED="adrrex";const PAM=new Map();
export const nastav=(getToken,id)=>{token=getToken;TED=id};
/* věty: krátké kusy, aby první zazněla co nejdřív */
export const vety=t=>(String(t).match(/[^.!?…\n]+[.!?…]*["”“)]*\s*|\n/g)||[]).map(x=>x.trim()).filter(x=>/[\p{L}\d]/u.test(x)).flatMap(x=>x.length>130?x.split(/(?<=[,;:]) /).flatMap(y=>y.length>170?y.match(/.{1,150}(\s|$)/g)||[y.slice(0,170)]:[y]).reduce((a,b)=>{b=b.trim();if(a.length&&(a[a.length-1]+b).length<110)a[a.length-1]+=" "+b;else a.push(b);return a},[]):[x]);
export async function syntetizuj(text,{nalada="",rychlost=1,signal}={}){const k=[TED,nalada,rychlost,text].join("|");if(PAM.has(k))return PAM.get(k);const t=await token();if(!t)throw new Error("Pro tenhle hlas se nejdřív přihlas");
 const c=new AbortController(),poj=setTimeout(()=>c.abort(),45000);signal?.addEventListener("abort",()=>c.abort());let r;try{r=await fetch(SERVER,{method:"POST",headers:{authorization:"Bearer "+t,"content-type":"application/json"},body:JSON.stringify({text,hlas:TED,nalada,rychlost,slot:slot=slot+1&3}),signal:c.signal});if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||"Hlas teď neodpověděl");const i=new Int16Array(await r.arrayBuffer()),pcm=new Float32Array(i.length);for(let n=0;n<i.length;n++)pcm[n]=i[n]/32768;const o={pcm,vyska:+r.headers.get("x-vyska")||1};if(text.length<70){if(PAM.size>30)PAM.delete(PAM.keys().next().value);PAM.set(k,o)}return o}finally{clearTimeout(poj)}}
export function audio(){AC??=new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume().catch(()=>{});return AC}
export function ticho(){tok++;try{zdroj?.stop()}catch{}zdroj=null}
export function prehraj(r,{onHlas}={}){const my=tok;return new Promise(ok=>{if(!r.pcm?.length)return ok();const ac=audio(),b=ac.createBuffer(1,r.pcm.length,22050);b.copyToChannel(r.pcm,0);const s=ac.createBufferSource(),v=r.vyska||1;s.buffer=b;s.playbackRate.value=v;s.connect(ac.destination);zdroj=s;const t0=ac.currentTime;
  /* hlasitost pro animaci: 10× za sekundu přímo z dat, telefon tím nehřeje */
  const iv=onHlas?setInterval(()=>{const p=Math.floor((ac.currentTime-t0)*v*22050);let q=0;for(let i=p;i<p+1024&&i<r.pcm.length;i+=4)q+=r.pcm[i]**2;onHlas(Math.min(1,Math.sqrt(q/256)*4.2))},100):0;
  const konec=()=>{clearInterval(iv);clearTimeout(poj);if(zdroj===s)zdroj=null;onHlas?.(0);ok(my===tok)};const poj=setTimeout(konec,b.duration/v*1000+1500);s.onended=konec;if(my!==tok)return konec();s.start()})}
/* celý text: hraje se, a tři další věty se mezitím chystají na serveru */
export async function rekni(text,o={}){ticho();const my=tok,V=vety(text),P=[],dej=i=>{if(i<V.length&&!P[i]){P[i]=syntetizuj(V[i],o);P[i].catch(()=>{})}};dej(0);dej(1);dej(2);for(let i=0;i<V.length;i++){const r=await P[i];if(my!==tok)return false;P[i]=1;dej(i+1);dej(i+2);dej(i+3);o.onVeta?.(V[i],i);await prehraj(r,o);if(my!==tok)return false}return true}
