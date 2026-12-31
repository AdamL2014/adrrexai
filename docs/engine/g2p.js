/* AdrrexHlas – český přepis textu na hlásky (vlastní, bez cizích knihoven) */
const VOW="aeiouyáéíóúůýě",isV=c=>c&&VOW.includes(c);
const HL={a:"a",á:"aː",e:"e",é:"eː",ě:"e",i:"i",í:"iː",y:"i",ý:"iː",o:"o",ó:"oː",u:"u",ú:"uː",ů:"uː",b:"b",c:"ts",č:"tʃ",d:"d",ď:"ɟ",f:"f",g:"ɡ",h:"h",j:"j",k:"k",l:"l",m:"m",n:"n",ň:"ɲ",p:"p",r:"r",ř:"r̝",s:"s",š:"ʃ",t:"t",ť:"c",v:"v",z:"z",ž:"ʒ"};
const NEZ={b:"p",d:"t",ɟ:"c",ɡ:"k",v:"f",z:"s",ʒ:"ʃ",h:"x","dz":"ts","dʒ":"tʃ","r̝":"r̝̊"},ZNE=Object.fromEntries(Object.entries(NEZ).map(([a,b])=>[b,a]));ZNE.x="ɣ";
const PAR=new Set(["b","d","ɟ","ɡ","z","ʒ","h","dz","dʒ"]),NEP=new Set(["p","t","c","k","s","ʃ","x","ts","tʃ","f"]);
const BEZ=new Set("se na je že nebo do jsou pro za po od si byl být by bylo při byla byly před ze bude byli proti nad budou pod byste jsem jste jsme skrze budete bychom mi budeš budu bych ti mě tě ho mu".split(" "));
const CIZ={adrrex:"adreks",adrrexai:"adreks ej áj",ai:"ej áj",ok:"oukej",okay:"oukej",minecraft:"majnkraft",youtube:"jůťůb",discord:"diskord",roblox:"roubloks",google:"gůgl",windows:"vindous",android:"android",bluetooth:"blůtůs",wifi:"vifi",robot:"robot",online:"onlajn",offline:"oflajn",app:"ep",chat:"čet",live:"lajv",claude:"klód",github:"githab",server:"servr",youtuber:"jůťůbr",cool:"kůl",hello:"helou",sorry:"sory"};
const JED=["nula","jedna","dva","tři","čtyři","pět","šest","sedm","osm","devět","deset","jedenáct","dvanáct","třináct","čtrnáct","patnáct","šestnáct","sedmnáct","osmnáct","devatenáct"],DES=["","","dvacet","třicet","čtyřicet","padesát","šedesát","sedmdesát","osmdesát","devadesát"],STO=["","sto","dvě stě","tři sta","čtyři sta","pět set","šest set","sedm set","osm set","devět set"];
export function cislo(n){n=Math.floor(Math.abs(n));if(n<20)return JED[n];if(n<100)return DES[n/10|0]+(n%10?" "+JED[n%10]:"");if(n<1e3)return STO[n/100|0]+(n%100?" "+cislo(n%100):"");
 if(n<1e6){const t=n/1e3|0,z=n%1e3;return(t===1?"tisíc":cislo(t)+(t%100>1&&t%100<5?" tisíce":" tisíc"))+(z?" "+cislo(z):"")}
 if(n<1e9){const t=n/1e6|0,z=n%1e6;return(t===1?"milion":cislo(t)+(t<5?" miliony":" milionů"))+(z?" "+cislo(z):"")}return String(n).split("").map(x=>JED[+x]).join(" ")}
