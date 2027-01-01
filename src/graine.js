// Seed : tout le hasard des règles sort de S.seed. Même seed, mêmes réglages et mêmes choix : même partie, sur n'importe quel appareil
/* Chaque sujet a sa propre suite de tirages (zone, combat, casino…), et S.rolls compte où on en est : explorer dans un autre ordre ne décale donc pas le reste
   Math.random ne sert plus qu'aux effets visuels et aux promenades des créatures visibles */
let DICE=null; // suite en cours, sinon hasard ordinaire
const luck=()=>DICE?DICE():Math.random();
const dice=key=>{const n=(S.rolls??={})[key]=(S.rolls[key]||0)+1;return seeded(`${key}#${n}`)};
const withDice=(r,f)=>{const old=DICE;DICE=r;try{return f()}finally{DICE=old}};

/* ---------- Code à partager : 45 bits en 9 caractères, sans 0, 1, I ni O ----------
   seed 30, aléatoire 2, Nuzlocke 1, météo 1, saison 3, créatures visibles 1, contrôle 7 */
const SEED_ABC='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',SEED_RAND=[false,'zones',true],SEED_SEASON=['auto','auto',0,1,2,3,'off']; // le deuxième était la date du téléphone, retirée : il reste là pour que les codes déjà partagés marchent
const seedSum=n=>{let h=0;for(let v=n;v>0n;v>>=5n)h=(h*33+Number(v&31n)+7)%127;return BigInt(h)};
function seedCode(s){let n=BigInt(s.seed>>>0&0x3fffffff);const add=(v,b)=>n=n<<BigInt(b)|BigInt(v);add(Math.max(0,SEED_RAND.indexOf(s.rand)),2);add(s.nuz?1:0,1);add(s.sky===false?0:1,1);add(Math.max(0,SEED_SEASON.indexOf(s.season??'auto')),3);add(s.roam===false?0:1,1);n=n<<7n|seedSum(n);
 let t='';for(let i=0;i<9;i++){t=SEED_ABC[Number(n&31n)]+t;n>>=5n}return t.replace(/(...)(?=.)/g,'$1-')}
// Renvoie les réglages contenus dans le code, ou null s'il est faux
function readSeed(t){t=t.toUpperCase().replace(/[^A-Z0-9]/g,'');if(t.length!==9)return null;let n=0n;for(const c of t){const i=SEED_ABC.indexOf(c);if(i<0)return null;n=n<<5n|BigInt(i)}const sum=n&127n;n>>=7n;if(seedSum(n)!==sum)return null;
 const take=b=>{const v=Number(n&(1n<<BigInt(b))-1n);n>>=BigInt(b);return v},roam=!!take(1),season=SEED_SEASON[take(3)],sky=!!take(1),nuz=!!take(1),rand=SEED_RAND[take(2)],seed=Number(n);return season===undefined||rand===undefined?null:{seed,rand,nuz,sky,season,roam}}
/* Réglages contenus dans la seed. Une fois la partie lancée (S.lk), ils ne changent plus */
const SEED_KEYS=['rand','nuz','sky','season','roam'];
const seedLocked=k=>!!S.lk&&SEED_KEYS.includes(k);
const seasonName=v=>v==='auto'?'Calendrier du jeu':v==='off'?'Décor d’origine':`Toujours ${SEASONS[v].toLowerCase()}`;
const seedRecap=s=>`<ul class="recap">${[['Créatures sauvages',SLIDERS.rand.o[slideAt('rand',s)]],['Nuzlocke',s.nuz],['Jour, nuit et météo',s.sky],['Saison',seasonName(s.season)],['Créatures visibles',s.roam]].map(([n,v])=>`<li><span>${n}</span><b>${v===true?'Oui':v===false?'Non':v}</b></li>`).join('')}</ul>`;
const seedDraw=()=>Math.random()*1e9|0;

