/* Světlo a atmosféra: obloha svítí na model, slunce hází stíny i paprsky v mlze, zem, počasí, odlesky a filmové barvy. © AdrrexStudio */
import * as THREE from "three";
import {Reflector} from "three/addons/objects/Reflector.js";
import {UnrealBloomPass} from "three/addons/postprocessing/UnrealBloomPass.js";
import {ShaderPass} from "three/addons/postprocessing/ShaderPass.js";
import {mergeVertices} from "three/addons/utils/BufferGeometryUtils.js";
import {Pass,FullScreenQuad} from "three/addons/postprocessing/Pass.js";
const C=c=>new THREE.Color(c),cl=(v,a,b)=>Math.min(b,Math.max(a,v)),num=(v,d)=>Number.isFinite(+v)&&v!=null&&v!==""?+v:d;
/* a = odkud svítí (0 = od kamery, 3.14 = zezadu), e = výška slunce, sI síla slunce, env síla oblohy, ml hustota mlhy, pa paprsky, hr siluety hor, gr barvy filmu */
const Z={a:2.3,e:.3,sun:"#ffd9a8",sI:4,zen:"#3a6ea8",hor:"#cfdbe6",dol:"#4a4a44",mrak:.35,mrakB:"#ffffff",hv:0,mes:0,env:1,ml:.05,mlB:"#c9d6e2",vys:1.2,pa:1,hr:.5,hrB:"#6f8296",hrT:0,zem:"trava",cas:"prach",exp:1,bl:.25,sat:1.06,kon:1.06,st:"#ffffff",sv:"#ffffff",vig:.28,rim:1,rimB:"#cfe2ff",fil:.5,lam:1};
export const NAL={
 usvit:{a:-2.96,e:.13,sun:"#ffb37a",sI:4.4,zen:"#4c6f9e",hor:"#ffcfae",dol:"#57524f",mrak:.45,mrakB:"#ffd0c0",env:.85,ml:.2,mlB:"#f0c6b0",vys:.5,pa:2.2,hr:.7,hrB:"#7f86a3",hrT:1,zem:"trava",exp:1.02,bl:.38,sat:1.08,st:"#8fa0d8",sv:"#ffe2c4",rimB:"#ffc79a",fil:.7},
 den:{a:.95,e:.85,sun:"#fff1dc",sI:3.6,zen:"#2f6fc0",hor:"#c4dcf0",dol:"#5d6350",mrak:.5,env:.85,ml:.025,mlB:"#cfe0ee",pa:.5,hr:.5,hrB:"#7d97ad",zem:"trava",cas:"",exp:.9,bl:.14,sat:1.1,vig:.18,fil:.15},
 zapad:{a:2.98,e:.15,sun:"#ff8a3d",sI:6,zen:"#2b3c70",hor:"#ff9a55",dol:"#4b3a38",mrak:.55,mrakB:"#ff9f78",env:.9,ml:.085,mlB:"#e08a62",vys:.7,pa:2.4,hr:.75,hrB:"#6a4a63",zem:"trava",exp:1,bl:.5,sat:1.12,kon:1.09,st:"#6a78c8",sv:"#ffd9a6",rim:1.6,rimB:"#ff9d55",fil:.8},
 zatazeno:{a:1.2,e:.9,sun:"#dfe6ee",sI:1.3,zen:"#8793a0",hor:"#c5ccd3",dol:"#55585a",mrak:1,mrakB:"#aab3bc",env:1.1,ml:.09,mlB:"#b9c2ca",pa:.3,hr:.7,hrB:"#8a959f",hrT:1,zem:"trava",cas:"",sat:.86,bl:.1,fil:.2},
 mlha:{a:2.9,e:.3,sun:"#eef0e6",sI:3.4,zen:"#8d9aa4",hor:"#c9d0d2",dol:"#4b504e",mrak:1,mrakB:"#bcc5c9",env:.8,ml:.27,mlB:"#c3cccf",vys:1,pa:2.6,hr:.6,hrB:"#9aa6ab",hrT:1,zem:"hlina",sat:.85,bl:.35,st:"#a8c0c8",fil:.6},
 noc:{a:2.97,e:.17,sun:"#9dbcff",sI:2.1,zen:"#070d20",hor:"#22365c",dol:"#0c1018",mrak:.4,mrakB:"#3a4f7c",hv:1,mes:1,env:1.15,ml:.12,mlB:"#2a416f",vys:.8,pa:1.8,hr:.8,hrB:"#0e1830",hrT:1,zem:"trava",cas:"svetlusky",exp:1.25,bl:.65,sat:1.02,kon:1.08,st:"#7f9cff",sv:"#e6efff",vig:.42,rim:1.5,rimB:"#8fb4ff",fil:.5,lam:3},
 bourka:{a:2.2,e:.6,sun:"#a9bfd8",sI:2,zen:"#1b232e",hor:"#56646f",dol:"#20252a",mrak:1,mrakB:"#4a5763",env:1.1,ml:.16,mlB:"#566672",pa:1.4,hr:.9,hrB:"#2b3540",zem:"asfalt",cas:"dest",exp:1.12,bl:.35,sat:.82,kon:1.12,st:"#7fa0c0",vig:.4,rim:1.9,rimB:"#cfe4ff",fil:.5,lam:2},
 zima:{a:2.0,e:.3,sun:"#ffe3c4",sI:3.5,zen:"#6d93c4",hor:"#e3e8f0",dol:"#9fb0c6",mrak:.6,env:.85,ml:.12,mlB:"#dce6f2",pa:1.3,hr:.85,hrB:"#9fb2cc",hrT:1,zem:"snih",cas:"snih",exp:.82,bl:.28,sat:.96,st:"#9db8ee",fil:.35},
 poust:{a:1.9,e:.34,sun:"#ffd09a",sI:5,zen:"#3f78b8",hor:"#f0cfa2",dol:"#8a6a45",mrak:.15,env:.8,ml:.09,mlB:"#ecc797",vys:.6,pa:1.5,hr:.6,hrB:"#b98a62",zem:"pisek",exp:.92,bl:.3,sat:1.08,st:"#8f86c0",sv:"#ffe9c8",fil:.3},
 neon:{a:2.5,e:.5,sun:"#ff3ea5",sI:3,zen:"#0a0820",hor:"#3a1a5e",dol:"#0b0a14",mrak:.5,mrakB:"#5a2a80",hv:.3,env:1.2,ml:.2,mlB:"#5a2c96",vys:.9,pa:2,hr:1,hrB:"#120c26",hrT:2,zem:"asfalt",cas:"prach",exp:1.2,bl:.5,sat:1.2,kon:1.12,st:"#4a6cff",vig:.45,rim:3.2,rimB:"#19d7ff",fil:.9,filB:"#3f9dff",lam:3},
 lava:{a:2.9,e:.22,sun:"#ff5a1e",sI:5,zen:"#160808",hor:"#7a3018",dol:"#3a1a10",mrak:.9,mrakB:"#6a1e10",env:1,ml:.13,mlB:"#7a2a10",vys:.5,pa:1.2,hr:1,hrB:"#240c08",zem:"lava",cas:"jiskry",exp:.95,bl:.32,sat:.92,kon:1.12,st:"#b04a6a",sv:"#ffd0a0",vig:.45,rim:2.4,rimB:"#ff7a2e",fil:.7,filB:"#ff9a5c",lam:2},
 vesmir:{a:2.0,e:.42,sun:"#fff6ea",sI:6,zen:"#020308",hor:"#080d1e",dol:"#06080f",mrak:0,hv:1.6,mlh:1,env:.55,ml:0,mlB:"#1a2748",pa:0,hr:0,zem:"mesic",cas:"",exp:1.05,bl:.5,sat:1.08,kon:1.1,vig:.35,rim:2,rimB:"#86b6ff",fil:.5,lam:2},
 podvodni:{a:1.9,e:1.05,sun:"#aef4ff",sI:3.4,zen:"#1c8fb0",hor:"#0d5478",dol:"#06283e",mrak:0,env:1.1,ml:.42,mlB:"#137096",vys:9,pa:3,hr:.5,hrB:"#0b4561",zem:"pisek",cas:"bubliny",exp:1.1,bl:.45,sat:1.08,st:"#5ad0e0",sv:"#d6fbff",vig:.4,rim:1.2,rimB:"#7ff0ff",fil:.6,filB:"#8fe6ff",kau:1},
 studio:{studio:1,a:-.95,e:.8,sun:"#fff3e2",sI:3,zem:"studio",cas:"",ml:0,pa:0,hr:0,exp:1,bl:.1,sat:1.03,kon:1.03,vig:.2,rim:2.6,rimB:"#bcd4ff",fil:.25,lam:1}};
