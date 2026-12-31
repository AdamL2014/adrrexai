/* AdrrexReal 1.0 – realistický režim filmového enginu: erozní terén, procedurální materiály, vlny, rozptyl světla
   v atmosféře, volumetrické mraky a pohybové rozmazání. Vše se počítá, nic se nestahuje. © AdrrexStudio */
const F=v=>{const t=(+v).toFixed(6);return t},V3=a=>`vec3(${F(a[0])},${F(a[1])},${F(a[2])})`;
const NOISE=`
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0,1);return mix(mix(mix(h31(i),h31(i+e.yxx),f.x),mix(h31(i+e.xyx),h31(i+e.yyx),f.x),f.y),mix(mix(h31(i+e.xxy),h31(i+e.yxy),f.x),mix(h31(i+e.xyy),h31(i+e.yyy),f.x),f.y),f.z);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
`;
export function real(X){
 const {THREE,s,cam,r,CFG,TIME,PRESET,NIGHT,LDIR,A,R,FL,sky,clouds,water,hide,tick}=X,V=THREE.Vector3,Q={exp:X.exp};
 const EXP=X.exp,MIST=A.has("mlha")||A.has("mlha_husta")||TIME==="mlha",STORM=TIME==="bourka"||A.has("dest")||A.has("zatazeno"),WET=A.has("dest");
 if(!NIGHT){X.sun.intensity=Math.max(PRESET.li,({den:3.1,rano:2.5,zapad:2.5,cervanky:1.6,mlha:1}[TIME]||.8)*(WET||A.has("zatazeno")?.4:1)/EXP);X.sun.color.set(PRESET.light).lerp(new THREE.Color("#fff"),TIME==="den"?.2:.38)}
 cam.far=2600;cam.updateProjectionMatrix();
 /* ---------- 1. ROZPTYL SVĚTLA V ATMOSFÉŘE ---------- */
 const el=NIGHT&&TIME==="noc"?.9:TIME==="modra"?-.045:null,SD=X.SUN.clone();if(TIME==="noc")SD.copy(LDIR);if(TIME==="modra"){SD.y=-.055;SD.normalize()}
 const gain=(TIME==="noc"?.05:TIME==="modra"?5.5:TIME==="cervanky"?1.45:TIME==="zapad"||TIME==="rano"?(STORM?.75:.82):STORM?(TIME==="bourka"?.24:.4):1)*.44/EXP;
 const ATM=`
 const vec3 SDIR=${V3(SD.toArray())};const float RE=6360e3,RA=6440e3;const vec3 BR=vec3(5.8e-6,13.5e-6,33.1e-6);const float BM=${F((STORM?5:MIST?14:TIME==="zapad"||TIME==="cervanky"||TIME==="rano"?6.5:2.6)*1e-6*1e6)}*1e-6;
 vec2 sph(vec3 o,vec3 d,float R){float b=dot(o,d),c=dot(o,o)-R*R,h=b*b-c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
 vec3 scat(vec3 d){vec3 o=vec3(0.,RE+300.,0.);d.y=max(d.y,-.004);d=normalize(d);float tm=sph(o,d,RA).y,ds=tm/28.;float mu=dot(d,SDIR),g=.77;float pR=.0597*(1.+mu*mu),pM=.1194*(1.-g*g)*(1.+mu*mu)/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));vec3 sR=vec3(0.),sM=vec3(0.),ms=vec3(0.);float oR=0.,oM=0.;
  for(int i=0;i<28;i++){vec3 p=o+d*(float(i)+.5)*ds;float h=length(p)-RE,hR=exp(-h/8000.)*ds,hM=exp(-h/1200.)*ds,hO=max(0.,1.-abs(h-25000.)/15000.);oR+=hR;oM+=hM;float tl=sph(p,SDIR,RA).y,dl=tl/8.,lR=0.,lM=0.,lO=0.;bool sh=false;for(int j=0;j<8;j++){float q=length(p+SDIR*(float(j)+.5)*dl)-RE;if(q<0.){sh=true;break;}lR+=exp(-q/8000.)*dl;lM+=exp(-q/1200.)*dl;lO+=max(0.,1.-abs(q-25000.)/15000.)*dl;}
   vec3 tv=exp(-BR*oR-vec3(BM*1.1*oM));if(!sh){vec3 a=tv*exp(-BR*lR-vec3(BM*1.1*lM)-vec3(.65e-6,1.88e-6,.085e-6)*lO);sR+=a*hR;sM+=a*hM;ms+=a*hR*.09;}ms+=tv*BR/33.1e-6*hR*.0035;}
  return 22.*(sR*BR*pR+sM*vec3(BM)*pM+ms*BR);}`;
 const fsq=(frag,un)=>{const m=new THREE.ShaderMaterial({uniforms:un||{},depthTest:false,depthWrite:false,vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:"varying vec2 v;\n"+frag}),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m),sc=new THREE.Scene();q.frustumCulled=false;sc.add(q);return{m,sc}},ortho=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 const draw=(p,t)=>{const o=r.getRenderTarget(),tm=r.toneMapping,ac=r.autoClear;r.toneMapping=THREE.NoToneMapping;r.autoClear=true;r.setRenderTarget(t);r.render(p.sc,ortho);r.setRenderTarget(o);r.toneMapping=tm;r.autoClear=ac};
 const eqf=`vec3 dirOf(vec2 u){float a=(u.x-.5)*6.2831853,b=(u.y-.5)*3.1415927;return vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a));}`;
 const atm=fsq(ATM+eqf+`void main(){vec3 d=dirOf(v),c=scat(d)*${F(gain)};c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(.96,1.,1.05),${F(STORM?.8:MIST?.45:0)});if(d.y<0.)c*=mix(vec3(1.),vec3(.34,.32,.27),smoothstep(0.,-.12,d.y));gl_FragColor=vec4(c,1.);}`);
 const T=new THREE.WebGLRenderTarget(512,256,{type:THREE.HalfFloatType,wrapS:THREE.RepeatWrapping,generateMipmaps:false});draw(atm,T);T.texture.mapping=THREE.EquirectangularReflectionMapping;
 const T2=new THREE.WebGLRenderTarget(64,32,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});draw(atm,T2);const px=new Float32Array(64*32*4);let ok=true;try{r.readRenderTargetPixels(T2,0,0,64,32,px);ok=px.some(v=>v>0)}catch{ok=false}
 const at=(d)=>{const u=Math.atan2(d.z,d.x)/6.2831853+.5,w=Math.asin(Math.max(-1,Math.min(1,d.y)))/Math.PI+.5,i=(Math.min(31,Math.max(0,Math.floor(w*32)))*64+Math.min(63,Math.floor(u*64)))*4;return ok?[px[i],px[i+1],px[i+2]]:new THREE.Color(PRESET.fog).toArray()};
 const sh=new V(SD.x,0,SD.z).normalize(),av=[0,0,0];for(let i=0;i<8;i++){const a=i/8*6.283+.8,c=at(new V(Math.cos(a),.07,Math.sin(a)));c.forEach((q,k)=>av[k]+=q/8)}const cs=at(new V(sh.x,.07,sh.z)),ca=at(new V(-sh.x,.07,-sh.z)),top=at(new V(0,1,0));
 const cl=c=>{const m=Math.max(...c),L=1.15/EXP;return m>L?c.map(v=>v*L/m):c},FS=cl(cs),FA=cl(ca.map((q,i)=>q*.7+av[i]*.3));
 Q.amb=av.map((q,i)=>(q+top[i])*.5);
 sky.visible=false;s.background=null;if(clouds)clouds.visible=false;
 const dome=new THREE.Mesh(new THREE.SphereGeometry(1,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:{t:{value:T.texture}},vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.);}",
  fragmentShader:`uniform sampler2D t;varying vec3 d;void main(){vec3 n=normalize(d);vec2 u=vec2(atan(n.z,n.x)/6.2831853+.5,asin(clamp(n.y,-1.,1.))/3.1415927+.5);vec3 c=textureLod(t,u,0.).rgb;${TIME==="noc"||STORM||MIST?"":`float m=dot(n,${V3(SD.toArray())});vec3 k=${V3(new THREE.Color(PRESET.light).toArray())};c+=k*(smoothstep(.99994,.99997,m)*${F(26/EXP)}+pow(max(m,0.),900.)*${F(.9/EXP)});`}gl_FragColor=vec4(c,1.);}`}));
 dome.frustumCulled=false;dome.renderOrder=-10;s.add(dome);hide(dome);
 {const pm=new THREE.PMREMGenerator(r),es=new THREE.Scene(),em=new THREE.Mesh(new THREE.SphereGeometry(5,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:T.texture}},vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`uniform sampler2D t;varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=min(textureLod(t,vec2(atan(n.z,n.x)/6.2831853+.5,asin(clamp(n.y,-1.,1.))/3.1415927+.5),0.).rgb,vec3(${F(9/EXP)}));gl_FragColor=vec4(c,1.);}`}));es.add(em);s.environment=pm.fromScene(es,.01,.1,50).texture;pm.dispose()}
 /* vzdušná perspektiva: dálka přebírá barvu rozptýleného světla, směrem ke slunci září, nahoře mlha řídne */
 const own=MIST&&NIGHT,C=THREE.ShaderChunk;if(!MIST)s.fog.density*=TIME==="den"?.42:.36;else s.fog.density*=A.has("mlha_husta")?.3:.5;
 C.fog_pars_vertex="#ifdef USE_FOG\n varying float vFogDepth;varying vec3 vFogW;\n#endif";
 C.fog_vertex="#ifdef USE_FOG\n vFogDepth=-mvPosition.z;vFogW=transpose(mat3(viewMatrix))*mvPosition.xyz;\n#endif";
 C.fog_pars_fragment="#ifdef USE_FOG\n uniform vec3 fogColor;varying float vFogDepth;varying vec3 vFogW;\n #ifdef FOG_EXP2\n uniform float fogDensity;\n #else\n uniform float fogNear;uniform float fogFar;\n #endif\n#endif";
 const FOG=(c,W,den)=>`{float fd=length(${W}),fh=exp(-max(0.,cameraPosition.y+${W}.y*.5)*${F(MIST?.022:.0042)});float ff=1.-exp(-${den}*${den}*fd*fd*fh);vec3 dr=${W}/max(fd,.001);float fm=pow(max(0.,dot(dr,${V3(sh.toArray())})),3.);vec3 fc=${own?"fogColor":`mix(${V3(FA)},${V3(FS)},fm)`};${c}=mix(${c},fc,clamp(ff,0.,1.));}`;
 C.fog_fragment="#ifdef USE_FOG\n #ifdef FOG_EXP2\n"+FOG("gl_FragColor.rgb","vFogW","fogDensity")+"\n #endif\n#endif";
 if(!own)s.fog.color.setRGB(...FA);
 /* ---------- 2. EROZE: hřebeny ze šumu a potom déšť, který vymele údolí ---------- */
 const N=384,HALF=760,HG=[];
 Q.eroze=(H,sharp=1)=>{if(!H){Q.h=()=>0;Q.f=()=>0;return}
  const P=new Uint8Array(512),g=(a,b)=>P[(P[a&255]+b)&255]/255;for(let i=0;i<256;i++)P[i]=i;for(let i=255;i>0;i--){const j=Math.floor(R()*(i+1));[P[i],P[j]]=[P[j],P[i]]}for(let i=0;i<256;i++)P[256+i]=P[i];
  const nd=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=g(i,j),b=g(i+1,j),c=g(i,j+1),d=g(i+1,j+1),U=u*u*u*(u*(u*6-15)+10),W=v*v*v*(v*(v*6-15)+10),dU=30*u*u*(u*(u-2)+1),dW=30*v*v*(v*(v-2)+1),k=a-b-c+d;return[a+(b-a)*U+(c-a)*W+k*U*W,dU*((b-a)+k*W),dW*((c-a)+k*U)]};
  const h=new Float32Array(N*N),fl=new Float32Array(N*N),cell=HALF*2/(N-1),SC=1/310;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){let x=(i*cell-HALF)*SC+13.7,y=(j*cell-HALF)*SC+4.1,a=.62,q=0,dx=0,dy=0;for(let o=0;o<8;o++){const n=nd(x,y),rd=1-Math.abs(n[0]*2-1),sg=n[0]>.5?-2:2;dx+=n[1]*sg*a*.55;dy+=n[2]*sg*a*.55;q+=a*(rd*rd*sharp+rd*(1-sharp))/(1+dx*dx+dy*dy);a*=.49;const t=x*1.62-y*1.18;y=x*1.18+y*1.62;x=t}h[j*N+i]=q*H}
  // kapky: každá stéká po svahu, bere a ukládá hlínu
  const B=[];for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){const w=Math.max(0,2.6-Math.hypot(x,y));if(w)B.push([x,y,w])}const bw=B.reduce((a,b)=>a+b[2],0),K=H/cell/14;
  for(let d=0;d<52000;d++){let x=3+R()*(N-7),y=3+R()*(N-7),dx=0,dy=0,sp=1,w=1,sd=0;for(let t=0;t<34;t++){const i=x|0,j=y|0,u=x-i,v=y-j,k=j*N+i,a=h[k],b=h[k+1],c=h[k+N],e=h[k+N+1],gx=(b-a)*(1-v)+(e-c)*v,gy=(c-a)*(1-u)+(e-b)*u,ho=a*(1-u)*(1-v)+b*u*(1-v)+c*(1-u)*v+e*u*v;dx=dx*.08-gx*.92;dy=dy*.08-gy*.92;const l=Math.hypot(dx,dy);if(l<1e-6)break;dx/=l;dy/=l;x+=dx;y+=dy;if(x<3||y<3||x>N-5||y>N-5)break;fl[k]+=w;
    const i2=x|0,j2=y|0,u2=x-i2,v2=y-j2,k2=j2*N+i2,hn=h[k2]*(1-u2)*(1-v2)+h[k2+1]*u2*(1-v2)+h[k2+N]*(1-u2)*v2+h[k2+N+1]*u2*v2,dh=hn-ho,cap=Math.max(-dh,.01)*sp*w*5;
    if(sd>cap||dh>0){const q=dh>0?Math.min(dh,sd):(sd-cap)*.3;sd-=q;h[k]+=q*(1-u)*(1-v);h[k+1]+=q*u*(1-v);h[k+N]+=q*(1-u)*v;h[k+N+1]+=q*u*v}else{const q=Math.min((cap-sd)*.3,-dh);for(const[bx,by,z]of B)h[k+by*N+bx]-=q*z/bw;sd+=q}
    sp=Math.sqrt(Math.max(0,sp*sp-dh/K*.6));w*=.985}}
  let mx=0;for(const q of fl)mx=Math.max(mx,q);for(let i=0;i<fl.length;i++)fl[i]=Math.min(1,Math.pow(fl[i]/40,.6));
  const smp=(G,x,z)=>{const a=Math.min(N-2.001,Math.max(0,(x+HALF)/cell)),b=Math.min(N-2.001,Math.max(0,(z+HALF)/cell)),i=a|0,j=b|0,u=a-i,v=b-j,k=j*N+i;return(G[k]*(1-u)+G[k+1]*u)*(1-v)+(G[k+N]*(1-u)+G[k+N+1]*u)*v};
  const base=H*.16,mk=(x,z)=>{const t=Math.min(1,Math.max(0,(Math.hypot(x,z)-60)/330));return t*t*(3-2*t)};
  Q.h=(x,z)=>{const m=mk(x,z);return m?(smp(h,x,z)-base)*m:0};Q.f=(x,z)=>smp(fl,x,z)*mk(x,z)};
 Q.ground=(zem,mode)=>{const G=new THREE.PlaneGeometry(2,2,430,430);G.rotateX(-Math.PI/2);const p=G.attributes.position,f=new Float32Array(p.count),w=t=>Math.sign(t)*(Math.abs(t)*30+Math.pow(Math.abs(t),2.6)*(HALF-34));for(let i=0;i<p.count;i++){const x=w(p.getX(i)),z=w(p.getZ(i));p.setXYZ(i,x,zem(x,z),z);f[i]=Q.f?Q.f(x,z):0}G.setAttribute("aF",new THREE.BufferAttribute(f,1));G.computeVertexNormals();const m=new THREE.Mesh(G,Q.mat(mode));m.receiveShadow=true;m.frustumCulled=false;s.add(m);return m};
 /* ---------- 3. PROCEDURÁLNÍ MATERIÁLY ---------- */
 const MODES={louka:{a:[0.131,0.184,0.052],b:[0.263,0.263,0.096],d:[0.228,0.166,0.105],k:[0.367,0.350,0.324],snow:210},les:{a:[0.079,0.105,0.038],b:[0.166,0.131,0.067],d:[0.149,0.102,0.061],k:[0.298,0.289,0.271],snow:999},hory:{a:[0.149,0.175,0.067],b:[0.280,0.245,0.114],d:[0.263,0.201,0.140],k:[0.420,0.394,0.367],snow:118},zima:{a:[.72,.77,.85],b:[.8,.84,.9],d:[.62,.67,.76],k:[.15,.155,.17],snow:-99},
  pustina:{a:[.22,.15,.085],b:[.3,.205,.12],d:[.17,.105,.06],k:[.3,.175,.105],snow:999},poust:{a:[.5,.31,.15],b:[.6,.39,.2],d:[.42,.25,.12],k:[.36,.2,.11],snow:999},ostrov:{a:[0.123,0.166,0.052],b:[0.245,0.236,0.096],d:[0.595,0.490,0.315],k:[0.280,0.271,0.254],snow:999},plaz:{a:[.40,.31,.205],b:[.47,.37,.25],d:[.36,.275,.18],k:[.2,.185,.165],snow:999},skalaP:{a:[.42,.25,.13],b:[.5,.31,.17],d:[.3,.17,.09],k:[.42,.25,.14],snow:999,rock:1},skala:{a:[0.196,0.176,0.153],b:[0.265,0.232,0.197],d:[0.128,0.111,0.087],k:[0.196,0.176,0.158],snow:999,rock:1}};
 Q.mat=mode=>{const M=MODES[mode]||MODES.louka,sand=mode==="poust",rock=!!M.rock,ice=mode==="zima",m=new THREE.MeshStandardMaterial({color:"#fff",roughness:1,metalness:0});m.customProgramCacheKey=()=>"adx"+mode+WET;
  m.onBeforeCompile=q=>{q.vertexShader=`${rock?"":"attribute float aF;"}varying vec3 vWp,vWn;varying float vF;\n`+q.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
   {vec4 wq=vec4(transformed,1.);vec3 nq=objectNormal;
   #ifdef USE_INSTANCING
   wq=instanceMatrix*wq;nq=mat3(instanceMatrix)*nq;
   #endif
   vWp=(modelMatrix*wq).xyz;vWn=normalize(mat3(modelMatrix)*nq);vF=${rock?"0.":"aF"};}`);
   q.fragmentShader=`varying vec3 vWp,vWn;varying float vF;${NOISE}
   vec3 gN;float gR;
   float strat(vec3 p){float w=vn3(p*.21)*5.;return vn(vec2(p.y*1.9+w,3.1))*.6+vn(vec2(p.y*6.3+w*2.,9.7))*.4;}
   float rockH(vec3 p,float fw){float a=abs(vn3(p*.55)-.5)*2.,s=(1.-a)*.62,k=smoothstep(1.4,.35,2.3*fw);s+=(1.-abs(vn3(p*2.3+3.)-.5)*2.)*.3*k;k=smoothstep(1.4,.35,8.*fw);s+=vn3(p*8.)*.13*k;k=smoothstep(1.4,.35,31.*fw);s+=vn3(p*31.)*.045*k;return s;}
   float soilH(vec2 p,float fw){float s=vn(p*1.1)*.5;s+=vn(p*4.3+2.)*.22*smoothstep(1.4,.35,4.3*fw);s+=vn(p*17.)*.1*smoothstep(1.4,.35,17.*fw);s+=vn(p*61.)*.045*smoothstep(1.4,.35,61.*fw);return s;}
   float sandH(vec2 p,float fw){float w=vn(p*.35)*4.+vn(p*1.3)*1.1,r=sin((p.x*.55+p.y*.18)*19.+w*2.6)*.5+.5;return pow(r,1.4)*.055*smoothstep(1.2,.25,4.*fw)+vn(p*90.)*.012*smoothstep(1.4,.35,90.*fw)+vn(p*.6)*.12;}
   void surf(inout vec3 col){vec3 N=normalize(vWn),p=vWp;float fw=length(fwidth(p));
    float big=fb(p.xz*.035),mid=fb(p.xz*.31+5.);
    float steep=1.-N.y;float rk=${rock?"1.":`smoothstep(${ice?".3,.46":sand?".52,.7":".2,.36"},steep+(mid-.45)*.24+vF*.05)`};
    vec3 G=mix(${V3(M.a)},${V3(M.b)},smoothstep(.3,.7,big*.55+mid*.5));G=mix(G,${V3(M.d)},smoothstep(.52,.72,mid+vF*.35)*${ice?".5":sand?".55":".85"});
    ${mode==='plaz'?'float gr=smoothstep(1.15,2.3,p.y+(mid-.5)*1.6);G=mix(G,mix(vec3(.12,.135,.05),vec3(.24,.21,.1),mid),gr);float wt=smoothstep(.62,.16,p.y+(big-.5)*.3);G*=mix(1.,.42,wt);':''}float st=strat(p),cr=rockH(p,fw);vec3 K=${V3(M.k)}*(.55+.8*cr)*mix(vec3(.86,.84,.82),vec3(1.12,1.06,.98),st);K=mix(K,K*vec3(.62,.72,.5),smoothstep(.55,.8,vn3(p*1.4)*.7+N.y*.4)*${ice||sand||mode==="pustina"?"0.":".6"});
    col=mix(G*(.72+.56*${sand?"(.5+mid*.5)":"soilH(p.xz,fw)*1.1"}),K,rk);
    float e=max(.004,fw*.7);vec3 n;
    ${rock?"":`vec2 g;{float h0,hx,hz;${sand?"h0=sandH(p.xz,fw);hx=sandH(p.xz+vec2(e,0.),fw);hz=sandH(p.xz+vec2(0.,e),fw);":`h0=soilH(p.xz,fw);hx=soilH(p.xz+vec2(e,0.),fw);hz=soilH(p.xz+vec2(0.,e),fw);`}g=vec2(hx-h0,hz-h0)/e*${sand?"1.":ice?".05":".16"};}vec3 ns=normalize(N-vec3(g.x,0.,g.y));`}
    vec3 rg=vec3(rockH(p+vec3(e,0,0),fw),rockH(p+vec3(0,e,0),fw),rockH(p+vec3(0,0,e),fw))-cr;rg/=e;rg-=N*dot(rg,N);vec3 nr=normalize(N-rg*.34);
    n=${rock?"nr":"normalize(mix(ns,nr,rk))"};${mode==="plaz"?"n=normalize(mix(n,N,wt*.85));":""}gR=mix(${ice?".62":sand?".82":mode==='plaz'?'mix(.93,.5,wt)':".96"},.8-.12*cr,rk);
    ${rock?"":`float sn=smoothstep(${F(M.snow-14)},${F(M.snow+22)},p.y+(big-.5)*46.)*smoothstep(.56,.36,steep+(mid-.5)*.25);col=mix(col,vec3(.8,.84,.9)*(.92+.12*mid),sn);n=normalize(mix(n,N,sn*.75));gR=mix(gR,.6,sn);`}
    ${ice?"float sp=step(.9975,h21(floor(p.xz*160.)))*smoothstep(22.,3.,length(p-cameraPosition));gR=mix(gR,.12,sp);":""}
    ${WET?`float pd=smoothstep(.43,.36,fb(p.xz*.42+31.))*smoothstep(.94,.985,N.y);col*=mix(.6,.32,pd);gR=mix(gR*.55,.035,pd);n=normalize(mix(n,vec3(0.,1.,0.),pd));`:""}
    gN=n;}
   `+q.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n surf(diffuseColor.rgb);").replace("#include <roughnessmap_fragment>","float roughnessFactor=gR;").replace("#include <lights_fragment_end>",`#include <lights_fragment_end>\n {float sl=max(reflectedLight.directSpecular.r,max(reflectedLight.directSpecular.g,reflectedLight.directSpecular.b));reflectedLight.directSpecular*=1./(1.+sl*${F(EXP/.3)});}`).replace("#include <normal_fragment_maps>","normal=normalize((viewMatrix*vec4(gN,0.)).xyz);")};return m};
 /* ---------- 4. VLNY: Gerstnerovy vlny, odraz oblohy, prosvítání hřebenů a pěna ---------- */
 Q.more=ostrov=>{const pob=ostrov==="pobrezi";if(pob)ostrov=false;if(water)water.visible=false;const sea=Math.max(.15,CFG.sea??1),W=[];for(let i=0;i<14;i++){const L=46*Math.pow(.72,i),a=(pob?1.5708:.62)+(R()-.5)*(i<4?.7:1.9);W.push([Math.cos(a),Math.sin(a),6.2832/L,L*.0125*sea*(i<2?1.05:.9),Math.sqrt(9.81*6.2832/L)*(.95+R()*.1),R()*6.28])}
  const G=new THREE.PlaneGeometry(2,2,380,380);G.rotateX(-Math.PI/2);const p=G.attributes.position,w=t=>Math.sign(t)*(Math.abs(t)*62+Math.pow(Math.abs(t),3)*1300);for(let i=0;i<p.count;i++)p.setXYZ(i,w(p.getX(i)),0,w(p.getZ(i)));
  const LC=new THREE.Color(PRESET.light).multiplyScalar(PRESET.li*(NIGHT?.4:STORM?.12:.34)).toArray(),AM=Q.amb;
  const m=new THREE.ShaderMaterial({uniforms:{t:{value:0},sk:{value:T.texture},fl:FL,fogDensity:{value:s.fog.density},fogColor:{value:s.fog.color}},vertexShader:`uniform float t;varying vec3 P,N0;varying float J,Hh;void main(){vec3 p=position;float r0=length(p.xz),dm=${ostrov?"mix(.12,1.,smoothstep(13.,34.,r0))":pob?"mix(.05,1.,smoothstep(-9.,-46.,p.z))":"1."};vec3 o=p,n=vec3(0.,1.,0.);float j=0.;
   ${W.map(q=>`{float k=${F(q[2])},A=${F(q[3])}*dm*smoothstep(${F(40/q[2]*6)},${F(8/q[2]*6)},distance(p.xz,cameraPosition.xz));vec2 d=vec2(${F(q[0])},${F(q[1])});float f=k*dot(d,p.xz)-${F(q[4])}*t+${F(q[5])},c=cos(f),s=sin(f);o+=vec3(d.x*A*.8*c,A*s,d.y*A*.8*c);n-=vec3(d.x*k*A*c,k*A*.8*s,d.y*k*A*c);j+=k*A*.8*s;}`).join("\n")}
   ${pob?`{float of=-p.z-6.,bz=smoothstep(2.,9.,of)*smoothstep(46.,20.,of);float ph=of*.36+t*1.15+sin(p.x*.045)*1.6+sin(p.x*.13+2.)*.4;float w=pow(.5+.5*sin(ph),3.);float A=${F(.55*sea)}*bz;o.y+=w*A;o.z+=w*A*.7;n.z+=-A*.36*1.5*pow(.5+.5*sin(ph),2.)*cos(ph);j+=w*bz*1.15;o.y+=.1+.13*sin(t*.75+p.x*.05)*smoothstep(-16.,-6.,p.z);}`:""}
   P=o;N0=n;J=j;Hh=o.y;gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);}`,
   fragmentShader:`uniform float t,fl,fogDensity;uniform vec3 fogColor;uniform sampler2D sk;varying vec3 P,N0;varying float J,Hh;${NOISE}
   vec3 skyAt(vec3 d,float l){d.y=abs(d.y)+.012;d=normalize(d);vec2 u=vec2(atan(d.z,d.x)/6.2831853+.5,asin(d.y)/3.1415927+.5);return textureLod(sk,u,0.).rgb;}
   float dt(vec2 p){return vn(p*1.3+vec2(t*.5,t*.3))*.5+vn(p*2.9-vec2(t*.6,-t*.45))*.27+vn(p*6.7+vec2(-t*.9,t*.7))*.13+vn(p*15.+vec2(t*1.3,t))*.06;}
   void main(){vec3 vd=P-cameraPosition;float ds=length(vd);vec3 V=-vd/ds;float e=.03+ds*.004,q=dt(P.xz);vec2 g=(vec2(dt(P.xz+vec2(e,0.)),dt(P.xz+vec2(0.,e)))-q)/e;float k=.34*${F(Math.min(1.3,.5+sea*.5))}/(1.+ds*.018);vec3 N=normalize(normalize(N0)+vec3(-g.x*k,0.,-g.y*k));if(dot(N,V)<.02)N=normalize(N+V*(.03-dot(N,V)));
    float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.);fr*=1./(1.+ds*.0009);vec3 R=reflect(-V,N);vec3 L=${V3(LDIR.toArray())},lc=${V3(LC)},am=${V3(AM)};
    vec3 deep=vec3(.006,.03,.042)*am*3.2+vec3(.004,.026,.03)*lc*max(L.y,.08);float ss=pow(max(dot(-V,L),0.),3.)*.8+.2;vec3 scol=vec3(.02,.2,.17)*(lc*ss*.55+am*.32)*smoothstep(-.1,1.,Hh/${F(.75*sea+.2)})*(1.-max(dot(N,V),0.)*.6);
    vec3 c=mix(deep+scol,skyAt(R,0.),fr);vec3 H=normalize(V+L);float a=.02+ds*.00035,nh=max(dot(N,H),0.),D=a/(3.1416*pow(nh*nh*(a-1.)+1.,2.));c+=lc*min(D*.25*(.02+.98*pow(1.-max(dot(V,H),0.),5.)),60.)*step(0.,L.y)*${STORM?".12":"1."};
    float fb0=fb(P.xz*1.7+vec2(t*.12,0.))*.65+vn(P.xz*9.)*.35;float fo=smoothstep(.42,.85,J*${F(1/Math.max(.45,sea*.55+.25))}*.62+fb0*.62-.1);${ostrov?"float rr=length(P.xz)+(fb(P.xz*.5)-.5)*4.;float wv=sin(rr*1.15+t*1.1+fb0*2.)*.5+.5;fo=max(fo,smoothstep(20.5,15.,rr)*smoothstep(.45,.75,wv*.6+fb0*.62));":pob?"float of=-P.z-6.;float lc2=fb(P.xz*vec2(.55,1.1)+vec2(0.,t*.35));fo=max(fo,smoothstep(17.,3.,of)*smoothstep(.4,.62,lc2+smoothstep(7.,1.,of)*.2));fo=max(fo,smoothstep(.55,1.1,J)*smoothstep(.3,.55,fb0));":""}
    c=mix(c,(lc*(.25+.55*max(dot(N,L),0.))+am*.75)*.62,fo*.85);c*=1.+fl*2.;${FOG("c","vd","fogDensity")}gl_FragColor=vec4(c,1.);}`});
  const o=new THREE.Mesh(G,m);o.frustumCulled=false;o.position.y=0;s.add(o);tick(sec=>{m.uniforms.t.value=sec;m.uniforms.fogDensity.value=s.fog.density});Q.sea=o};
 /* ---------- 5. VOLUMETRICKÉ MRAKY ---------- */
 if(!(MIST&&!STORM)){const S=64,dat=new Uint8Array(S*S*S*2),pts=[4,8,16].map(n=>Float32Array.from({length:n*n*n*3},()=>R())),wor=(q,x,y,z)=>{const n=[4,8,16][q],P=pts[q];x*=n;y*=n;z*=n;const X0=x|0,Y0=y|0,Z0=z|0;let m=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){const i=(X0+a+n)%n,j=(Y0+b+n)%n,k=(Z0+c+n)%n,o=(k*n*n+j*n+i)*3,dx=X0+a+P[o]-x,dy=Y0+b+P[o+1]-y,dz=Z0+c+P[o+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<m)m=d}return 1-Math.min(1,Math.sqrt(m))};
  let i=0;for(let z=0;z<S;z++)for(let y=0;y<S;y++)for(let x=0;x<S;x++){const a=wor(0,x/S,y/S,z/S),b=wor(1,x/S,y/S,z/S),c=wor(2,x/S,y/S,z/S);dat[i++]=Math.min(255,(a*.62+b*.28+c*.1)*255);dat[i++]=Math.min(255,(b*.55+c*.45)*255)}
  const t3=new THREE.Data3DTexture(dat,S,S,S);t3.format=THREE.RGFormat;t3.type=THREE.UnsignedByteType;t3.minFilter=t3.magFilter=THREE.LinearFilter;t3.wrapS=t3.wrapT=t3.wrapR=THREE.RepeatWrapping;t3.unpackAlignment=1;t3.needsUpdate=true;
  const cov=A.has("zatazeno")||TIME==="bourka"?.74:STORM?.68:{den:.47,rano:.46,zapad:.5,cervanky:.54,modra:.48,noc:.36}[TIME]??.47,LCOL=(()=>{const c=new THREE.Color(PRESET.light).toArray(),k=(NIGHT?(TIME==="noc"?.3:.35):STORM?.3:TIME==="den"?1.9:1.25)/EXP;return c.map(v=>v*k)})(),AMB=Q.amb.map(v=>v*(STORM?.7:NIGHT?1:.8));
  const u={n:{value:t3},t:{value:0},ip:{value:new THREE.Matrix4()},cw:{value:new THREE.Matrix4()},cp:{value:new V()},fl:FL,j:{value:0},st:{value:44}};
  const pass=fsq(`precision highp sampler3D;uniform sampler3D n;uniform float t,fl,j,st;uniform mat4 ip,cw;uniform vec3 cp;const float B=620.,Tp=${F(STORM?1900:1500)};
   float den(vec3 p,bool hq){float h=(p.y-B)/(Tp-B);if(h<0.||h>1.)return 0.;vec3 q=p+vec3(t*14.,0.,t*6.);float a=texture(n,q/vec3(5200.,3600.,5200.)).r,b=texture(n,q/1650.+.37).r;float s=a*.68+b*.32;float g=smoothstep(0.,.13,h)*smoothstep(1.,${STORM?".75":".3"},h);s=s*mix(.72,1.,g)-(1.-${F(cov)})*1.0;s=clamp(s*g*4.2,0.,1.);if(hq&&s>0.)s=clamp(s-(1.-texture(n,q/430.+vec3(0.,t*.004,0.)).g)*.42*(1.-s*.55),0.,1.);return s;}
   float hg(float m,float g){return .0796*(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);}
   void main(){vec4 q=ip*vec4(v*2.-1.,1.,1.);vec3 d=normalize((cw*vec4(q.xyz/q.w,0.)).xyz);if(d.y<.012){gl_FragColor=vec4(0.);return;}float a=(B-cp.y)/d.y,b=min((Tp-cp.y)/d.y,a+5200.);float fade=smoothstep(.012,.07,d.y);
    float ds=(b-a)/st,ig=fract(52.9829189*fract(dot(gl_FragCoord.xy+j*5.588,vec2(.06711056,.00583715))));float x=a+ds*ig,T=1.;vec3 c=vec3(0.);vec3 L=${V3([LDIR.x,Math.max(.09,LDIR.y),LDIR.z])};L=normalize(L);float mu=dot(d,L),ph=mix(hg(mu,.72),hg(mu,-.18),.42)*3.4+.16;
    for(int i=0;i<64;i++){if(float(i)>=st||T<.02)break;vec3 p=cp+d*x;float s=den(p,true);if(s>.003){float o=0.,l=38.;vec3 z=p;for(int k=0;k<5;k++){z+=L*l;o+=den(z,k<2)*l;l*=1.75;}float be=max(exp(-o*.011),.62*exp(-o*.0028)),pw=1.-exp(-s*6.);float h=(p.y-B)/(Tp-B);vec3 li=${V3(LCOL)}*be*ph*mix(1.,pw,.55)+${V3(AMB)}*(.42+.75*h);li*=1.+fl*2.4;float dT=exp(-s*ds*.0125);c+=T*li*(1.-dT);T*=dT;}x+=ds;}
    float al=1.-T;float far=1.-exp(-a*a*2.1e-8);vec3 hz=mix(${V3(FA)},${V3(FS)},pow(max(0.,dot(normalize(vec3(d.x,0.,d.z)),${V3(sh.toArray())})),3.));c=mix(c,hz*al,far*.8);gl_FragColor=vec4(c,al)*fade;}`,u);
  let RT=null;const cm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:null},rs:{value:new THREE.Vector2()}},blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.999999,1.);}",fragmentShader:"uniform sampler2D m;uniform vec2 rs;varying vec2 v;void main(){vec2 e=1./rs;vec4 c=texture2D(m,v)*.4+(texture2D(m,v+e*vec2(.8,.3))+texture2D(m,v-e*vec2(.8,.3))+texture2D(m,v+e*vec2(-.3,.8))+texture2D(m,v+e*vec2(.3,-.8)))*.15;gl_FragColor=c;}"}),cq=new THREE.Mesh(new THREE.PlaneGeometry(2,2),cm);cq.frustumCulled=false;cq.renderOrder=-2;s.add(cq);hide(cq);
  Q.mraky=(sec,k=0)=>{const q=r.getDrawingBufferSize(new THREE.Vector2()),w=Math.round(q.x*(Q.q||.4)),h=Math.round(q.y*(Q.q||.4));if(!RT||RT.width!==w||RT.height!==h){RT?.dispose();RT=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false});cm.uniforms.m.value=RT.texture;cm.uniforms.rs.value.set(w,h)}u.t.value=sec*1.6+40;u.j.value=k;u.cp.value.copy(cam.position);u.cw.value.copy(cam.matrixWorld);u.ip.value.copy(cam.projectionMatrixInverse);draw(pass,RT)}}
 /* ---------- 6. POHYBOVÉ ROZMAZÁNÍ: závěrka 180°, víc snímků se sečte do jednoho ---------- */
 Q.blur=(frame,comp,cuts,D)=>{const add=fsq("uniform sampler2D m;uniform float w;void main(){gl_FragColor=vec4(pow(max(texture2D(m,v).rgb,0.),vec3(2.2))*w,1.);}",{m:{value:null},w:{value:1}}),out=fsq("uniform sampler2D m;void main(){gl_FragColor=vec4(pow(max(texture2D(m,v).rgb,0.),vec3(.4545)),1.);}",{m:{value:null}});Object.assign(add.m,{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendEquation:THREE.AddEquation,transparent:true});let B=null;
  return(t,fps,n)=>{const w=r.domElement.width,h=r.domElement.height;if(!B||B.width!==w||B.height!==h){B?.dispose();B=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false})}const cut=[...cuts(),D].filter(c=>c>t+1e-4)[0]??1e9;const o=r.getRenderTarget(),cc=r.getClearColor(new THREE.Color()),ca2=r.getClearAlpha();r.setClearColor(0,0);r.setRenderTarget(B);r.clear();r.setRenderTarget(o);r.setClearColor(cc,ca2);
   for(let k=0;k<n;k++){Q.sub=k;comp.renderToScreen=false;frame(Math.min(t+k/n*.5/fps,cut-1e-3));add.m.uniforms.m.value=comp.readBuffer.texture;add.m.uniforms.w.value=1/n;const ac=r.autoClear;r.autoClear=false;const tm=r.toneMapping;r.toneMapping=THREE.NoToneMapping;r.setRenderTarget(B);r.render(add.sc,ortho);r.setRenderTarget(null);r.toneMapping=tm;r.autoClear=ac}
   Q.sub=0;comp.renderToScreen=true;out.m.uniforms.m.value=B.texture;draw(out,null)}};
return Q}