/* ---------- Nouvelle partie : créer une seed et la régler, ou en utiliser une telle quelle ---------- */
let picking=null; // réglages de la seed à créer
function pickModes(from=S){return new Promise(done=>{const m=picking={seed:seedDraw(),rand:from.rand||false,nuz:!!from.nuz,sky:from.sky!==false,season:from.season??'auto',roam:from.roam!==false},box=$('modeb'),go=$('modego');let use=false,got=null,typed='';
 const ready=()=>go.disabled=use&&!got;
 const check=()=>{got=readSeed(typed);const n=typed.replace(/[^a-z0-9]/gi,'').length,bad=n>=9&&!got;$('seedm').textContent=got?'Seed reconnue. Ses réglages sont fixés :':bad?'Cette seed est fausse. Vérifie chaque caractère.':n?`Encore ${9-n} caractère${n<8?'s':''}.`:'Entre les 9 caractères de la seed.';$('seedm').classList.toggle('bad',bad);$('seedr').innerHTML=got?seedRecap(got):'';ready()};
 const draw=()=>{box.innerHTML=`<div class="seg" role="group" aria-label="Seed"><button data-tab="0" aria-pressed="${!use}">Créer une seed</button><button data-tab="1" aria-pressed="${use}">Utiliser une seed</button></div>`+(use?`<div class="opt line seed"><b>Seed</b><input id="seedi" type="text" maxlength="24" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="XXX-XXX-XXX" aria-label="Seed" aria-describedby="seedm"><small id="seedm" role="status"></small><div id="seedr"></div></div>`
   :modeRows(m)+toggleRow('sky',SWITCHES.sky[0],m.sky,'L’heure et le temps changent les rencontres.')+toggleRow('roam',SWITCHES.roam[0],m.roam,'Dans les hautes herbes.')+`<label class="opt"><span><b>Saison</b></span><select id="seeds">${SEASON_LIST.map(v=>`<option value="${v}"${v===m.season?' selected':''}>${seasonName(v)}</option>`).join('')}</select></label>`
   +`<div class="opt line seed"><b>Ta seed</b><p class="seedc"><b id="seedn">${seedCode(m)}</b></p><div class="acts"><button data-tab="copy">Copier</button><button data-tab="new">Autre tirage</button></div><small>Les réglages sont dans la seed. Une fois la partie lancée, ils ne changent plus.</small></div>`);
  if(use){$('seedi').value=typed;$('seedi').oninput=e=>{typed=e.target.value;check()};check()}else ready()};
 const fresh=()=>{$('seedn').textContent=seedCode(m);const b=box.querySelector('[data-tab=copy]');if(b)b.textContent='Copier'};m.changed=fresh;
 box.onchange=e=>{if(e.target.id==='seeds'){const v=e.target.value;m.season=SEASON_LIST.find(q=>String(q)===v);sfx('onglet');fresh()}};
 box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.tab;
  if(t==='0'||t==='1'){if(use!==(t==='1')){use=t==='1';sfx('onglet');draw();if(KB)box.querySelector(`[data-tab="${t}"]`).focus()}}
  else if(t==='new'){m.seed=seedDraw();sfx('onglet');fresh()}else if(t==='copy')void copySeed(seedCode(m),b);
  else if(b.getAttribute('role')==='switch'){const k=b.dataset.k==='mode'?b.dataset.m:b.dataset.k;m[k]=!m[k];b.setAttribute('aria-checked',m[k]);sfx('onglet');fresh()}};
 go.onclick=()=>{const{changed,...own}=m,o=use?got:own;if(!o)return;$('modes').hidden=true;picking=null;son('ok',620,.1);done({...o,sk:seedCode(o),lk:1})};
 draw();$('modes').hidden=false;$('modes').scrollTop=0;if(KB)go.focus()})}
// Au chargement : une partie lancée garde les réglages de sa seed. Si elle les a changés avant le verrou, ce n'est plus cette seed
function fixSeed(s){const r=typeof s.sk==='string'?readSeed(s.sk):null;if(!r){delete s.sk;delete s.lk;return}
 if(s.lk)Object.assign(s,r);else if(SEED_KEYS.every(k=>(s[k]??(k==='season'?'auto':k!=='rand'&&k!=='nuz'))===r[k])&&s.seed===r.seed)s.lk=1;else delete s.sk}

/* ---------- Options ---------- */
async function copySeed(t,b){try{await navigator.clipboard.writeText(t);b.textContent='Copiée ✓'}catch{b.textContent='À recopier à la main'}}
const seedBox=()=>S.sk?`<p class="seedc"><b>${S.sk}</b></p>${seedRecap(readSeed(S.sk))}<p>Ces réglages font partie de la seed : ils sont fixés jusqu’à la fin de la partie. Entre la seed au début d’une nouvelle partie, sur n’importe quel appareil, pour rejouer la même.</p><button data-k="seedcopy">Copier la seed</button>${navigator.share?' <button data-k="seedsend">Partager</button>':''}`:'<p>Cette partie n’a pas de seed. La prochaine en aura une.</p>';
const seedAct=(k,b)=>k==='seedsend'?navigator.share({text:`PokeVibe, seed ${S.sk}`}).catch(()=>{}):copySeed(S.sk,b);