const AL={vychod:"usvit",rano:"usvit",slunecno:"den",poledne:"den",jasno:"den",vecer:"zapad","zlata hodina":"zapad",soumrak:"zapad",oblacno:"zatazeno",les:"mlha",strasidelne:"mlha",dest:"bourka",boure:"bourka",snih:"zima",cyberpunk:"neon",mesto:"neon",peklo:"lava",ohen:"lava",sopka:"lava",space:"vesmir",more:"podvodni",voda:"podvodni"};
const hol=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
export const jmeno=n=>{n=hol(n);return NAL[n]?n:AL[n]||"studio"};
export function nastaveni(o){o=typeof o==="string"?{nalada:o}:o||{};const n=jmeno(o.nalada||o.cas),p={...Z,...NAL[n],jm:n};
 const pc=hol(o.pocasi);if(pc==="dest"){p.cas="dest";p.mrak=Math.max(p.mrak,.9);p.sI*=.6;p.ml+=.07;if(!o.zem)p.zem="asfalt"}else if(pc==="snih"){p.cas="snih";p.mrak=Math.max(p.mrak,.8);p.sI*=.7;p.ml+=.07;if(!o.zem)p.zem="snih"}else if(pc==="mlha"){p.ml+=.3;p.pa=Math.max(p.pa,2)}else if(pc==="jasno")p.mrak=.1;
 if(o.zem&&["trava","snih","pisek","kamen","hlina","asfalt","voda","lava","mesic","dlazba","drevo","studio"].includes(hol(o.zem))&&!(p.studio&&1))p.zem=hol(o.zem);
 if(o.castice!=null&&!p.studio){const c=hol(o.castice);if(!c||["prach","snih","dest","jiskry","svetlusky","bubliny","listi","zadne"].includes(c))p.cas=c==="zadne"?"":c}
 if(o.slunce&&!p.studio){p.e=cl(num(o.slunce.vyska,p.e),.06,1.45);p.a=num(o.slunce.smer,p.a);if(/^#/.test(o.slunce.barva||""))p.sun=o.slunce.barva;p.sI*=cl(num(o.slunce.sila,1),.2,2.5)}if(o.mlha!=null&&!p.studio)p.ml=cl(num(o.mlha,.2),0,1)*.6;return p}
const NOI=`float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb2(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}`;
function obloha(p,smer,env){const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:{zen:{value:C(p.zen)},hor:{value:C(p.hor)},dol:{value:C(p.dol)},sun:{value:C(p.sun)},mb:{value:C(p.mrakB)},hb:{value:C(p.hrB)},S:{value:smer},q:{value:new THREE.Vector4(p.mrak,p.hv,p.mes,env?1:0)},w:{value:new THREE.Vector4(p.hr,p.hrT,p.mlh||0,p.ml)}},
 vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:NOI+`varying vec3 d;uniform vec3 zen,hor,dol,sun,mb,hb,S;uniform vec4 q,w;
void main(){vec3 D=normalize(d);float y=max(D.y,0.),c=max(dot(D,S),0.);vec3 k=mix(hor,zen,pow(y,.48));
float gl=pow(c,6.)*.35+pow(c,48.)*.7;k+=sun*gl*(1.-q.y*.6)*(q.z>.5?.35:1.);
if(q.y>0.){vec3 g=D*190.;vec3 i=floor(g);float r=h3(i);float s=step(.9965,r)*smoothstep(.5,.0,length(fract(g)-.5));k+=s*q.y*(1.5+5.*fract(r*917.))*mix(vec3(.7,.82,1.),vec3(1.,.85,.7),fract(r*371.))*smoothstep(-.02,.2,D.y+w.z);}
if(w.z>.5){vec3 P=D*2.2;float n=n3(P*1.3+4.)*.55+n3(P*3.1)*.28+n3(P*7.)*.17;float b=smoothstep(.45,.85,n);float n_=n3(P*2.+9.);k+=b*mix(vec3(.16,.05,.34),vec3(.02,.2,.42),n_)*1.3+pow(b,3.)*vec3(.5,.2,.35)*.5;}
if(q.x>0.&&D.y>.01){vec2 u=D.xz/(D.y+.16)*1.15;float n=fb2(u+2.3),n2_=fb2(u*1.02+2.3+S.xz*.16);float cv=smoothstep(.78-q.x*.5,1.02-q.x*.38,n);float lit=clamp(.62+(n-n2_)*3.2,.25,1.3);vec3 cc=mb*lit*(.75+.25*q.w)+sun*pow(c,5.)*.9*(1.-cv*.6);k=mix(k,cc,cv*smoothstep(.0,.2,D.y)*.92);}
if(q.z>.5){float m=dot(D,S);float ds=smoothstep(.99905,.9993,m);vec2 mu=(D-S*m).xy*60.;k+=ds*vec3(1.9,2.,2.2)*(.75+.35*fb2(mu+5.))*(1.-q.w)+pow(c,900.)*.5;}else k+=sun*smoothstep(.99945,.9997,c)*(q.w>.5?0.:22.)*(1.-q.x*.55);
if(q.w>.5)k+=sun*pow(c,180.)*3.*(1.-q.x*.5);
if(w.x>0.){float az=atan(D.x,D.z);for(int i=0;i<3;i++){float f=float(i);vec2 a=vec2(cos(az),sin(az))*(2.6+f*1.9)+f*7.3;float h=(fb2(a)*.34-.06-f*.035)*w.x;if(w.y>.5&&w.y<1.5&&i>0){float t=az*(90.+f*60.);float tr=fract(t);h+=.016*w.x*h1(vec2(floor(t),f))*(1.-abs(tr-.5)*2.);}if(w.y>1.5){float t=floor(az*(16.+f*9.));h=(.03+.2*pow(h1(vec2(t,f+3.)),2.2))*(1.1-f*.28);}
float e=smoothstep(h+.0022,h-.0022,D.y);vec3 b=mix(mix(hor,hb,.42+f*.24),hor+sun*pow(c,4.)*.3,smoothstep(.12,.0,D.y)*(.55-f*.16));
if(w.y>1.5&&e>.5){vec2 g=vec2(az*170.,D.y*130.);vec2 gi=floor(g);float on=step(.66,h1(gi+f*31.));vec2 gf=fract(g);on*=step(.25,gf.x)*step(gf.x,.8)*step(.3,gf.y)*step(gf.y,.75);b+=on*mix(vec3(1.,.25,.75),vec3(.2,.8,1.),h1(floor(gi/vec2(9.,40.))+f))*(1.6-f*.1);}k=mix(k,b,e);}}
k=mix(k,mix(dol,hor,q.w>.5?.15:.6),smoothstep(.004,-.09,D.y));gl_FragColor=vec4(max(k,0.),1.);}`});const g=new THREE.Mesh(new THREE.SphereGeometry(80,64,40),m);g.frustumCulled=false;g.renderOrder=-10;g.userData.bezAO=1;return g}
/* mlha s paprsky: pochod podél pohledu, v každém kroku se ptá stínové mapy, jestli tam slunce svítí */
class Mlha extends Pass{constructor(ao,K,kl){super();this.ao=ao;this.K=K;this.kl=kl;const t=()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType});this.a=t();this.b=t();this.u={D:{value:null},SM:{value:null},iP:{value:new THREE.Matrix4()},iV:{value:new THREE.Matrix4()},M:{value:new THREE.Matrix4()},cp:{value:new THREE.Vector3()},S:{value:new THREE.Vector3()},sc:{value:new THREE.Color()},fc:{value:new THREE.Color()},k:{value:new THREE.Vector4()},T:{value:0},kau:{value:0},sm:{value:0},LP:{value:Array.from({length:4},()=>new THREE.Vector4())},LC:{value:Array.from({length:4},()=>new THREE.Vector3())}};
 const V="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";this.q1=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:this.u,vertexShader:V,fragmentShader:"#include <packing>\n"+NOI+`varying vec2 v;uniform sampler2D D,SM;uniform mat4 iP,iV,M;uniform vec3 cp,S,sc,fc;uniform vec4 k;uniform float T,kau,sm;uniform vec4 LP[4];uniform vec3 LC[4];
void main(){float z=texture2D(D,v).x;vec4 p=iP*vec4(v*2.-1.,z*2.-1.,1.);p/=p.w;vec3 w=(iV*p).xyz,r=w-cp;float L=length(r);r/=L;float mx=min(L,z>.99999?10.:14.);
float c=dot(r,S),g=.72,ph=(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.16+.22;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
float t=0.,tr=1.;vec3 a=vec3(0.);const int N=36;for(int i=0;i<N;i++){float f0=(float(i)+j)/float(N);float nt=mx*f0*f0*.6+mx*f0*.4;float dt=max(nt-t,0.);t=nt;vec3 q=cp+r*t;
float d=k.x*exp(-max(q.y,0.)/k.y)*(.55+.9*n3(q*1.5+vec3(T*.12,0.,T*.05)))+k.x*.05;float s=1.;if(sm>.5){vec4 m=M*vec4(q,1.);m.xyz/=m.w;if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.&&m.z<1.)s=step(m.z-.002,unpackRGBAToDepth(texture2D(SM,m.xy)));}
if(kau>.5){vec3 o=q-S*(q.y-4.)/max(S.y,.2);s*=.25+1.9*pow(n2(o.xz*2.2+T*.2)*n2(o.xz*2.9-T*.16+7.)*1.9,2.);}
vec3 li=sc*s*ph*k.z+fc*.55;for(int l=0;l<4;l++){vec3 e=LP[l].xyz-q;li+=LC[l]/(dot(e,e)*9.+.12);}
float x=exp(-d*dt);a+=tr*(1.-x)*li;tr*=x;}gl_FragColor=vec4(min(a,vec3(30.)),tr);}`}));
 this.q2=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{F:{value:null},D:{value:null},px:{value:new THREE.Vector2()},T0:{value:null}},vertexShader:V,fragmentShader:`varying vec2 v;uniform sampler2D F,D,T0;uniform vec2 px;void main(){float z=texture2D(D,v).x;vec4 s=vec4(0.);float w=0.;for(int x=-2;x<3;x++)for(int y=-2;y<3;y++){vec2 o=v+vec2(x,y)*px;float q=exp(-abs(texture2D(D,o).x-z)*900.)+1e-4;s+=texture2D(F,o)*q;w+=q;}s/=w;vec4 b=texture2D(T0,v);b.rgb=b.r+b.g+b.b<1e4?clamp(b.rgb,0.,14.):vec3(1.);gl_FragColor=vec4(b.rgb*s.a+s.rgb,1.);}`}));this.needsSwap=true}
 setSize(w,h){const a=Math.max(4,w>>1),b=Math.max(4,h>>1);this.a.setSize(a,b);this.q2.material.uniforms.px.value.set(1/a,1/b)}
 render(R,wb,rb){const u=this.u,K=this.K,d=this.ao.normalRenderTarget.depthTexture;u.D.value=d;u.SM.value=this.kl.shadow.map?.texture||null;u.sm.value=u.SM.value?1:0;u.M.value.copy(this.kl.shadow.matrix);u.iP.value.copy(K.projectionMatrixInverse);u.iV.value.copy(K.matrixWorld);u.cp.value.setFromMatrixPosition(K.matrixWorld);R.setRenderTarget(this.a);this.q1.render(R);const q=this.q2.material.uniforms;q.F.value=this.a.texture;q.D.value=d;q.T0.value=rb.texture;R.setRenderTarget(this.renderToScreen?null:wb);this.q2.render(R)}
 dispose(){this.a.dispose();this.b.dispose()}}
