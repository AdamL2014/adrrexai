/* Zadání pro AI: kostičkové postavy, zvířata a předměty do her */
export const jsonZ=t=>{t=String(t||"");const a=t.indexOf("{"),b=t.lastIndexOf("}");if(a<0||b<a)return null;let s=t.slice(a,b+1);for(const f of[x=>x,x=>x.replace(/\/\/[^\n"]*$/gm,"").replace(/,\s*([}\]])/g,"$1")])try{return JSON.parse(f(s))}catch{}return null};
export const PLAN_PROMPT=zmena=>`<file-map>KOSTIČKOVÉ POSTAVY DO HER. Jsi výtvarník herních postav. NEPIŠ žádný kód ani JSON s rozměry, model postaví dílna AdrrexAI. Odpověz jednou krátkou větou a pod ni dej PŘESNĚ jeden blok:
\`\`\`adrrex-blok
{"nazev":"Název","druh":"postava|zvire|drak|predmet","popis":"2–4 věty: barvy, oblečení, co má na hlavě, na zádech a v ruce, výraz, póza, čím je výjimečná, jaký pohyb jí sedí"}
\`\`\`
Vymysli ji zajímavě: 3–4 sladěné barvy, jeden výrazný doplněk, jasná silueta. Známé postavy z her a filmů nenapodobuj, vymysli vlastní.${zmena?" Uživatel chce ZMĚNU hotové postavy: popiš celou upravenou postavu, název nech stejný.":""}</file-map>

`;
const DOK=`Jsi špičkový výtvarník kostičkových postav (velká hlava, pixelová textura, natočené kvádry). Vrať JEN jeden JSON, nic jiného. Klíče, které nepotřebuješ, vynech. Barvy vždy "#rrggbb".

{
"nazev":"…","druh":"postava|zvire|drak|predmet","pozadi":"#tmavá barva",
"hlava":{"kuze":"#","vlasy":{"styl":"ofina|jezek|kratke|dlouhe|culik|copy|mohawk|zadne","barva":"#","doplnek":"# gumička","vousy":true},"oci":{"barva":"#","styl":"klid|nastvane|vesele|svitici"},"usta":"usmev|zuby|vazne|otevrena|smutna|tesaky|zadne",
 "pokryvka":{"typ":"sluchatka|rytir|skafandr|kapuce|cepice|ksiltovka|klobouk|koruna|ninja|rohy|usi|bryle|zadna","barva":"#","barva2":"#","doplnek":"#","svit":"# svítící díly","rohy":true,"usi":true,"bryle":"#"}},
"telo":{"odev":"mikina|brneni|skafandr|oblek|tunika|robot|tricko","postava":"normalni|silna|mala","barva":"# hlavní","barva2":"# druhá","doplnek":"# zvýraznění","svit":"#","kalhoty":"#","pas":"#","chranice":"# ramena a kolena","pruh":"#","sala":"#","kapsicky":"#","kratkyRukav":true,"znak":{"kresba":["..a..",".aaa.","..a.."],"barvy":{"a":"#"},"svit":true}},
"ruce":{"rukav":"#","pruh":"#","manzeta":"#","rukavice":"#"},"nohy":{"barva":"#","boty":"#","pruh":"#"},
"zada":{"typ":"batoh|jetpack|plast|kridla|toulec|mec","barva":"#","doplnek":"#"},   kridla mají navíc "druh":"pera|netopyr"
"ocas":{"barva":"#","konec":"#","vzor":"srst|supiny","hunaty":true},
"vRuce":{"typ":"mec|sekera|hul|ovladac|raketa|stit|kytara|lucerna|pochoden|palice|luk|kniha|pistole|krumpac","barva":"#","doplnek":"#","rukojet":"#","svit":"#","delka":24,"velikost":1},"vLeve":{"typ":"stit|lucerna|…"},
"poza":"opreny (o meč, hůl, sekeru)|nadhlavou|rucevbok|boj|zvednuta|",
"navic":[{"kost":"hlava","p":[x,y,z],"s":[š,v,h],"rot":[rx,ry,rz],"barva":"#","vzor":"latka|kov|kuze|vlasy|srst|supiny|drevo|kamen|krystal|hladka","svit":false}],
"animace":[{"nazev":"kouzlo","delka":1.5,"smycka":true,"kosti":{"prava_ruka":[[0,0,0,0],[0.4,-150,0,-10],[1,0,0,0]],"hlava":[[0,0,0,0],[0.4,-12,0,0],[1,0,0,0]]}}],
"start":"klid"
}

PRO ZVÍŘE A DRAKA místo oblečení: "telo":{"barva":"#","barva2":"# břicho","doplnek":"#","vzor":"srst|supiny|kuze|kamen","vyska":10,"delka":20,"sirka":11,"nohy":9,"krk":1–5,"skvrny":"#","pruhy":"#","hriva":"#","ostny":"#","sedlo":"#","ponozky":"#","tlapky":"#","drapy":true},"hlava":{"velikost":1,"cumak":"zadny|kratky|stredni|dlouhy","usi":"spicate|kulate|dlouhe|sklopene|zadne","usi2":"#","maska":"# světlá tvář","nos":"#","oci":{…},"rohy":"#","hrivka":"#"},"kridla":{"typ":"pera|draci","barva":"#","velikost":1.2},"ocas":{"dilu":4,"delka":4,"tloustka":4,"hunaty":true,"konec":"#","hrot":"#"}.
PRO PŘEDMĚT: "druh":"predmet","vec":{"typ":"mec|…","barva":"#","doplnek":"#","rukojet":"#","svit":"#","delka":24} a zdobení v navic (střed rukojeti je v [0,0,0], věc míří nahoru po +y; čepel meče začíná na y=6 a je 4 široká, 1.6 hluboká). Přidej aspoň 6 kostek v navic, ať je výrazný.

KOSTI A MÍRY (jednotka = 1 pixel, +x vlevo z pohledu postavy, +y nahoru, +z dopředu; p je od kloubu kosti):
hlava: kloub u krku, hlava zabírá x −8…8, y 0…14, z −6.6…7.4, obličej je vpředu na z=7.4, oči na y=6 až 8. hrud: x −7…7, y 0…11, předek z=4.6, záda z=−4.5. telo (boky). rameno_p, rameno_l: paže visí dolů y 2…−7, šířka 6. predlokti_p, predlokti_l: y 0…−9, dlaň na y=−7.6. stehno_p/l, lytko_p/l (bota y −7…−3). Zvíře: hlava kloub v zátylku, hlava dopředu z 0…10, y −2…9; hrud, telo; drak i kridlo_l, kridlo_p, ocas1…
navic: 4–12 kostek, které dělají postavu výjimečnou (jizva, náušnice, přívěsek, peří za uchem, nášivka, šrouby, krystaly na ramenou, květina). Musí se dotýkat těla a vyčnívat aspoň o 0.5. Nedávej je přes oči.
animace: postava už umí klid, chuze, beh, utok, mavani, tanec, radost a let. Přidej 1 vlastní, která sedí k její povaze. Časy jsou 0–1, úhly ve stupních [čas,rx,ry,rz,px,py,pz]. prava_ruka rx −90 = předpažit, −170 = nad hlavu; leva_ruka rz 90 = upažit, prava_ruka rz −90; pravy_loket rx −90 = ohnout. Používej jen: prava_ruka, leva_ruka, pravy_loket, levy_loket, prava_noha, leva_noha, prave_koleno, leve_koleno, hlava, hrud, telo, koren (posun). Začátek a konec smyčky stejné.
BARVY: nech odstíny syté a odlišné od sebe, hlavní + druhá + zvýraznění + jedna svítící. Nepoužívej čistě černou ani čistě bílou. Nenapodobuj známé postavy.`;
const PRIK=`PŘÍKLAD (jiná postava, neopisuj ji):
{"nazev":"Bouřková inženýrka","druh":"postava","pozadi":"#151a26","hlava":{"kuze":"#8f5a3c","vlasy":{"styl":"copy","barva":"#e9edf5","doplnek":"#ffd23f"},"oci":{"barva":"#35d6ff","styl":"klid"},"usta":"usmev","pokryvka":{"typ":"bryle","barva":"#c07a35","svit":"#8ff3ff"}},"telo":{"odev":"mikina","barva":"#2c4a6e","barva2":"#ffd23f","doplnek":"#e2703a","pas":"#6b4428","kapsicky":"#8a5a33","znak":{"kresba":["..yy","..y.",".yyy","..y.",".y.."],"barvy":{"y":"#ffd23f"},"svit":true}},"ruce":{"pruh":"#ffd23f","rukavice":"#6b4428"},"nohy":{"barva":"#39404f","boty":"#6b4428"},"zada":{"typ":"jetpack","barva":"#b9824a","doplnek":"#ffd23f","svit":"#7cf3ff"},"vRuce":{"typ":"palice","barva":"#a7b0bf","doplnek":"#ffd23f"},"navic":[{"kost":"hrud","p":[7.6,9.5,-1],"s":[2,3,2],"rot":[0,0,-20],"barva":"#7cf3ff","vzor":"krystal","svit":true},{"kost":"hrud","p":[-7.6,9.5,-1],"s":[2,3,2],"rot":[0,0,20],"barva":"#7cf3ff","svit":true},{"kost":"hlava","p":[-8.6,5,0],"s":[1,2,1],"barva":"#ffd23f","vzor":"kov"},{"kost":"predlokti_l","p":[0,-3,3.8],"s":[4,3,1.4],"barva":"#39404f","vzor":"kov"},{"kost":"predlokti_l","p":[0,-3,4.7],"s":[2.6,1.6,0.6],"barva":"#7cf3ff","svit":true}],"animace":[{"nazev":"privolat_blesk","delka":1.6,"smycka":true,"kosti":{"prava_ruka":[[0,0,0,0],[0.35,-168,0,-6],[0.6,-168,0,-6],[1,0,0,0]],"pravy_loket":[[0,0,0,0],[0.35,-8,0,0],[1,0,0,0]],"hlava":[[0,0,0,0],[0.35,-20,0,0],[0.6,-20,0,0],[1,0,0,0]],"koren":[[0,0,0,0,0,0,0],[0.3,0,0,0,0,-1.4,0],[0.45,0,0,0,0,2.4,0],[0.6,0,0,0,0,0,0],[1,0,0,0,0,0,0]]}}]}`;
export const zadani=(ask,J,stary)=>DOK+"\n\n"+PRIK+"\n\nPŘÁNÍ UŽIVATELE: "+ask+""+(J.popis&&J.popis!==ask?"\nNÁVRH: "+JSON.stringify({nazev:J.nazev,druh:J.druh,popis:J.popis}):"\nVymysli ji sám zajímavě: jasná silueta, 3–4 sladěné barvy, jeden výrazný doplněk, vlastní jméno. Drž se přesně toho, co uživatel chce, a hry ani jiné značky nezmiňuj.")+(stary?"\n\nSOUČASNÁ POSTAVA (proveď jen požadovanou změnu, zbytek nech stejný):\n"+JSON.stringify(stary):"")+"\n\nVrať celý JSON.";

/* ---------- AI navrhne postavu sama v úsporném zápisu: proporce, každý díl i pohyb. napad.js ho jen přeloží. ---------- */
import {rozvin} from "./napad.js?v=2";
const NAPAD=dr=>`Jsi špičkový výtvarník kostičkových herních postav. Navrhni VLASTNÍ originální tvar podle přání. Vrať JEN jeden JSON, stručně, bez komentářů a mezer.
{"nazev":"české jméno","druh":"drak|zvire|postava|predmet","barvy":["#1 hlavní","#2 břicho/druhá","#3 zvýraznění","#4 svítící","#5","#6"],…,"dily":[…],"pohyb":{"nazev":"rev","delka":2,"kosti":{"hlava":[[0,0,0,0],[0.4,-25,0,0],[1,0,0,0]]}}}
Barvy všude jinde piš číslem 1–6.
${/^$|drak|zvire/.test(dr)?`drak, zvire: "telo":{"vyska":6-18,"delka":11-34,"sirka":6-19,"nohy":4-18,"krk":1-5,"vzor":"u|s|m|c","skvrny":3,"pruhy":3,"hriva":3},"hlava":{"velikost":0.7-1.6,"cumak":"zadny|kratky|stredni|dlouhy","usi":"zadne|spicate|kulate|dlouhe|sklopene","oci":4,"sviti":1,"zamracene":1},"kridla":{"typ":"blana|pera","barva":2,"velikost":0.5-2.2} nebo 0,"ocas":{"dilu":2-7,"delka":2-9,"tloustka":2-10,"hunaty":1}
`:""}${/^$|postava/.test(dr)?`postava: "odev":"mikina|tricko|brneni|skafandr|oblek|tunika|robot","vlasy":["ofina|jezek|kratke|dlouhe|culik|copy|mohawk|zadne","#"],"hlava":{"kuze":"#","oci":4,"usta":"usmev|zuby|vazne|tesaky","vousy":1},"telo":{"postava":"silna|mala","kalhoty":5,"boty":6,"rukavice":3,"pas":6},"pokryvka":["sluchatka|rytir|skafandr|kapuce|cepice|klobouk|koruna|ninja",3],"zada":["batoh|jetpack|plast|perakridla|blanakridla",2],"vruce":["mec|sekera|hul|stit|luk|palice|kytara|lucerna|kniha|pistole|ovladac",5]
`:""}${/^$|postava|predmet/.test(dr)&&dr!=="postava"?`predmet: "vec":{"typ":"jako vruce","delka":12-44,"sirka":3-9}, díly lep na část "vec"
`:""}DÍLY dělají tvar: rohy, hřebeny, ostny, pláty, šupiny, krystaly, límce, tesáky, zbroj, ozdoby. ${dr==="drak"?"14–20":"8–14"} dílů, každý musí být vidět. Základ sám rohy, ostny ani pláty nemá.
["část","strana",u,v,šířka,hloubka,délka,náklon1,náklon2,barva,"vzor"]
část: hlava, cumak, krk1..5, trup, zadek, ocas1..7, ocas (konec), prednohy, zadnohy, kridlo, ruka, predlokti, noha, bota, vec
strana: n nahoře, d dole, p vpředu, z vzadu, b oba boky. u,v od -1 do 1 říkají kde na ploše: n,d u=do strany v=dopředu; p,z u=do strany v=nahoru; b u=dopředu v=nahoru. Co není uprostřed, zrcadlí se samo.
délka = jak daleko díl trčí, v pixelech (hlava má asi 11, trup 13). náklon1 dopředu (u p,z nahoru), náklon2 do stran (u b nahoru), ve stupních, záporně opačně.
["+",šířka,hloubka,délka,náklon1,náklon2,barva,"vzor"] navazuje na konec předchozího dílu: tak děláš zahnuté rohy, parohy a dlouhé ostny, pokaždé tenčí.
vzor: l látka, k kov, c kůže, v vlasy, s srst, u šupiny, d dřevo, m kámen, r krystal, g rohovina; s hvězdičkou "r*" svítí.
Příklad zápisu rohu: ["hlava","n",0.6,-0.5,3,3,5,-30,20,5,"g"],["+",2,2,4,15,35,5,"g"]
pohyb: 1 vlastní, sedí k povaze; [čas 0–1,rx,ry,rz]; kosti: hlava, krk1, celist, trup, ocas1, kridlo_l, kridlo_p, prava_ruka, leva_ruka, pravy_loket, levy_loket. Nejvýš 3 kosti.
Velké tvary napřed, pak detaily; jasná silueta; barvy syté a odlišné, ne čistě černá ani bílá. Co uživatel řekl, dodrž přesně. Hry a značky nezmiňuj, známé postavy nenapodobuj.`;
/* zadání obsahuje jen to, co se k přání hodí; když druh nejde poznat, pošle se celé */
export const druhZ=ask=>{const t=String(ask||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),d=/\b(drak|drac)/.test(t),p=/\b(rytir|robot|kouzeln|carodej|astronaut|kosmonaut|clovek|kluk|holk|hrdin|ninj|pirat|vojak|kral|princ|lovec|lovky)/.test(t),z=/\b(kock|kocour|pes|psa|pejs|vlk|lisk|lisak|medved|kralik|lva|jelen|jednoroz|kone)/.test(t);return d+p+z!==1?"":d?"drak":z?"zvire":"postava"};
export const kratkeZadani=(ask,stary)=>NAPAD(stary?.druh&&/^(drak|zvire|postava|predmet)$/.test(stary.druh)?stary.druh:druhZ(ask))+"\n\nPŘÁNÍ: "+ask+(stary?"\nSOUČASNÁ POSTAVA (změň jen to, co chce, zbytek opiš):\n"+JSON.stringify(stary):"");
export async function navrhni({ask,J,stary,ai}){
 if(stary&&!stary.kratce){/* starší postava bez úsporného zápisu */let ch="";for(let k=0;k<2;k++){const t=await ai("zenith",[{role:"user",content:zadani(ask,J,stary)+ch}],3600,"low"),Z=jsonZ(t);if(Z&&typeof Z==="object"&&(Z.hlava||Z.telo||Z.vec||Z.vRuce)){Z.nazev=String(Z.nazev||J.nazev||"Postava").slice(0,40);Z.druh=Z.druh||J.druh||"postava";return Z}ch="\n\nMinule to nebyl platný JSON. Vrať jen čistý JSON bez komentářů."}throw new Error("AI neposlala platný návrh")}
 const chce=ask+(J.popis&&J.popis!==ask?"\nPopis: "+J.popis:"");for(let k=0;k<2;k++){const N=jsonZ(await ai("zenith",[{role:"user",content:kratkeZadani(chce,stary?.kratce)+(k?"\n\nMinule to nebyl platný JSON s díly. Vrať jen čistý JSON.":"")}],2200,"low",true));if(N&&typeof N==="object"&&(N.dily?.length||stary)){if(stary){N.druh=N.druh||stary.kratce.druh;N.nazev=N.nazev||stary.nazev}return rozvin(N)}}
 throw new Error("AI neposlala platný návrh")}
