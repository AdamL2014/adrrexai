/* AdrrexAI dílna na Minecraft: plán → kód → skutečný překlad javac → oprava chyb → hotový .jar nebo datapack .zip */
const Z=new URL("./java/",import.meta.url).href;
export const jsonZ=t=>{try{return JSON.parse((String(t).match(/\{[\s\S]*\}/)||[""])[0])}catch{return null}};
export const PLAN_PROMPT=zmena=>`<file-map>MINECRAFT DÍLNA. Jsi zkušený vývojář Minecraft pluginů. NEPIŠ žádný kód: kód napíše, přeloží a zkontroluje dílna AdrrexAI podle tvého plánu a uživatel dostane hotový soubor ke stažení. Odpověz jednou krátkou větou, co vyrábíš, a pod ni dej PŘESNĚ jeden blok:
\`\`\`adrrex-plugin
{"typ":"plugin","nazev":"KratkyNazev","popis":"jedna věta","funkce":["konkrétně, co se stane a kdy, včetně čísel","…"],"prikazy":[{"nazev":"prikaz","pouziti":"/prikaz <co>","popis":"…","op":false}],"nastaveni":["co jde měnit v config.yml"]}
\`\`\`
typ: "plugin" (Paper server, Java) nebo "datapack" (když si o něj uživatel řekne, nebo hraje sám bez serveru a stačí recepty, funkce a úspěchy).
nazev: jen písmena a číslice bez diakritiky, bez mezer. prikazy bez lomítka v nazev, malými písmeny.
funkce: 3–8 bodů. Domysli i to, na co uživatel zapomněl: čekání mezi použitím, co když je inventář plný, hráč se odpojí, server se restartuje (co se má uložit), kdo to smí používat.${zmena?" Uživatel chce ZMĚNU hotového pluginu: vrať celý upravený plán, stejný nazev.":""}
Když chce mód pro Fabric nebo NeoForge, řekni mu pravdu: dílna umí pluginy pro Paper a datapacky, módy zatím ne, a nabídni plugin se stejnou funkcí (blok pak nepiš).</file-map>

`;
const TAH=`FORMÁT ODPOVĚDI: jen soubory, nic jiného. Každý soubor začíná řádkem
=== soubor: cesta ===
a pod ním je celý obsah souboru bez \`\`\`. Nic nezkracuj, žádné „…“ ani TODO.`;
const PRAV=`PRAVIDLA (Paper 1.21.11, Java 21):
- Cesty: src/main/java/cz/adrrex/<nazev malými>/*.java a src/main/resources/plugin.yml, config.yml. Jedna hlavní třída extends JavaPlugin s názvem podle pluginu, bez konstruktoru s parametry.
- plugin.yml: name, version '1.0', main, api-version '1.21', description, commands (description, usage, permission), permissions (default: true nebo op). Každý příkaz z kódu musí být v plugin.yml a getCommand("x").setExecutor(...) v onEnable. Ke každému příkazu s argumenty TabCompleter.
- Každá třída s @EventHandler implements Listener a je zaregistrovaná přes getServer().getPluginManager().registerEvents(...).
- Texty pro hráče česky s diakritikou přes player.sendRichMessage("<green>…") (MiniMessage) nebo Component. Nikdy § ani ChatColor. Jméno a popis předmětu: editMeta(m -> { m.displayName(Component…decoration(TextDecoration.ITALIC,false)); m.lore(List.of(…)); }).
- Jména v API 1.21.11: Attribute.MAX_HEALTH, ATTACK_DAMAGE, MOVEMENT_SPEED, SCALE, GRAVITY (bez GENERIC_). Particle.DUST, EXPLOSION, HAPPY_VILLAGER, WITCH, ENCHANT, BLOCK. Enchantment.SHARPNESS, EFFICIENCY, UNBREAKING, PROTECTION, POWER. PotionEffectType.SLOWNESS, HASTE, MINING_FATIGUE, STRENGTH, INSTANT_HEALTH, JUMP_BOOST, NAUSEA, RESISTANCE. Sound je interface, ne enum (nedělej z něj switch). Chat: io.papermc.paper.event.player.AsyncChatEvent (běží mimo hlavní vlákno: práci se světem vrať přes runTask).
- Vlastní předměty poznávej přes PersistentDataContainer a NamespacedKey, ne podle jména. Menu poznávej přes vlastní InventoryHolder, v InventoryClickEvent i InventoryDragEvent vždy setCancelled(true).
- Data hráčů: mapy podle UUID, ne podle Player. Ukládej do YAML souboru v getDataFolder() (YamlConfiguration) v onDisable a průběžně, načítej v onEnable. Při PlayerQuitEvent ukliď dočasná data, boss bary a úlohy.
- Žádné Thread.sleep, žádné čekání na hlavním vlákně: používej scheduler (20 ticků = 1 s). PlayerMoveEvent jen při změně bloku.
- Čísla a texty, které se dají chtít měnit, dej do config.yml s českými komentáři a na začátku onEnable zavolej saveDefaultConfig(). V configu neměň typy. MiniMessage text v YAML dej do uvozovek.
- Ověř, že odesílatel příkazu je hráč, že argument je číslo, že cílový hráč je online. Přeplněný inventář: věci navíc vyhoď k nohám.
- Jen Paper API a Java. Žádné jiné knihovny (Vault, ProtocolLib, NMS, net.minecraft). Žádné skryté rozdávání op, žádné spouštění programů ani stahování kódu.
- Hotová, hratelná věc: zvuk, částice nebo zpráva při každé důležité akci, chybové zprávy pro hráče. Rozděl kód do 2–6 přehledných tříd.`;
const PRAVD=`PRAVIDLA (datapack pro Minecraft Java 1.21.11):
- Složky v jednotném čísle: data/<ns>/function/*.mcfunction, data/<ns>/recipe/*.json, data/<ns>/advancement/*.json, data/<ns>/loot_table/…, data/<ns>/predicate/…, data/<ns>/item_modifier/…, data/minecraft/tags/function/load.json a tick.json ({"values":["ns:nacti"]}). <ns> malými písmeny bez diakritiky. pack.mcmeta nepiš, doplní ho dílna.
- Příkazy v .mcfunction bez lomítka, komentáře #. Předměty přes komponenty: give @s minecraft:diamond_sword[custom_name={"text":"Meč","color":"gold","italic":false},enchantments={"minecraft:sharpness":5}] 1. Text je SNBT/JSON objekt, ne řetězec v řetězci.
- Recept: {"type":"minecraft:crafting_shaped","pattern":["DDD"],"key":{"D":"minecraft:diamond"},"result":{"id":"minecraft:…","count":1,"components":{…}}} (přísada je rovnou řetězec).
- Atributy bez generic.: minecraft:max_health, minecraft:movement_speed. Scoreboard založ v load funkci. V tick funkci dělej co nejméně.
- data/… musí být platné soubory JSON. Texty pro hráče česky.`;
const PRIKL=`=== soubor: src/main/java/cz/adrrex/ukazka/Ukazka.java ===
package cz.adrrex.ukazka;

import org.bukkit.plugin.java.JavaPlugin;

public final class Ukazka extends JavaPlugin {
    private Uloziste uloziste;

    @Override
    public void onEnable() {
        saveDefaultConfig();
        uloziste = new Uloziste(this);
        uloziste.nacti();
        getServer().getPluginManager().registerEvents(new Poslouchac(this, uloziste), this);
        var prikaz = new PrikazBody(this, uloziste);
        getCommand("body").setExecutor(prikaz);
        getCommand("body").setTabCompleter(prikaz);
        getServer().getScheduler().runTaskTimer(this, uloziste::uloz, 20L * 300, 20L * 300);
    }

    @Override
    public void onDisable() {
        if (uloziste != null) uloziste.uloz();
    }
}`;
export const soubory=t=>{const o={};const q=String(t||"").replace(/\r/g,"");const r=/^[ \t#*`]*={2,}\s*(?:soubor|file)\s*:\s*[`"]?([^\s`"=]+)[`"]?\s*=*[ \t*`]*$/gim;let m,p=null;const zap=(c,a,b)=>{c=c.replace(/^\.?\//,"");if(/\.\.|^\/|[^\w./-]/.test(c))return;let x=q.slice(a,b).replace(/^\s*```[\w-]*\n/,"").replace(/\n```\s*$/,"").trim();if(x)o[c]=x+"\n"};while((m=r.exec(q))){if(p)zap(p[0],p[1],m.index);p=[m[1],r.lastIndex]}if(p)zap(p[0],p[1],q.length);return o};
const vypis=S=>Object.entries(S).map(([c,t])=>"=== soubor: "+c+" ===\n"+t).join("\n");
const java=S=>Object.fromEntries(Object.entries(S).filter(([c])=>c.endsWith(".java")).map(([c,t])=>[c.replace(/^src\/main\/java\//,""),t]));
const YML="src/main/resources/plugin.yml",CFG="src/main/resources/config.yml";
const bez=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
/* co jde opravit bez AI, oprav; zbytek vrať jako seznam chyb */
export function kontrola(S,J){const ch=[],kod=Object.entries(S).filter(([c])=>c.endsWith(".java")),vse=kod.map(x=>x[1]).join("\n").replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm,"");
 for(const[c,t]of kod){const p=(t.match(/^\s*package\s+([\w.]+)\s*;/m)||[])[1],n="src/main/java/"+(p?p.replace(/\./g,"/")+"/":"")+c.split("/").pop();if(n!==c){delete S[c];S[n]=t}}
 const h=kod.filter(x=>/class\s+\w+\s+extends\s+JavaPlugin/.test(x[1]));if(h.length!==1)ch.push("Musí být právě jedna třída extends JavaPlugin, je jich "+h.length+".");
 const hl=h[0]?.[1]||"",hp=(hl.match(/package\s+([\w.]+)/)||[])[1],hn=(hl.match(/class\s+(\w+)\s+extends\s+JavaPlugin/)||[])[1];
 let y=String(S[YML]||"").replace(/\t/g,"  ");const jm=bez(J.nazev).replace(/[^\w]/g,"")||"Plugin";if(!y)y=`name: ${jm}\nversion: '1.0'\nmain: x\napi-version: '1.21'\n`;
 const nast=(k,v)=>{const r=new RegExp("^"+k+"\\s*:.*$","m");y=r.test(y)?y.replace(r,()=>k+": "+v):k+": "+v+"\n"+y};if(hn)nast("main",(hp?hp+".":"")+hn);nast("api-version","'1.21'");if(!/^version\s*:\s*\S/m.test(y))nast("version","'1.0'");if(!/^name\s*:\s*[A-Za-z0-9_.-]+\s*$/m.test(y))nast("name",jm);
 const pr=[...new Set([...vse.matchAll(/getCommand\(\s*"([\w-]+)"\s*\)/g)].map(x=>x[1]))];
 const maP=()=>{const b=(y.match(/^commands\s*:\s*\n((?:[ ]+.*\n?|\s*\n)*)/m)||[])[1]||"";const od=(b.match(/^( +)\S/m)||[])[1]||"  ";return[...b.matchAll(new RegExp("^"+od+"['\"]?([\\w-]+)['\"]?\\s*:","gm"))].map(x=>x[1])};
 const chybi=pr.filter(x=>!maP().includes(x));if(chybi.length){const t=chybi.map(x=>{const q=(J.prikazy||[]).find(k=>k.nazev===x);return`  ${x}:\n    description: ${JSON.stringify(q?.popis||x)}\n    usage: ${JSON.stringify(q?.pouziti||"/"+x)}\n`}).join("");const od=(y.match(/^commands\s*:\s*\n( +)\S/m)||[])[1];if(od)y=y.replace(/^commands\s*:\s*\n/m,m=>m+t.replace(/^ {2}/gm,od).replace(new RegExp("^"+od+" {2}","gm"),od+od));else y=y.replace(/^commands\s*:.*\n?/m,"").trimEnd()+"\ncommands:\n"+t}
 S[YML]=y.trimEnd()+"\n";
 const on=/boolean\s+onCommand\s*\(/.test(hl);for(const x of maP())if(!pr.includes(x)&&!on)ch.push(`Příkaz /${x} je v plugin.yml, ale kód ho neobsluhuje (chybí getCommand("${x}").setExecutor(...)).`);
 for(const q of J.prikazy||[])if(q?.nazev&&!maP().includes(String(q.nazev).replace(/^\//,"").split(" ")[0])&&!vse.includes('"'+q.nazev+'"'))ch.push("Chybí příkaz /"+q.nazev+".");
 for(const[c,t]of kod){const n=(t.match(/class\s+(\w+)[^{]*implements[^{]*\bListener\b/)||[])[1];if(n){const ja=new RegExp("registerEvents\\(\\s*this\\b").test(t),jinde=new RegExp("new\\s+"+n+"\\s*\\(").test(vse)&&/registerEvents\(/.test(vse);if(!ja&&!jinde&&n!==hn||n===hn&&!ja)ch.push(`Posluchač ${n} není zaregistrovaný přes registerEvents.`)}else if(/@EventHandler/.test(t))ch.push(`${c.split("/").pop()} má @EventHandler, ale neimplementuje Listener.`)}
 const pot=/saveDefaultConfig\(/.test(vse);if(pot&&!S[CFG])S[CFG]="# Nastavení pluginu\n";if(S[CFG]){S[CFG]=S[CFG].replace(/\t/g,"  ");if(!pot&&/getConfig\(/.test(vse)&&hn){const k=Object.keys(S).find(c=>c.endsWith("/"+hn+".java"));S[k]=S[k].replace(/(void\s+onEnable\s*\(\s*\)\s*\{)/,"$1\n        saveDefaultConfig();")}}
 for(const m of vse.matchAll(/saveResource\(\s*"([^"]+)"/g))if(!S["src/main/resources/"+m[1]])ch.push("saveResource používá soubor "+m[1]+", ale ten v odpovědi není.");
 if(/Thread\.sleep/.test(vse))ch.push("Thread.sleep zasekne server, použij scheduler.");
 if(/ProcessBuilder|getRuntime\(\)\s*\.\s*exec|URLClassLoader|defineClass/.test(vse))ch.push("Spouštění programů a stahování kódu je zakázané, odstraň to.");
 if(/setOp\(\s*true/.test(vse)&&!/\bop\b|opr[aá]vn/i.test(JSON.stringify(J)))ch.push("Plugin rozdává op, i když to zadání nechce. Odstraň to.");
 if(/[^\w](ChatColor\.|"[^"\n]*§)/.test(vse))ch.push("Místo ChatColor a § použij sendRichMessage nebo Component.");
 return ch}
const KOREN="advancement attribute ban banlist bossbar clear clone damage data datapack debug defaultgamemode deop dialog difficulty effect enchant execute experience fetchprofile fill fillbiome forceload function gamemode gamerule give help item jfr kick kill list locate loot me msg op pardon particle perf place playsound publish random recipe reload return ride rotate save-all save-off save-on say schedule scoreboard seed setblock setidletimeout setworldspawn spawnpoint spectate spreadplayers stop stopsound stopwatch summon swing tag team teammsg teleport tell tellraw test tick time title tm tp transfer trigger version w waypoint weather whitelist worldborder xp".split(" ");
export function kontrolaD(S){const ch=[];for(const c of Object.keys(S)){if(c==="pack.mcmeta"){delete S[c];continue}let n=c.replace(/^.*?(data\/)/,"$1").replace(/^(data\/[^/]+\/)(functions|recipes|advancements|loot_tables|predicates|item_modifiers|structures)\//,(m,a,b)=>a+b.slice(0,-1)+"/").replace(/^(data\/[^/]+\/tags\/)(functions|items|blocks|entity_types)\//,(m,a,b)=>a+b.slice(0,-1)+"/");if(n!==c){S[n]=S[c];delete S[c]}}
 const F=new Set(Object.keys(S).filter(c=>/\/function\/.*\.mcfunction$/.test(c)).map(c=>{const m=c.match(/^data\/([^/]+)\/function\/(.*)\.mcfunction$/);return m[1]+":"+m[2]}));
 for(const[c,t]of Object.entries(S)){if(!c.startsWith("data/"))delete S[c];else if(c!==c.toLowerCase())ch.push(c+": cesta musí být malými písmeny.");else if(c.endsWith(".json")){try{const j=JSON.parse(t);if(/tags\/function\//.test(c))for(const f of j.values||[])if(typeof f==="string"&&f[0]!=="#"&&!F.has(f))ch.push(c+": funkce "+f+" neexistuje.")}catch(e){ch.push(c+": neplatný JSON ("+e.message.slice(0,120)+").")}}
  else if(c.endsWith(".mcfunction"))t.replace(/\\\n\s*/g," ").split("\n").forEach((l,i)=>{l=l.trim();if(!l||l[0]==="#")return;const r=l.replace(/^\$/,"").split(/\s/)[0];if(l[0]==="/")ch.push(`${c} řádek ${i+1}: příkaz nesmí začínat lomítkem.`);else if(!KOREN.includes(r.replace(/^minecraft:/,"")))ch.push(`${c} řádek ${i+1}: příkaz „${r}“ neexistuje.`);for(const m of l.matchAll(/\bfunction ([a-z0-9_.-]+:[a-z0-9_./-]+)/g))if(!F.has(m[1]))ch.push(`${c} řádek ${i+1}: funkce ${m[1]} neexistuje.`)})}
 if(!Object.keys(S).length)ch.push("V odpovědi nejsou žádné soubory v data/.");return ch}
/* zip */
const TC=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[i]=c>>>0}return t})();
const crc=b=>{let c=~0;for(let i=0;i<b.length;i++)c=TC[(c^b[i])&255]^(c>>>8);return~c>>>0};
export async function zip(S,typ="application/zip"){const e=new TextEncoder(),cas=[],st=[];let o=0;const d=new Date(),dt=(d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate(),tm=d.getHours()<<11|d.getMinutes()<<5;
 for(const[n,x]of Object.entries(S)){const b=typeof x==="string"?e.encode(x):x,z=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()),j=e.encode(n),k=crc(b);const h=(c)=>{const v=new DataView(new ArrayBuffer(c?46:30));let i=0;const s=a=>{v.setUint16(i,a,true);i+=2},l=a=>{v.setUint32(i,a>>>0,true);i+=4};l(c?0x02014b50:0x04034b50);if(c)s(20);s(20);s(0x800);s(8);s(tm);s(dt);l(k);l(z.length);l(b.length);s(j.length);s(0);if(c){s(0);s(0);s(0);l(0);l(o)}return new Uint8Array(v.buffer)};st.push(h(1),j);cas.push(h(0),j,z);o+=30+j.length+z.length}
 const sz=st.reduce((a,b)=>a+b.length,0),v=new DataView(new ArrayBuffer(22)),n=Object.keys(S).length;v.setUint32(0,0x06054b50,true);v.setUint16(8,n,true);v.setUint16(10,n,true);v.setUint32(12,sz,true);v.setUint32(16,o,true);return new Blob([...cas,...st,v],{type:typ})}
/* překladač ve vlákně */
function vlakno(){const u=URL.createObjectURL(new Blob([`import ${JSON.stringify(Z+"prekladac.js?v=1")};`],{type:"text/javascript"}));const w=new Worker(u,{type:"module"});let n=0;const C=new Map();w.onmessage=e=>{const m=e.data;if(m.stav){C.get(m.id)?.stav?.(m.stav);return}const q=C.get(m.id);C.delete(m.id);if(q){clearTimeout(q.t);m.pad?q.no(new Error(m.pad)):q.ok(m)}};w.onerror=e=>{for(const q of C.values())q.no(new Error("překladač nejde spustit: "+(e.message||"starý prohlížeč")));C.clear()};
 return{posli(x,stav){return new Promise((ok,no)=>{const id=++n;C.set(id,{ok,no,stav,t:setTimeout(()=>{C.delete(id);no(new Error("překlad trval moc dlouho"))},180000)});w.postMessage({id,...x})})},konec(){w.terminate();URL.revokeObjectURL(u)}}}
/* zprávy poslané dřív, než se modul načte, drží prohlížeč ve frontě, proto není potřeba čekat */
const chyby=ch=>ch.map(d=>typeof d==="string"?"- "+d:`- ${d.s.split("/").pop()} řádek ${d.r}: ${d.t.replace(/\n\s*/g," ")}${d.kod?"\n  kód: "+d.kod:""}${d.rada?"\n  API: "+d.rada:""}`).join("\n").slice(0,9000);
const zad=(ask,J)=>`ZADÁNÍ UŽIVATELE: ${ask}\nPLÁN: ${JSON.stringify(J)}`;
export async function sestav(S,J,V,stav){if(J.typ==="datapack"){const ch=kontrolaD(S);return{ok:!ch.length,ch,S}}
 const ch=kontrola(S,J),r=await V.posli({soubory:java(S)},stav);for(const[c,t]of Object.entries(r.soubory||{}))S["src/main/java/"+c]=t;return{ok:r.ok&&!ch.length,prelozeno:r.ok,ch:[...r.chyby,...ch],tridy:r.tridy,S}}
export async function zabal(S,J,tridy){const n=bez(J.nazev).replace(/[^\w-]/g,"")||"Plugin";if(J.typ==="datapack")return{jmeno:n+".zip",blob:await zip({"pack.mcmeta":JSON.stringify({pack:{description:String(J.popis||n).slice(0,120),min_format:[94,1],max_format:[94,1]}},null,2),...S})};
 const o={"META-INF/MANIFEST.MF":"Manifest-Version: 1.0\r\nCreated-By: AdrrexAI\r\n\r\n"};for(const[c,t]of Object.entries(S))if(c.startsWith("src/main/resources/"))o[c.slice(19)]=t;Object.assign(o,tridy);return{jmeno:n+".jar",blob:await zip(o,"application/java-archive")}}
const GR=J=>({"build.gradle.kts":`plugins { java }\nrepositories { mavenCentral(); maven("https://repo.papermc.io/repository/maven-public/") }\ndependencies { compileOnly("io.papermc.paper:paper-api:1.21.11-R0.1-SNAPSHOT") }\njava { toolchain.languageVersion.set(JavaLanguageVersion.of(21)) }\ntasks.withType<JavaCompile> { options.encoding = "UTF-8" }\n`,"settings.gradle.kts":`rootProject.name = "${bez(J.nazev).replace(/[^\w-]/g,"")||"Plugin"}"\n`});
export const zdroj=(S,J)=>zip(J.typ==="datapack"?S:{...GR(J),...S});
export async function vyrob({ask,J,stare,ai,stav=()=>{},kola=4}){J.typ=J.typ==="datapack"?"datapack":"plugin";const dp=J.typ==="datapack",V=dp?null:vlakno();let naj=null;
 try{if(V)V.posli({api:[]}).catch(()=>{});/* překladač se načítá už během psaní */
  stav(stare?"Upravuju kód…":"Píšu kód…",12);
  const sys=(dp?"Jsi expert na Minecraft datapacky.\n"+PRAVD:"Jsi expert na Paper pluginy v Javě.\n"+PRAV)+"\n"+TAH+(dp?"":"\nUKÁZKA STYLU:\n"+PRIKL);
  const pis=async(u,max=12000)=>soubory(await ai("adrrexai-zenith",[{role:"system",content:sys},{role:"user",content:u}],max));
  let S=stare?{...stare,...await pis(zad(ask,J)+"\n\nSOUČASNÉ SOUBORY:\n"+vypis(stare)+"\n\nProveď změnu. Vrať jen soubory, které se mění nebo přibývají, vždy celé.")}:await pis(zad(ask,J)+"\n\nNapiš celý "+(dp?"datapack":"plugin")+".");
  if(!Object.keys(S).length)throw new Error("AI neposlala žádné soubory");
  let r,rev=0;for(let k=0;k<=kola;k++){stav(k?"Překládám znovu…":dp?"Kontroluju soubory…":"Překládám Javu…",45+k*9);r=await sestav(S,J,V,s=>s==="nacitam"&&stav("Načítám překladač…",45));
   if(r.ok||r.prelozeno)if(!naj||r.ch.length<=naj.ch.length||r.ok)naj={S:{...r.S},tridy:r.tridy,ch:r.ch,ok:r.ok};
   if(r.ok){if(rev||k>=kola)break;rev=1;stav("Kontroluju, jestli dělá to, co má…",78);let o={};try{o=await pis(zad(ask,J)+"\n\nHOTOVÉ SOUBORY (jdou přeložit):\n"+vypis(S)+"\n\nProjdi kód jako přísný tester: funguje každý bod plánu? Hledej skutečné chyby: špatná podmínka, událost se spustí dvakrát (EquipmentSlot v PlayerInteractEvent), zapomenuté uložení nebo načtení, úloha, která se nikdy nezruší, duplikace předmětů, klíč v config.yml, který kód nečte nebo čte jinak. Když je vše v pořádku, odpověz jen slovem OK. Jinak vrať jen opravené soubory, vždy celé.")}catch{}
    if(!Object.keys(o).length)break;S={...S,...o};continue}
   if(k>=kola)break;stav("Opravuju "+r.ch.length+" "+(r.ch.length===1?"chybu":r.ch.length<5?"chyby":"chyb")+"…",52+k*9);
   const o=await pis(zad(ask,J)+"\n\nSOUBORY:\n"+vypis(S)+"\n\nCHYBY (řádek „API:“ ukazuje, co v Paper API opravdu existuje):\n"+chyby(r.ch)+"\n\nOprav je všechny. Vrať jen změněné soubory, vždy celé.");if(!Object.keys(o).length)continue;S={...S,...o}}
  if(!naj||!naj.ok&&!naj.ch.every(x=>typeof x==="string"))throw new Error("kód se nepodařilo přeložit");
  stav("Balím…",96);const b=await zabal(naj.S,J,naj.tridy);return{...b,S:naj.S,varovani:naj.ok?[]:naj.ch}}finally{V?.konec()}}
