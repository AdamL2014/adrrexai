/* AdrrexModelář 1.0 – postup 3D umělce: plán → stavba → kontrola ze 4 stran → oprava. © AdrrexStudio */
export const API=`STAVEBNICE (JavaScript, vše jsou hotové globální funkce, nic neimportuj, žádné HTML):
Jednotky metry, y = nahoru, model kouká po +z, x = do stran (střed modelu x=0), stojí na y=0. rot:[x,y,z] v radiánech. zrcadlo:true = přidá druhou stranu (překlopí podle x), takže páry (oči, uši, nohy, kola, křídla) piš JEN JEDNOU s kladným x.
mat(druh,barva,{barva2,drsnost,relief}) druhy: lak, matny_lak, kov, kartac, litina, rez, chrom, zlato, plast, guma, sklo, drevo, kura, kamen, beton, omitka, cihla, taska, hlina, latka, kuze, plet, srst, peri, supiny, kost, keramika, svit (svítí), list, led, voda, papir. Kresbu i nerovnost povrchu dělá materiál sám.

A) ORGANICKÉ TVARY (zvířata, lidi, draci, ovoce, kmeny, skály, hlína) = hmota. Tvary uvnitř se SLIJÍ do jednoho hladkého těla:
hmota("telo",{mat:mat("srst","#c8632a"),k:.05,srst:{delka:.03}},h=>{ ... })   // k = jak moc se tvary slévají (cca 3–6 % velikosti); srst jen u chlupatých, delka v metrech; detail:1.4 = jemnější síť
 h.elipsoid([x,y,z],[rx,ry,rz],o)  h.koule(p,r,o)  h.kapsle(a,b,r1,r2,o) (kužel se zaoblením: nohy, čumák, prsty, rohy)  h.krivka([[x,y,z],…],[r1,r2,…],o) (ocas, krk, nohy s klouby, chapadla)  h.kvadr(p,[sx,sy,sz],{r,…})  h.torus(p,R,r,o)
 o = {barva:"#…",k:.02,rot:[…],zrcadlo:true,srst:.3 (násobek délky: čumák .1, nohy .25, ocas 1.6),ubrat:true (vykrojí: tlama, oční důlek, nozdry),barvi:true (jen přebarví oblast, nepřidá hmotu)}
 h.barvy((x,y,z,n)=>"#…" | ["#…",0–1] | null)  // vzor na povrchu: břicho, ponožky, pruhy, skvrny; n = normála
 h.sum(velikost,hustota)  // drobné nerovnosti (skála, kůra)
oko({p,r,duhovka:"#…",smer:[x,y,z],zornice:"kulata|svisla|vodorovna",velikost:.6–.95,zrcadlo:true})  // hotové oko s odleskem, samo dosedne na povrch hlavy. velikost .9 = zvíře (skoro žádné bělmo), .6 = člověk

B) PŘESNÉ TVARY (auta, stroje, zbraně do her, nábytek, budovy, roboti). Každý díl má n:"jméno", p:[x,y,z] = STŘED dílu, mat:
kvadr({n,p,s:[šířka x,výška y,hloubka z],r:zaoblení,mat})  koule({n,p,r nebo s:[…],cast:.5 = polokoule,mat})
valec({n,p,r,r2,v:délka,osa:"x|y|z",dutina:vnitřní poloměr,mat}) nebo valec({n,a:[…],b:[…],r,r2,mat})  torus({n,p,R,r,osa,mat})
rotace({n,p,osa,profil:[[poloměr,výška],…],hladke:true,mat}) = vše kulaté ze soustruhu: váza, láhev, rukojeť, věž, tryska, sloup, kupole
prurezy({n,osa:"z",rezy:[{t:poloha na ose,w:šířka,h:výška,x:posun,y:posun,e:2 elipsa – 8 hranaté,zuz:0–.6 zúžení nahoře},…],konec:0–1 zaoblení konců,mat}) = hladce spojí řezy: karoserie, kapota, trup lodi a letadla, křídla (osa:"x"), čepel, helma, boty. Dej 4–9 řezů. ostre:true = rovné přechody
vytah({n,p,osa:"z",tvar:[[x,y],…] nebo SVG cesta,diry:[…],hloubka,hrana,hladke,mat}) = vytažený obrys (osa:"x": tvar je [z,y], osa:"y": tvar je [x,z]): ozubené kolo, štít, okenní rám, boční profil
trubka({n,body:[[x,y,z],…],r nebo [r1,r2],mat})  kolo({p,r,w:šířka,paprsky:5,vzorek:24,mat,zrcadlo}) = hotové kolo s pneumatikou a ráfkem (osa x)
napis({t:"TEXT",p,rot,s:[š,v],barva,pozadi})  odecti(dil,nastroj1,nastroj2…) = vyřízne díry (podběhy, okna, dveře)
skupina({n,p,rot,scale,zrcadlo},()=>{…}) = díly uvnitř mají polohu vůči skupině  kruh(pocet,(uhel,i)=>{…})  nahoda(a,b)
Obyčejný JS (for, const, funkce, sin, cos, PI) je povolený.`;
const PR1=`hmota("liska",{mat:mat("srst","#c8632a"),k:.05,srst:{delka:.035}},h=>{
 h.elipsoid([0,.47,0],[.13,.14,.3]);h.elipsoid([0,.45,-.22],[.12,.14,.15]);h.elipsoid([0,.48,.24],[.11,.15,.13]); // trup, zadek, hrudník
 h.kapsle([0,.52,.3],[0,.68,.42],.1,.085);h.elipsoid([0,.72,.47],[.095,.085,.11],{srst:.5}); // krk, lebka
 h.kapsle([0,.7,.53],[0,.675,.66],.05,.022,{srst:.15,barva:"#e8d9c5"}); // čenich
 h.kapsle([.055,.78,.44],[.085,.9,.42],.04,.008,{zrcadlo:true,srst:.3,k:.02}); // uši
 h.krivka([[.08,.4,.22],[.08,.2,.2],[.08,.04,.22]],[.06,.032,.028],{zrcadlo:true,srst:.25}); // přední nohy
 h.krivka([[.08,.42,-.24],[.09,.25,-.2],[.09,.15,-.32],[.09,.04,-.28]],[.085,.05,.028,.026],{zrcadlo:true,srst:.25}); // zadní: stehno, koleno dopředu, hlezno dozadu
 h.krivka([[0,.5,-.35],[0,.42,-.55],[0,.36,-.75],[0,.42,-.95]],[.04,.08,.09,.03],{srst:1.6}); // ocas
 h.barvy((x,y,z,n)=>z<-.86?"#f5efe6":y<.17&&z>-.5?"#2a1a14":(n.y<-.5&&y>.3)?"#f0e6d8":null)});
koule({n:"čumák",p:[0,.69,.675],r:[.02,.016,.016],mat:mat("kuze","#111111")});
oko({p:[.055,.745,.545],r:.017,duhovka:"#b5711d",smer:[.6,.15,1],velikost:.9,zrcadlo:true});`;
const PR2=`const lak=mat("lak","#b3121d"),cerna=mat("plast","#14161b");
const k=prurezy({n:"karoserie",mat:lak,rezy:[{t:-2.1,w:1.6,h:.5,y:.66,e:4},{t:-1.4,w:1.85,h:.62,y:.64,e:5},{t:0,w:1.8,h:.56,y:.58,e:5},{t:1.3,w:1.84,h:.52,y:.56,e:5},{t:2.1,w:1.5,h:.34,y:.5,e:4}]});
odecti(k,...[-1.3,1.35].map(z=>valec({osa:"x",p:[0,.34,z],r:.39,v:2.2}))); // podběhy
prurezy({n:"kabina",mat:mat("sklo","#10141c"),rezy:[…]});for(const z of[-1.3,1.35])kolo({p:[.8,.34,z],r:.34,w:.24,zrcadlo:true});
kvadr({n:"světlomet",p:[.55,.55,2.02],s:[.35,.1,.12],mat:mat("svit","#fff6dd"),zrcadlo:true});`;
/* znalosti o stavbě těla a konstrukci: přidají se jen ty, které se k zadání hodí */
const ZN=[
[/pes|psa|pejs|vl[kc]|li[sš][kc]|ko[cč][ki]|kocour|lev|lv|tyg|medv|k[uů][nň]|kon[ěi]|jelen|srn|kr[aá]v|bejk|b[ýy]k|slon|[žz]iraf|zebr|ovc|ov[cč]|kr[aá]l[ií]|my[sš]|prase|dino|rex|drak|jednoro|zv[ií][rř]|gepard|panter|nosoro|velbl|hroch/i,"ČTYŘNOŽEC: trup = 3 překryté elipsoidy (hrudník nejhlubší, břicho užší, zadek), lopatka a stehno jako ploché elipsoidy na boku trupu. Přední noha: loket dozadu, zápěstí, tlapka/kopyto dopředu. Zadní noha: koleno dopředu, hlezno výrazně dozadu, pak svisle dolů. Nohy u kořene silné, dole tenké. Hlava = lebka + líce + čenich (kratší než lebka u kočky, dlouhý u koně), spodní čelist zvlášť, uši s barevným vnitřkem (barvi:true). Chodidla v y=poloměr, všechny čtyři na zemi. Kopyta/drápy jako samostatné díly mat kost."],
[/drak|dra[cč]|wyvern|netop/i,"DRAK: esovitý krk z krivka s klesajícím poloměrem, mohutný hrudník, ocas stejně dlouhý jako trup s krkem, hřeben trnů od hlavy po ocas v cyklu for (kuželky z kapsle, velikost podle polohy na křivce), rohy dozadu. Křídla: 4 prstové kosti (trubka) vějířem ze zápěstí a mezi nimi blána = tenká hmota nebo vytah s prověšeným okrajem, mat kuze, rozpětí aspoň 1,5násobek délky trupu. Kůže mat supiny, břicho světlejší přes barvy()."],
[/pt[aá][kc]|orel|orl|sov[auy]|papou|hol[ou]b|slep|kuře|kohout|labu|[čc][aá]p|tu[čc][nň]|racek|havran|kachn|sokol/i,"PTÁK: vejčité tělo skloněné dozadu, hlava plynule navazuje, zobák = 2 díly (horní delší a zahnutý) mat kost, oko z boku hlavy. Složené křídlo = ploché elipsoidy na boku + 6–9 letek (ploché kapsle/vytah) ve vějíři dozadu. Ocasní pera do vějíře. Nohy tenké, 3 prsty dopředu a 1 dozadu, s drápy. mat peri."],
[/[čc]lov[ěe]k|mu[žz]|[žz]en[auy]|kluk|hol[kč]|postav|figur|ryt[ií][řr]|vojak|voj[aá]k|robot|hrdin|ninja|pir[aá]t|zombie|elf|gobl|trpasl|android|astronau|kosmonau|babi[čc]|d[ěe]d/i,"POSTAVA: výška = 7,5 hlavy (stylizovaná 4–5). Rozkrok v polovině výšky, kolena ve čtvrtině, lokty u pasu, zápěstí u rozkroku, ramena široká 2 hlavy. Tělo jako hmota: hrudní koš, pás užší, pánev, krk, hlava = lebka + čelist. Obličej: oči v PŮLCE výšky hlavy, nos, rty, uši, obočí, vlasy jako samostatná hmota z pramenů. Ruce: dlaň + 5 prstů z kapslí. Oblečení jako samostatné, o kus větší hmoty (bunda, kalhoty, boty s podrážkou) + detaily (límec, pásek, přezka, kapsy, švy). Robot: panely z kvadr/prurezy se spárami, klouby z válců, hadice, píst, světla, šrouby."],
[/aut[oa]|auť|formul|k[aá]ra|d[zž][ií]p|n[aá]kla[dď]|kami[oó]n|tank|traktor|motork|autobus|porsche|ferrari|lambo|bugatti|mustang|vozidl|trabant|[šs]kod/i,"VOZIDLO: délka/výška osobního auta ≈ 3:1, rozvor ≈ 2,9 průměru kola×…, kolo = 45–50 % výšky auta, světlá výška .12–.2 m. Karoserie z prurezy (osa z, 7+ řezů: nárazník, kapota nižší, dveře, kufr) + podběhy přes odecti. Kabina: samostatný prurezy užší se zuz .3, mat sklo tmavé, a přes ni střecha a sloupky v laku. Povinně: kola v podbězích, lemy blatníků, mřížka/sání, přední světlomety a zadní červená světla (svit), zrcátka, kliky, spáry dveří (tenké tmavé kvadr), stěrače, nárazníky, práh, výfuk, značka (vlastní napis)."],
[/letadl|st[ií]ha[čc]|raket|vesm[ií]r|lo[dď]|ponork|vrtuln|dron|ufo|shuttle|satelit|plachetn/i,"LETADLO/LOĎ: trup z prurezy s 7+ řezy, křídla prurezy osa x (h tenké ≈ 8 % w, zužuje se ke konci, t od .3 do konce, zrcadlo:true), směrovka, motory z rotace s tmavým vnitřkem a svit, kokpit sklo, panely, podvozek nebo trysky. Loď: trup širší nahoře (zuz záporné), paluba, zábradlí v cyklu, nástavba, stěžně a lana z trubka."],
[/d[uů]m|hrad|z[aá]mek|v[ěe][žz]|chat[auk]|chalup|kostel|budov|most|m[ěe]sto|pevnost|chr[aá]m|mlýn|maj[aá]k/i,"BUDOVA: základ širší než zdi, zdi mat cihla/kamen/omitka, okna = vyříznutý otvor (odecti) + rám + sklo + parapet, dveře s rámem, klikou a schody, střecha s přesahem .3 m mat taska, hřeben, komín, okap. Hrad: cimbuří v cyklu, střílny, kuželové střechy s korouhví, brána s mříží. Opakování dělej cyklem, každé patro má detaily."],
[/me[čc]|sekyr|sekera|[šs]t[ií]t|hamr|kladiv|luk|d[yý]k|h[ůu]l|kop[ií]|katana|zbra/i,"HERNÍ PŘEDMĚT: čepel z prurezy osa y (w šířka, h tloušťka .006–.012, e 2) se špičkou (poslední řez skoro nula), žlábek, záštita z prurezy/vytah, jílec z rotace s omotávkou (torusy v cyklu, mat kuze), hlavice, drahokam. Kov mat kov, zdobení zlato. Postav svisle na hlavici."],
[/[žz]idl|st[ůu]l|k[řr]esl|postel|lamp|sk[řr][ií]|gau[čc]|kytar|telef|po[čc][ií]ta[čc]|notebook|hodin|fo[ťt]|kon[vz]|hrn|v[aá]z|l[aá]hev|bot[auy]|batoh|trubk|klav/i,"PŘEDMĚT: dodrž skutečné rozměry (sedák židle .45 m, stůl .74 m). Každý díl má tloušťku, sražené hrany a spoj (nohy s patkou, šrouby, švy, lem). Čalounění jako hmota z kvadr s velkým r. Nápisy a stupnice přes napis."],
[/strom|kv[ěe]tin|r[ůu][žz]e|kytk|houb|kaktus|palm|dub|smrk|ke[řr]/i,"ROSTLINA: kmen jako hmota z krivka rozšířený u země do kořenů, mat kura, 5–9 větví. Koruna: 12–25 shluků (hmota z koulí různé velikosti s h.sum, mat list, 2 odstíny) nebo listy z vytah v cyklu s nahoda(). Květ: okvětní lístky z vytah hladke ve 3 vrstvách přes kruh()."]];
const znal=q=>ZN.filter(([r])=>r.test(q)).map(x=>x[1]).slice(0,3).join("\n");
const PRAV=`PRAVIDLA KVALITY:
- Nejdřív si v duchu sepiš skutečné rozměry a polohy dílů v metrech a zkontroluj, že na sebe navazují (každý díl se musí dotýkat sousedního, díly do sebe zasuň o 1–3 cm). Nic nesmí levitovat.
- Silueta musí být na první pohled poznat i ve stínu. Co je na věci typické, lehce zvýrazni.
- Tři úrovně detailu: velké tvary → střední díly → drobnosti (šrouby, švy, spáry, drápy, zuby, kliky). Cíl 25–80 dílů u strojů, 20–45 tvarů v hmotě u živých věcí. Opakované drobnosti dělej cyklem.
- Živé věci NIKDY neskládej z kvadr/koule/valec venku, vždy z jedné hmota (oči, drápy, rohy a čumák zvlášť). Stroje NIKDY nestav z holých kvádrů, hlavní tvar je prurezy, rotace nebo vytah.
- 3–6 sladěných barev, realistické odstíny (ne čisté #ff0000), různé materiály vedle sebe.
- Kód 40–130 řádků, celý a spustitelný. Žádné „…“, žádné vynechávky. Používej jen funkce ze stavebnice.`;
export const PLAN_PROMPT=(zmena)=>`<file-map>3D MODEL. Jsi vedoucí 3D ateliéru. NEPIŠ HTML ani kód: model postaví vlastní modelář AdrrexAI podle tvého plánu a uživatel uvidí hotový model, který jde otáčet a stáhnout. Odpověz jednou krátkou větou, co modeluješ, a pod ni dej PŘESNĚ jeden blok:
\`\`\`adrrex-model
{"nazev":"krátký název","plan":"${zmena?"co přesně se na současném modelu změní":"vzhled, póza, skutečné rozměry v metrech, hlavní díly a jejich proporce, typické znaky, drobné detaily"}","barvy":["#…"],"styl":"realisticky | stylizovany | lowpoly"}
\`\`\`
plan piš česky, 4–8 vět, konkrétně s čísly. Drž se přesně toho, co uživatel chce; co neřekl, domysli jako zkušený výtvarník. Když jde o postavu, logo nebo výrobek cizí značky, navrhni vlastní originální variantu bez cizích názvů a log. Nic dalšího nepiš, žádné „nevidím“ ani „neumím“.</file-map>\n\n`;
export const stavba=(ask,J,stary)=>`Jsi špičkový 3D modelář. Napiš kód modelu v téhle stavebnici.\n\n${API}\n\nPříklad živého tvaru (liška):\n${PR1}\n\nÚryvek přesného tvaru (auto):\n${PR2}\n\n${PRAV}\n\n${znal(ask+" "+J.nazev+" "+(stary?"":J.plan))}\n\nZADÁNÍ UŽIVATELE: ${ask}\nPLÁN: ${J.plan}\nBARVY: ${(J.barvy||[]).join(", ")}\nSTYL: ${J.styl||"realisticky"}${stary?`\n\nSOUČASNÝ MODEL (uprav ho podle zadání, ostatní nech):\n\`\`\`js\n${stary}\n\`\`\``:""}\n\nVrať JEN jeden blok \`\`\`js s celým kódem modelu.`;
const rozb=i=>`Dílů ${i.dilu}, rozměr ${i.rozmer.join(" × ")} m (x × y × z).${i.visi.length?" LEVITUJÍ (nedotýkají se zbytku): "+i.visi.join(", ")+".":""}${i.varovani.length?" Varování: "+i.varovani.join("; ")+".":""}`;
export const KRITIK=(ask,J,i)=>`Jsi přísný vedoucí 3D ateliéru. Na obrázku je JEDEN model ze 4 stran (zepředu šikmo, z boku, zepředu, zezadu shora). Zadání: „${ask}“. Plán: ${String(J.plan).slice(0,700)}\nMěření: ${rozb(i)}\nPorovnej ho s tím, jak věc vypadá ve skutečnosti: silueta, proporce, chybějící nebo špatně umístěné díly, obličej, konce končetin, detaily, barvy. Odpověz JEN JSON {"skore":0-10,"chyby":["konkrétní chyba a jak ji opravit, kde a o kolik"]}. Nejvýš 6 chyb, od nejhorší. 9–10 jen když vypadá jako model z dobré hry.`;
export const oprava=(ask,J,kod,i,ch)=>`${stavba(ask,J)}\n\nTVŮJ SOUČASNÝ KÓD:\n\`\`\`js\n${kod}\n\`\`\`\nMěření: ${i?rozb(i)+" Díly (jméno, střed, rozměr): "+i.dily.slice(0,40).map(d=>`${d.n} [${d.c}] ${d.s.join("×")}`).join("; "):"model se nepostavil"}\nCO JE ŠPATNĚ:\n- ${ch.join("\n- ")}\nOprav všechny body, zachovej, co je dobré, a přidej chybějící detaily. Vrať JEN jeden blok \`\`\`js s CELÝM opraveným kódem.`;
export const kodZ=t=>{t=String(t||"");const m=[...t.matchAll(/```(?:js|javascript|adrrex-model)?\s*\n([\s\S]*?)```/g)].map(x=>x[1]).sort((a,b)=>b.length-a.length)[0];return m||(/hmota\(|prurezy\(|kvadr\(/.test(t)?t.replace(/```\w*/g,""):"")};
export const jsonZ=t=>{try{return JSON.parse((String(t).match(/\{[\s\S]*\}/)||[""])[0])}catch{return null}};
/* ai(model, zprávy, max) → text; ukaz(kod) → {info|chyba}; list() → obrázek; stav(text, %) */
export async function modeluj({ask,J,stary,ai,ukaz,list,stav,kola=2}){let t0=Date.now(),kod="",info=null,chyba="",best=null;
 stav(stary?"Upravuju model…":"Stavím tvary podle plánu…",12);
 for(let p=0;p<3&&!info;p++){const zp=p&&kod?oprava(ask,J,kod,null,["Kód skončil chybou: "+chyba]):stavba(ask,J,stary);kod=kodZ(await ai("zenith",[{role:"user",content:zp}],13000))||kod;if(!kod){chyba="prázdný kód";continue}stav("Skládám model…",45);const r=await ukaz(kod);if(r.info){info=r.info;if(info.chyba&&p<2){chyba=info.chyba;stav("Opravuju chybu v konstrukci…",48);info=null}}else{chyba=r.chyba||"?";stav("Opravuju chybu v konstrukci…",48)}}
 if(!info)throw new Error(chyba||"model se nepovedl");
 for(let k=0;k<=kola;k++){const img=await list();if(!img)break;stav(k?"Kontroluju opravený model…":"Prohlížím model ze 4 stran…",55+k*15);let v=null;try{v=jsonZ(await ai("nova",[{role:"user",content:[{type:"text",text:KRITIK(ask,J,info)},{type:"image_url",image_url:{url:img}}]}],2000))}catch{}
  const s=Number.isFinite(+v?.skore)?+v.skore-(info.visi.length?1:0):best?best.s-.1:5;if(!best||s>=best.s)best={kod,info,s};
  const ch=[...(info.visi.length?["Tyhle díly levitují, připoj je: "+info.visi.join(", ")]:[]),...(info.chyba?["Chyba v kódu: "+info.chyba]:[]),...(Array.isArray(v?.chyby)?v.chyby.map(String):[])].slice(0,7);
  if(k===kola||s>=8.5||!ch.length||Date.now()-t0>260000)break;
  stav("Vylepšuju: "+(v?.chyby?.[0]?String(v.chyby[0]).slice(0,70):"spoje dílů")+"…",62+k*15);let n="";try{n=kodZ(await ai("zenith",[{role:"user",content:oprava(ask,J,best.kod,best.info,ch)}],13000))}catch{break}if(!n||n.length<best.kod.length*.5)break;const r=await ukaz(n);if(r.info&&!r.info.chyba){kod=n;info=r.info}else break}
 const r=await ukaz(best.kod);return{kod:best.kod,info:r.info||best.info,skore:best.s}}
