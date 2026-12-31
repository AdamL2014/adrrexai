/* AdrrexHlas – počítá řeč přímo v zařízení, nic se nikam neposílá. Základ: Piper VITS (CC0 data), běh ONNX Runtime Web (MIT). */
import * as ort from "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/ort.wasm.min.mjs";
import{hlasky,kody}from"./g2p.js?v=1";
ort.env.wasm.wasmPaths="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/";ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||2):1;
let S=null,MAP=null;
onmessage=async e=>{const m=e.data;try{
 if(m.t==="nacti"){MAP=m.map;let b=m.data;if(m.klic){const k=await crypto.subtle.importKey("raw",Uint8Array.from(atob(m.klic),c=>c.charCodeAt(0)),"AES-GCM",false,["decrypt"]);const u=new Uint8Array(b);b=await crypto.subtle.decrypt({name:"AES-GCM",iv:u.slice(0,12)},k,u.subarray(12))}S=await ort.InferenceSession.create(new Uint8Array(b),{executionProviders:["wasm"],graphOptimizationLevel:"all"});return postMessage({id:m.id,ok:1})}
 if(m.t==="rekni"){const t0=performance.now(),id=kody(hlasky(m.text),MAP),n=id.length;if(n<4)return postMessage({id:m.id,pcm:new Float32Array(0)});
  const r=await S.run({input:new ort.Tensor("int64",BigInt64Array.from(id,BigInt),[1,n]),input_lengths:new ort.Tensor("int64",BigInt64Array.from([BigInt(n)]),[1]),scales:new ort.Tensor("float32",Float32Array.from([m.zivost??.667,m.delka??1,m.rytmus??.7]),[3])});
  const pcm=Float32Array.from(r[S.outputNames[0]].data);let pk=.01;for(const x of pcm)pk=Math.max(pk,Math.abs(x));const g=Math.min(3,.89/pk);for(let i=0;i<pcm.length;i++)pcm[i]*=g;postMessage({id:m.id,pcm,ms:performance.now()-t0},[pcm.buffer])}
}catch(x){postMessage({id:m.id,err:String(x?.message||x)})}};