export function text(t){return String(t).replace(/```[\s\S]*?```/g," ").replace(/https?:\/\/\S+/g," odkaz ").replace(/\p{Extended_Pictographic}|\u200d|\ufe0f/gu," ").replace(/[*_#>`|~\[\]{}<>\\^=]/g," ")
 .replace(/\b(\d{1,2}):(\d{2})\b/g,(_,a,b)=>cislo(+a)+" "+(b==="00"?"nula nula":(b[0]==="0"?"nula ":"")+cislo(+b)))
 .replace(/(\d)[ \u00a0](?=\d{3}\b)/g,"$1").replace(/(\d+)[,.](\d+)/g,(_,a,b)=>cislo(+a)+(+a===1?" celá ":" celých ")+(b[0]==="0"&&b.length>1?"nula ":"")+cislo(+b)+" ").replace(/-(?=\d)/g," mínus ").replace(/\d+/g,x=>" "+(x.length>9?x.split("").map(y=>JED[+y]).join(" "):cislo(+x))+" ")
 .replace(/%/g," procent ").replace(/°C/g," stupňů ").replace(/°/g," stupňů ").replace(/\bKč\b/g,"korun").replace(/€/g," eur ").replace(/\+/g," plus ").replace(/&/g," a ").replace(/@/g," zavináč ").replace(/\bnapř\./gi,"například").replace(/\batd\./gi,"a tak dále.").replace(/\btzv\./gi,"takzvaný").replace(/\btj\./gi,"to je").replace(/\bmj\./gi,"mimo jiné")
 .replace(/[–—;()\/"„“”]/g,", ").replace(/…|\.{2,}/g,"… ").replace(/\n+/g,". ").replace(/\s+/g," ").replace(/ ([,.!?…])/g,"$1").replace(/([,.!?…])\s*[,.]+/g,"$1").replace(/^[\s,.]+/,"").trim()}
function slovo(w){ // -> pole hlásek
 const cz=CIZI.test(w)&&!DOM.test(w)||/(ti|di|ni)ck|iv(n|i|u|a|o|$)|(ti|di|ni)[aeou]|(ti|di|ni)[zs]/.test(w)&&!DOM.test(w);const o=[];for(let i=0;i<w.length;i++){const c=w[i],n=w[i+1],p=w[i-1];
  if(c==="c"&&n==="h"){o.push("x");i++;continue}
  if(c==="d"&&n==="ž"){o.push("dʒ");i++;continue}
  if(c==="q"){o.push("k","v");if(n==="u")i++;continue}if(c==="w"){o.push("v");continue}if(c==="x"){o.push("k","s");continue}if(c==="ö"||c==="ü"||c==="ä"){o.push({ö:"e",ü:"i",ä:"e"}[c]);continue}
  if(c==="n"&&n==="n"&&"iíě".includes(w[i+2]||"-")){continue}if(c==="e"&&n==="j"&&!isV(w[i+2])&&w[i+2]&&p==="n"&&i===1){o.push("eɪ");i++;continue}if("dtn".includes(c)&&n&&"iíě".includes(n)&&!(n==="i"&&cz)){o.push({d:"ɟ",t:"c",n:"ɲ"}[c]);continue}
  if(c==="ě"){if(p&&"bpvf".includes(p))o.push("j");else if(p==="m")o.push("ɲ");o.push("e");continue}
  if(c==="o"&&n==="u"){o.push("oʊ");i++;continue}if((c==="a"||c==="e")&&n==="u"){o.push(c+"ʊ");i++;continue}
  if((c==="i"||c==="y"||c==="í")&&n&&"aeouáéóúůií".includes(n)){o.push(HL[c],"j");continue}
  if(c===p&&!isV(c)&&o.length)continue;if(c==="n"&&p==="n"&&o.length)continue;
  if(HL[c])o.push(HL[c])}
 return o}
/* cizí slova: tvrdé di/ti/ni (politika, tradice, organismus) */
const DOM=/(ničk|dičk|tičk|děti|lidi|nikd|niko|nic|divad|div[oýn]|tich|dík|dít|níz|jediný|hodin|rodin|kniz|maličk|platil|chodi|vidi|nikam|jednotli|většin|styd|letišt|tisk|tisíc|[^r]init$|vznik|jedin|latin(?!k)|ucti|citi)/;
const CIZI=/(polit|autori|kriti|prakti|takti|stati|tradi|radi|medi|audi|studi|indi|ameri|organi|mini|uni|kani|techni|mechani|kalif|tele|foto|anim|komuni|admini|ini|defini|finan|muni|parti|arti|multi|anti|opti|moti|akti|efekti|objekti|konti|insti|festi|identi|sorti|magneti|geneti|energeti|atlanti|roma?nti|informati|automati|matemati|temati|kosmeti|esteti|sportovi|diskuti|diagn|dikt|diam|disk|dino|digit|dimen|dipl|direk|diser|div(iz|er)|kandid|kredit|edit|medit|tradi|titul|tiger|tital|tip|timing|botani|kroni|elektroni|klini|pani[kc]|uniform|univerz|univer|unik|nikl|nik[aoé]|negati|alternati|kreati|relati|konzervati|legislati|pozitiv|negativ|kvantit|kvalit|partn|marti|martin|valenti|konstanti|argenti|palesti|platin|latin|marin|turisti|realisti|logisti|statisti|specialisti|plasti|elasti|fantasti|gymnasti|bandit|granit|unit|limit|vitamin|monit|harmoni|ceremoni|koloni|sympati|garanti|demokrati|republikáni|studie|melodi|komedi|tragedi|ironi|symfoni|telefoni|benz|akadem|sezóni|region|milion|bilion|junior|senior|opinion|union|tibet|tiket|jordáni|litvinov|patic|rutin|kabinet|animac|minim|maxim|nominac|termin|semin|kondi|expedi|audit|konti|prezidenti?s|identit|entit|optim|ultim|intim|legitim|marit)/;
const jeV=h=>/^[aeiou]/.test(h);
function spodoba(o,next){ // zvuková spodoba uvnitř slova i na konci
 for(let i=o.length-1;i>=0;i--){const n=i+1<o.length?o[i+1]:next;
  if(o[i]==="r̝"){if(i>0&&NEP.has(o[i-1])||n==null&&i===o.length-1||NEP.has(n))o[i]="r̝̊";continue}
  if(n==null){if(NEZ[o[i]])o[i]=NEZ[o[i]];continue}
  if(NEP.has(n)||n==="r̝̊"&&NEP.has(o[i])){if(NEZ[o[i]])o[i]=NEZ[o[i]]}else if(PAR.has(n)&&!(n==="h"&&o[i]==="s"))if(ZNE[o[i]])o[i]=ZNE[o[i]]}
 for(let i=0;i<o.length;i++){if(o[i]==="r̝"&&i&&NEP.has(o[i-1]))o[i]="r̝̊";if(o[i]==="n"&&(o[i+1]==="k"||o[i+1]==="ɡ"))o[i]="ŋ";
  if((o[i]==="r"||o[i]==="l")&&!(i&&jeV(o[i-1]))&&!(i+1<o.length&&jeV(o[i+1]))&&!(o[i]==="l"&&!i)&&(i||o[1]&&!jeV(o[1])))o[i]+="̩"}
 return o}
const slab=h=>jeV(h)||h.endsWith("̩");
export function hlasky(t){t=text(t).toLowerCase();const out=[],cast=t.match(/[a-záčďéěíňóřšťúůýžöüäqwx]+|[.,!?…:]/g)||[];const S=[];
 for(const c of cast){if(/[.,!?…:]/.test(c)){S.push(c==="…"?".":c);continue}let cc=CIZ[c];if(!cc)for(const k in CIZ)if(k.length>5&&c.startsWith(k)&&c.length<k.length+5)cc=CIZ[k]+c.slice(k.length);for(const w of(cc||c).split(" "))S.push(w.length>1&&w.length<5&&!/[aeiouyáéíóúůýělr]/.test(w)?[...w].map(z=>({b:"bé",c:"cé",d:"dé",f:"ef",g:"gé",h:"há",j:"jé",k:"ká",m:"em",n:"en",p:"pé",q:"kvé",s:"es",t:"té",v:"vé",x:"iks",z:"zet"}[z]||z)).join(""):w)}
 for(let i=0;i<S.length;i++){const w=S[i];if(/[.,!?…:]/.test(w)){out.push(w);continue}
  const sam=/^[kvsz]$/.test(w),dal=S[i+1]&&/[a-zá-ž]/.test(S[i+1])?slovo(S[i+1])[0]:null;let h=spodoba(slovo(w),dal&&(PAR.has(dal)||NEP.has(dal)||sam)?dal:null);
  if(!sam&&!BEZ.has(w)){let nn=0;const vk=h.filter(slab).length;h=h.flatMap(x=>{if(!slab(x))return[x];const k=nn++;return[(k===0?"ˈ":k%2===0&&k<vk-1?"ˌ":"")+x]})}else if(!sam&&h.filter(slab).length>1){let d=0;h=h.map(x=>slab(x)&&!d++?"ˌ"+x:x)}
  if(out.length)out.push(" ");out.push(...h)}
 return out.join("")}
/* na čísla pro model: ^ _ h _ l _ $ */
export function kody(ph,map){const o=[1];const P=map["_"][0];o.push(P);for(const c of ph.normalize("NFD")){const m=map[c];if(m){o.push(...m,P)}}o.push(2);return o}