const FILM={uniforms:{tDiffuse:{value:null},a:{value:new THREE.Vector4(1,1,.2,0)},st:{value:C("#fff")},sv:{value:C("#fff")}},vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:`varying vec2 v;uniform sampler2D tDiffuse;uniform vec4 a;uniform vec3 st,sv;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec3 c=texture2D(tDiffuse,v).rgb;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,a.x);c*=mix(mix(vec3(1.),st/max(dot(st,vec3(.333)),.01),.22),mix(vec3(1.),sv/max(dot(sv,vec3(.333)),.01),.26),smoothstep(.05,.75,l));c=(c-.42)*a.y+.42;vec2 q=v-.5;c*=1.-a.z*smoothstep(.12,.62,dot(q,q)*1.35);c+=(h(gl_FragCoord.xy+.5)-.5)*.014;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`};
/* zem */
const ZEM={studio:["#3d434f",.55,.0,.22],trava:["#3c5226",.96,1,0],snih:["#e9eff8",.8,1,0],pisek:["#cda873",.95,1,0],kamen:["#6d6a66",.88,1,0],hlina:["#4a3a2b",.97,1,0],asfalt:["#1b1d21",.62,.25,.85],dlazba:["#6e6a66",.6,.1,.45],voda:["#0b2a38",.16,0,.95],lava:["#16100e",.9,.8,0],mesic:["#8a8a8e",.97,1,0],drevo:["#5a3b24",.5,0,.3]};
function zem(p,rad,refl,T){const[bar,rough,hil,od]=ZEM[p.zem]||ZEM.trava,g=new THREE.PlaneGeometry(1,1,1,1);const G=new THREE.CircleGeometry(60,160),n=34,P=[0,0,0],I=[];/* prstence zhuštěné u modelu */const seg=128;for(let i=1;i<=n;i++){const r=p.studio?rad*3.2*i/n:60*(i/n)**2.6+rad*.25*(i/n);for(let j=0;j<seg;j++){const a=j/seg*6.28318,x=Math.cos(a)*r,z=Math.sin(a)*r,k=cl((r-rad*1.25)/(rad*2.2),0,1);const h=hil*k*k*(3-2*k)*(Math.sin(x*.9+1.3)*Math.cos(z*.8)*.07+Math.sin(x*.33+z*.41)*.16+Math.sin(x*2.3-z*1.9)*.02)*Math.min(1,rad);P.push(x,h*(1+Math.min(r*.1,3)),z)}}
 for(let j=0;j<seg;j++)I.push(0,1+(j+1)%seg,1+j);for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=1+i*seg+j,b=1+i*seg+(j+1)%seg,c=a+seg,d=b+seg;I.push(a,b,d,a,d,c)}const q=new THREE.BufferGeometry();q.setAttribute("position",new THREE.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();g.dispose();G.dispose();
 const m=new THREE.MeshStandardMaterial({color:C(bar),roughness:rough,metalness:0,envMapIntensity:p.studio?.5:.8}),K=["studio","trava","snih","pisek","kamen","hlina","asfalt","dlazba","voda","lava","mesic","drevo"].indexOf(p.zem);
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uT:T,uR:{value:refl?.getRenderTarget().texture||null},uRM:refl?.material.uniforms.textureMatrix||{value:new THREE.Matrix4()},uO:{value:refl?od:0},uH:{value:C(p.hor)},uF:{value:p.studio?rad*3.2:0}});s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vG;varying vec4 vR;uniform mat4 uRM;").replace("#include <begin_vertex>","#include <begin_vertex>\nvG=position;vR=uRM*vec4(position.x,-position.z,0.,1.);");
  if(p.zem==="voda")s.fragmentShader=s.fragmentShader.replace("#include <opaque_fragment>","outgoingLight=outgoingLight/(1.+max(0.,max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b))-.75)*.9);\n#include <opaque_fragment>");s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\n#define ZK "+K+"\nvarying vec3 vG;varying vec4 vR;uniform sampler2D uR;uniform float uO,uF;uniform vec3 uH;uniform float uT;\n"+NOI+`
float vyz(vec2 p){
#if ZK==0
return 0.;
#elif ZK==1
return fb2(p*9.)*.03+n2(p*60.)*.006;
#elif ZK==2
return fb2(p*3.)*.05+fb2(p*26.)*.004;
#elif ZK==3
float w=sin(p.x*13.+fb2(p*2.)*7.+p.y*3.);return w*.006+fb2(p*2.)*.04+n2(p*90.)*.0015;
#elif ZK==4||ZK==5
return fb2(p*5.)*.06+fb2(p*22.)*.016;
#elif ZK==6
return n2(p*160.)*.0016+fb2(p*3.)*.004;
#elif ZK==7
vec2 u=p*3.2;u.x+=step(1.,mod(u.y,2.))*.5;vec2 f=abs(fract(u)-.5);return -smoothstep(.46,.49,max(f.x,f.y))*.012+fb2(p*18.)*.004;
#elif ZK==8
return (fb2(p*2.4+uT*.25)+fb2(p*3.1-uT*.2+9.))*.022;
#elif ZK==9
return smoothstep(.0,.16,abs(fb2(p*1.5)-.47))*.09+fb2(p*14.)*.02;
#elif ZK==10
vec2 i=floor(p*1.7),f=fract(p*1.7);float d=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 g=vec2(x,y);vec2 o=vec2(h1(i+g),h1(i+g+9.3));float r=.14+.3*h1(i+g+4.1);float l=length(g+o-f)/r;d+=(smoothstep(1.35,1.,l)*smoothstep(.55,1.,l)*.05-smoothstep(1.,.2,l)*.045)*r*2.;}return d+fb2(p*8.)*.02;
#else
vec2 u=vec2(p.x*5.,p.y*.8+floor(p.x*5.)*.37);vec2 f=fract(u);return -smoothstep(.44,.49,abs(f.x-.5))*.01-smoothstep(.49,.498,abs(f.y-.5))*.01+n2(vec2(p.x*60.,p.y*4.))*.002;
#endif
}`).replace("#include <color_fragment>",`#include <color_fragment>
vec2 gp=vG.xz;float gn=fb2(gp*2.2),gd=fb2(gp*17.);
#if ZK==1
diffuseColor.rgb*=mix(vec3(.55,.62,.5),vec3(1.35,1.25,.9),gn)*(.7+.6*gd);
#elif ZK==2
diffuseColor.rgb*=.93+.1*gn;
#elif ZK==0
diffuseColor.rgb*=.97+.05*gn;
#elif ZK==9
{float e=1.-smoothstep(.0,.055,abs(fb2(gp*1.5)-.47));diffuseColor.rgb*=.5+gd;}
#elif ZK==11
diffuseColor.rgb*=.6+.7*h1(vec2(floor(gp.x*5.),floor(gp.y*.8+floor(gp.x*5.)*.37)))*.6+.35*n2(vec2(gp.x*70.,gp.y*5.));
#else
diffuseColor.rgb*=(.62+.55*gn)*(.78+.42*gd);
#endif
`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
float mok=0.;
#if ZK==6||ZK==7
mok=smoothstep(.42,.6,fb2(gp*1.3+3.));roughnessFactor=mix(roughnessFactor,.07,mok);diffuseColor.rgb*=mix(1.,.55,mok);
#elif ZK==8||ZK==0||ZK==11
mok=1.;
#endif`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
vec2 dn;{float e=.004+length(fwidth(gp))*.7;float h0=vyz(gp);dn=vec2(vyz(gp+vec2(e,0.))-h0,vyz(gp+vec2(0.,e))-h0)/e*(1.-mok*${p.zem==="voda"?"0.":".85"});dn*=1./(1.+length(fwidth(gp))*14.);vec3 wn=normalize(vec3(-dn.x,1.,-dn.y));vec3 vn=normalize((viewMatrix*vec4(wn,0.)).xyz);normal=normalize(mix(normal,vn,.999)+(normal-normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)));}`)
   .replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
#if ZK==9
{float e=abs(fb2(gp*1.5)-.47);float f=1.-smoothstep(.0,.028,e);float pu=.75+.35*n2(gp*3.+uT*.4);totalEmissiveRadiance+=(vec3(1.5,.24,.02)*f+vec3(2.4,1.1,.2)*pow(f,6.))*pu/(1.+length(fwidth(gp))*6.);}
#endif
if(uO>0.){float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);vec2 ru=vR.xy/max(vR.w,1e-4)+dn*.16*vec2(1.,1.);float bl=.0035+(1.-mok)*.012;vec3 rc=vec3(0.);float ws=0.;for(int x=-2;x<3;x++)for(int y=-2;y<3;y++){vec2 o=vec2(x,y);float w=exp(-dot(o,o)*.35);rc+=min(texture2D(uR,ru+o*bl).rgb,vec3(6.))*w;ws+=w;}rc/=ws;totalEmissiveRadiance+=rc*uO/(1.+length(vG.xz)*.12)*mix(.05,1.,mok)*mix(${p.zem==="studio"?".25":".16"},1.,fr);}`)
   .replace("#include <opaque_fragment>",`float okr=smoothstep(${p.studio?"uF*.25,uF":"7.,52."},length(vG.xz));${p.studio?"outgoingLight=mix(outgoingLight,vec3(.075,.084,.11),okr);":"outgoingLight=mix(outgoingLight,uH,okr);"}\n#include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>"zem"+K+(refl?1:0)+(p.studio?"s":"");const o=new THREE.Mesh(q,m);o.receiveShadow=true;o.userData.zem=1;return o}
/* tráva, kamínky kolem */
function porost(p,rad,box,sc,T,mob){const g=new THREE.Group(),rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(77),pud=(x,z)=>{const r=Math.hypot(x,z),k=cl((r-rad*1.25)/(rad*2.2),0,1);return k*k*(3-2*k)*(Math.sin(x*.9+1.3)*Math.cos(z*.8)*.07+Math.sin(x*.33+z*.41)*.16+Math.sin(x*2.3-z*1.9)*.02)*Math.min(1,rad)*(1+Math.min(r*.1,3))},dum=new THREE.Object3D();
 if(p.zem==="trava"){const n=mob?30000:52000,v=Math.min(cl(.2*sc,.03,.085),Math.max(.014,(box.max.y-box.min.y)*.13)),b=new THREE.BufferGeometry();b.setAttribute("position",new THREE.Float32BufferAttribute([-.07,0,0,.07,0,0,-.05,.5,.06,.05,.5,.06,0,1,.24],3));b.setIndex([0,1,3,0,3,2,2,3,4]);b.setAttribute("normal",new THREE.Float32BufferAttribute(Array(5).fill([0,1,.25]).flat(),3));const m=new THREE.MeshStandardMaterial({color:"#ffffff",roughness:.75,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.uT=T;s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nuniform float uT;varying float vY;").replace("#include <begin_vertex>","#include <begin_vertex>\nvY=position.y;{vec3 ip=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;transformed.z+=position.y*position.y*.22*sin(uT*1.7+ip.x*2.+ip.z*1.4);}");s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying float vY;").replace("#include <color_fragment>","#include <color_fragment>\ndiffuseColor.rgb*=.3+.95*vY;")};m.customProgramCacheKey=()=>"trava";const I=new THREE.InstancedMesh(b,m,n),c=new THREE.Color();for(let i=0;i<n;i++){const r=rad*(.05+rnd()**.85*3.8),a=rnd()*6.283,x=Math.cos(a)*r,z=Math.sin(a)*r,u=x>box.min.x*.96&&x<box.max.x*.96&&z>box.min.z*.96&&z<box.max.z*.96;dum.position.set(x,pud(x,z)-.002,z);dum.rotation.set(rnd()*.3-.15,rnd()*6.283,rnd()*.3-.15);const k=v*(.55+rnd()*.8)*(u?.62:1)*(1+r/rad*.12);dum.scale.set(k*1.1,k,k);dum.updateMatrix();I.setMatrixAt(i,dum.matrix);c.setHSL(.24+rnd()*.05-(Math.sin(x*1.3)*Math.cos(z*1.1)+1)*.018,.42+rnd()*.12,.25+rnd()*.1);I.setColorAt(i,c)}I.receiveShadow=true;I.frustumCulled=false;I.userData.bezAO=1;g.add(I)}
 const kb={trava:["#6b6a62",26],snih:["#8b93a0",18],pisek:["#a57c50",34],hlina:["#55493d",60],kamen:["#5d5a56",80],lava:["#1a1311",60],mesic:["#77777b",60]}[p.zem];if(kb){const b=new THREE.IcosahedronGeometry(1,3),P=b.attributes.position,v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const k=1+.22*Math.sin(v.x*3.1+1)*Math.sin(v.y*2.7+2)*Math.sin(v.z*3.3)+.1*Math.sin(v.x*7+v.z*5)*Math.sin(v.y*8);v.multiplyScalar(k);P.setXYZ(i,v.x,v.y*.7,v.z)}const bb=mergeVertices(new THREE.BufferGeometry().setAttribute("position",P),1e-4);bb.computeVertexNormals();const I=new THREE.InstancedMesh(bb,new THREE.MeshStandardMaterial({color:kb[0],roughness:.93}),kb[1]),c=new THREE.Color();for(let i=0;i<kb[1];i++){const r=rad*(1.7+rnd()**1.3*5),a=rnd()*6.283,x=Math.cos(a)*r,z=Math.sin(a)*r,k=rad*(.012+.05*rnd()**3)*(1+r/rad*.25);dum.position.set(x,pud(x,z)+k*.12,z);dum.rotation.set(rnd()*.5,rnd()*6.28,rnd()*.5);dum.scale.set(k*(1+rnd()*.6),k*(.7+rnd()*.5),k);dum.updateMatrix();I.setMatrixAt(i,dum.matrix);I.setColorAt(i,c.setScalar(.75+rnd()*.5))}I.castShadow=I.receiveShadow=true;I.frustumCulled=false;g.add(I)}return g}
function castice(typ,rad,H,p,T,mob){if(!typ)return null;const N=Math.round({prach:260,snih:1500,dest:1500,jiskry:320,svetlusky:46,bubliny:160,listi:70}[typ]*(mob?.7:1)),P=[],R=[];for(let i=0;i<N;i++){P.push((Math.random()*2-1)*rad*2.6,Math.random(),(Math.random()*2-1)*rad*2.6);R.push(Math.random(),Math.random(),Math.random())}const V=Math.max(H*1.7,rad*2.1);
 const i0={prach:0,snih:1,jiskry:2,svetlusky:3,bubliny:4,listi:5,dest:6}[typ],bar={prach:p.sun,snih:"#ffffff",jiskry:"#ff7a22",svetlusky:"#d8ff6a",bubliny:"#c8f6ff",listi:"#c8641e",dest:"#b8ccdf"}[typ],int={prach:.5,snih:.85,jiskry:7,svetlusky:4,bubliny:.8,listi:.7,dest:.32}[typ];
 const U={uT:T,b:{value:C(bar).multiplyScalar(int)},V:{value:V},rr:{value:rad},px:{value:1}},vt=`uniform float uT,V,rr,px;attribute vec3 r;varying float a;varying vec3 vr;attribute float kon;
vec3 poh(){vec3 p=position;float y=p.y;vec3 q=vec3(p.x,0.,p.z);
#if CT==0
y=fract(y+uT*.008*(r.x-.5));q.x+=sin(uT*.15+r.y*6.28)*.1*rr;q.z+=cos(uT*.12+r.z*6.28)*.1*rr;
#elif CT==1
y=fract(y-uT*(.05+.05*r.x));q.x+=sin(uT*.7+r.y*6.28)*.06*rr;q.z+=cos(uT*.6+r.z*6.28)*.06*rr;
#elif CT==2
y=fract(y+uT*(.06+.12*r.x));q.x+=sin(uT*1.2+r.y*20.+y*6.)*.12*rr;q.xz*=.55+.45*r.z;
#elif CT==3
y=.06+y*.45+sin(uT*.5+r.x*9.)*.05;q.x+=sin(uT*.35+r.y*6.28)*.25*rr;q.z+=cos(uT*.3+r.z*6.28)*.25*rr;
#elif CT==4
y=fract(y+uT*(.05+.07*r.x));q.x+=sin(uT*2.+r.y*20.)*.02*rr;
#elif CT==5
y=fract(y-uT*(.03+.03*r.x));q.x+=sin(uT*.8+r.y*6.28+y*9.)*.2*rr;
#else
y=fract(y-uT*(1.3+.5*r.x));
#endif
q.y=y*V;return q;}`;let o;
 if(typ==="dest"){const g=new THREE.BufferGeometry(),A=[],B=[],Kk=[];for(let i=0;i<N;i++)for(const k of[0,1]){A.push(P[i*3],P[i*3+1],P[i*3+2]);B.push(R[i*3],R[i*3+1],R[i*3+2]);Kk.push(k)}g.setAttribute("position",new THREE.Float32BufferAttribute(A,3));g.setAttribute("r",new THREE.Float32BufferAttribute(B,3));g.setAttribute("kon",new THREE.Float32BufferAttribute(Kk,1));o=new THREE.LineSegments(g,new THREE.ShaderMaterial({defines:{CT:i0},uniforms:U,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:vt+"void main(){vec3 q=poh();q.y+=kon*.16*rr;q.x+=kon*.02*rr;a=kon;vr=r;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}",fragmentShader:"uniform vec3 b;varying float a;void main(){gl_FragColor=vec4(b*(1.-a)*.9,1.);}"}))}
 else{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("r",new THREE.Float32BufferAttribute(R,3));g.setAttribute("kon",new THREE.Float32BufferAttribute(new Float32Array(N),1));const sz={prach:.011,snih:.02,jiskry:.011,svetlusky:.03,bubliny:.028,listi:.06}[typ];o=new THREE.Points(g,new THREE.ShaderMaterial({defines:{CT:i0},uniforms:U,transparent:true,depthWrite:false,blending:typ==="listi"||typ==="snih"?THREE.NormalBlending:THREE.AdditiveBlending,vertexShader:vt+`void main(){vec3 q=poh();vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;vr=r;float k=1.;
#if CT==3
k=pow(.5+.5*sin(uT*(.8+r.x)+r.y*20.),3.);
#elif CT==2
k=1.-q.y/V;
#endif
a=k*smoothstep(.15,.9,-m.z);gl_PointSize=min(${sz}*rr*(.45+1.1*r.y)*px*projectionMatrix[1][1]/-m.z,46.);}`,fragmentShader:`uniform vec3 b;varying float a;varying vec3 vr;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p);
#if CT==4
float k=smoothstep(1.,.85,d)*(.12+.88*smoothstep(.6,.95,d))+smoothstep(.28,.0,length(p-vec2(-.35,-.35)))*1.4;
#elif CT==5
float an=vr.x*6.28;p=mat2(cos(an),-sin(an),sin(an),cos(an))*p;float k=step(length(p*vec2(1.,2.1+vr.z)),.92);
#else
float k=pow(max(0.,1.-d),${typ==="snih"?"1.1":"2."});
#endif
if(k*a<.004)discard;gl_FragColor=vec4(b*${typ==="listi"?"(.6+.7*vr.y)":"1."},k*a);}`}))}
 o.frustumCulled=false;o.userData.bezAO=1;o.userData.px=U.px;return o}

/* spojí všechno dohromady */
export function atmosfera({R,S,K,C:comp,ao,kl,rim,drz,R0,rad,H,mob,studioEnv,Output,voda=0}){const T={value:3},grp=new THREE.Group();S.add(grp);const fil=new THREE.DirectionalLight("#ffffff",.5);S.add(fil,fil.target);const lam=Array.from({length:4},()=>{const l=new THREE.PointLight("#fff",0,rad*7,1.7);S.add(l);return l});const mlha=new Mlha(ao,K,kl),bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.3,.55,.92),film=new ShaderPass(FILM);/* přepálený pixel nesmí zalít celý obraz */bloom.materialHighPassFilter.fragmentShader=bloom.materialHighPassFilter.fragmentShader.replace(/vec4 texel = texture2D\( tDiffuse, vUv \);/,"vec4 texel = texture2D( tDiffuse, vUv ); texel.rgb = texel.r + texel.g + texel.b < 1e4 ? min( texel.rgb, vec3( 6. ) ) : vec3( 1. );");ao.normalMaterial.side=THREE.DoubleSide;comp.addPass(mlha);comp.addPass(bloom);comp.addPass(Output);comp.addPass(film);
 let p=null,refl=null,cas=null;const L=[];drz.updateMatrixWorld(true);drz.traverse(m=>{const u=m.material;if(m.isMesh&&u?.emissiveIntensity>0&&u.emissive&&(u.emissive.r+u.emissive.g+u.emissive.b)>.05&&!m.userData.srst){const b=new THREE.Box3().setFromObject(m),c=b.getCenter(new THREE.Vector3()),s=b.getSize(new THREE.Vector3()).length();const v=L.find(q=>q.c.distanceTo(c)<rad*.28&&Math.abs(q.b.r-u.emissive.r)+Math.abs(q.b.g-u.emissive.g)+Math.abs(q.b.b-u.emissive.b)<.5);if(v){v.c.lerp(c,s/(v.s+s));v.s+=s}else L.push({c,s,b:u.emissive.clone(),m})}});L.sort((a,b)=>b.s-a.s);
 const sm=new THREE.Vector3(),env0=studioEnv(R);let env1=null;
 const nastav=o=>{p=nastaveni(o);const vh=voda>0&&!p.studio&&!["lava","mesic"].includes(p.zem)&&!p.kau?voda*drz.scale.x:0;if(vh){p.zem="voda";if(p.cas==="svetlusky")p.cas="prach"}grp.traverse(x=>{x.geometry?.dispose();x.material?.dispose?.()});grp.clear();refl?.dispose();refl=null;const a=.62+p.a;sm.set(Math.sin(a)*Math.cos(p.e),Math.sin(p.e),Math.cos(a)*Math.cos(p.e));kl.color.set(p.sun);kl.intensity=p.sI;kl.position.copy(sm).multiplyScalar(rad*7).add(new THREE.Vector3(0,H*.4,0));
  rim.color.set(p.rimB);rim.intensity=p.rim;const ra=.62+Math.PI-(p.a>0?.75:-.75);rim.position.set(Math.sin(ra)*4,2.6,Math.cos(ra)*4);fil.color.set(p.filB||p.hor).lerp(C("#ffffff"),.55);fil.intensity=p.fil*2.1;fil.position.set(Math.sin(.95)*4,1.6,Math.cos(.95)*4);
  if(env1){env1.dispose();env1=null}if(p.studio){S.environment=env0;S.background=new THREE.Color(.075,.084,.11)}else{const s=new THREE.Scene();s.add(obloha(p,sm.clone(),true));const g=new THREE.PMREMGenerator(R);env1=g.fromScene(s,.015,.1,200).texture;g.dispose();S.environment=env1;S.background=null;grp.add(obloha(p,sm.clone(),false))}
  drz.traverse(m=>{for(const u of[].concat(m.material||[]))if("envMapIntensity"in u){u.userData.em??=u.envMapIntensity;u.envMapIntensity=u.userData.em*p.env;}});
  if((ZEM[p.zem]||[])[3]>0){refl=new Reflector(new THREE.PlaneGeometry(1,1),{textureWidth:mob?512:1024,textureHeight:mob?512:1024,clipBias:.001});refl.rotation.x=-Math.PI/2;refl.position.y=vh;refl.updateMatrixWorld(true)}
  const z=zem(p,rad,refl,T);z.position.y=vh-.002;grp.add(z);const bx=new THREE.Box3().setFromObject(drz);if(!p.studio)grp.add(porost(p,rad,bx,drz.scale.x,T,mob));cas=castice(p.cas,rad,H,p,T,mob);if(cas)grp.add(cas);grp.userData.z=z;
  lam.forEach((l,i)=>{const q=L[i];if(q){l.color.copy(q.b);l.position.copy(q.c);l.position.y=Math.max(l.position.y,.02);l.intensity=.16*p.lam*rad*cl(q.s*3,.35,1.6)}else l.intensity=0;mlha.u.LP.value[i].set(l.position.x,l.position.y,l.position.z,0);const k=q?.014*p.lam*cl(q.s*3,.3,1.4):0;mlha.u.LC.value[i].set(l.color.r*k,l.color.g*k,l.color.b*k)});
  mlha.enabled=p.ml>0;mlha.u.S.value.copy(sm);mlha.u.sc.value.set(p.sun).multiplyScalar(p.sI*.085);mlha.u.fc.value.set(p.mlB).multiplyScalar(.62);mlha.u.k.value.set(p.ml*.5,p.vys*Math.max(.6,H*.8),p.pa,0);mlha.u.T=T;mlha.q1.material.uniforms.T=T;mlha.u.kau.value=p.kau?1:0;
  bloom.strength=p.bl;R.toneMappingExposure=p.exp;film.uniforms.a.value.set(p.sat,p.kon,p.vig,0);film.uniforms.st.value.set(p.st);film.uniforms.sv.value.set(p.sv)};
 return{nastav,get jm(){return p?.jm},zive:()=>!!(p&&(p.cas||p.zem==="voda"||p.kau||p.zem==="lava"||p.zem==="trava")),
  pred(dt){T.value+=Math.min(.05,dt);if(cas)cas.userData.px.value=R.getDrawingBufferSize(new THREE.Vector2()).y*.5;if(refl){const z=grp.userData.z;z.visible=false;const ps=[];grp.children.forEach(c=>{if(c.userData.bezAO&&c.isPoints){ps.push(c);c.visible=false}});K.updateMatrixWorld();refl.onBeforeRender(R,S,K);ps.forEach(c=>c.visible=true);z.visible=true}}}}
