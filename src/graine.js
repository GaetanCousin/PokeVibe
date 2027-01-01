// Seed : tout le hasard des règles sort de S.seed. Même seed, mêmes réglages et mêmes choix : même partie, sur n'importe quel appareil
/* Chaque sujet a sa propre suite de tirages (zone, combat, casino…), et S.rolls compte où on en est : explorer dans un autre ordre ne décale donc pas le reste
   Math.random ne sert plus qu'aux effets visuels et aux promenades des créatures visibles */
let DICE=null; // suite en cours, sinon hasard ordinaire
const luck=()=>DICE?DICE():Math.random();
const dice=key=>{const n=(S.rolls??={})[key]=(S.rolls[key]||0)+1;return seeded(`${key}#${n}`)};
const withDice=(r,f)=>{const old=DICE;DICE=r;try{return f()}finally{DICE=old}};

/* ---------- Code à partager : 45 bits en 9 caractères, sans 0, 1, I ni O ----------
   seed 30, aléatoire 2, Nuzlocke 1, météo 1, saison 3, créatures visibles 1, contrôle 7 */
const SEED_ABC='23456789ABCDEFGHJKLMNPQRSTUVWXYZ',SEED_RAND=[false,'zones',true];
const seedSum=n=>{let h=0;for(let v=n;v>0n;v>>=5n)h=(h*33+Number(v&31n)+7)%127;return BigInt(h)};
function seedCode(s){let n=BigInt(s.seed>>>0&0x3fffffff);const add=(v,b)=>n=n<<BigInt(b)|BigInt(v);add(Math.max(0,SEED_RAND.indexOf(s.rand)),2);add(s.nuz?1:0,1);add(s.sky===false?0:1,1);add(Math.max(0,SEASON_LIST.indexOf(s.season??'auto')),3);add(s.roam===false?0:1,1);n=n<<7n|seedSum(n);
 let t='';for(let i=0;i<9;i++){t=SEED_ABC[Number(n&31n)]+t;n>>=5n}return t.replace(/(...)(?=.)/g,'$1-')}
// Renvoie les réglages contenus dans le code, ou null s'il est faux
function readSeed(t){t=t.toUpperCase().replace(/[^A-Z0-9]/g,'');if(t.length!==9)return null;let n=0n;for(const c of t){const i=SEED_ABC.indexOf(c);if(i<0)return null;n=n<<5n|BigInt(i)}const sum=n&127n;n>>=7n;if(seedSum(n)!==sum)return null;
 const take=b=>{const v=Number(n&(1n<<BigInt(b))-1n);n>>=BigInt(b);return v},roam=!!take(1),season=SEASON_LIST[take(3)],sky=!!take(1),nuz=!!take(1),rand=SEED_RAND[take(2)],seed=Number(n);return season===undefined||rand===undefined?null:{seed,rand,nuz,sky,season,roam}}
const seedText=s=>[s.rand==='zones'?'aléatoire par zone':s.rand?'aléatoire partout':'créatures normales',s.nuz?'Nuzlocke':'',s.sky?'':'sans météo',s.roam?'':'rencontres classiques'].filter(Boolean).join(', ');

/* ---------- Nouvelle partie : champ où coller une seed ---------- */
const seedRow=()=>`<div class="opt line seed"><b>Seed</b><input id="seedi" type="text" maxlength="24" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="Vide : partie au hasard" aria-label="Seed" aria-describedby="seedm"><small id="seedm" role="status">Pour jouer la même partie que sur un autre appareil, entre sa seed ici.</small></div>`;
// m : choix en cours. redraw : remet les interrupteurs d'accord avec la seed lue
function seedField(m,redraw){const i=$('seedi'),tell=(t,bad)=>{$('seedm').textContent=t;$('seedm').classList.toggle('bad',!!bad);$('modego').disabled=!!bad};
 i.oninput=()=>{const v=i.value.trim();if(!v){m.code=null;return tell('Partie au hasard.')}const r=readSeed(v);if(!r){m.code=null;return tell(v.replace(/[^a-z0-9]/gi,'').length<9?'Seed incomplète : il faut 9 caractères.':'Cette seed est fausse. Vérifie chaque caractère.',1)}
  m.code=r;m.rand=r.rand;m.nuz=r.nuz;redraw();tell(`Seed reconnue : ${seedText(r)}.`)}}
// Un réglage changé après coup donne une autre seed : le champ suit
function seedFollow(m){if(!m.code)return;Object.assign(m.code,{rand:m.rand,nuz:m.nuz});$('seedi').value=seedCode(m.code);$('seedm').textContent=`Réglages changés, la seed aussi : ${seedText(m.code)}.`}
// Choix terminés : réglages de départ, et seed gardée dans S.sk pour l'afficher
function seedStart(m,from){const o={seed:Math.random()*1e9|0,sky:from.sky!==false,season:from.season??'auto',roam:from.roam!==false,...m.code,rand:m.rand,nuz:m.nuz};return{...o,sk:seedCode(o)}}

/* ---------- Options ---------- */
const seedBox=()=>S.sk?`<p class="seedc"><b>${S.sk}</b></p><p>Réglages : ${seedText(readSeed(S.sk))}. Entre-la au début d’une nouvelle partie, sur n’importe quel appareil : mêmes rencontres, mêmes combats, mêmes chromatiques.</p><button data-k="seedcopy">Copier la seed</button>${navigator.share?' <button data-k="seedsend">Partager</button>':''}`:'<p>Cette partie a commencé avant les seeds. La prochaine en aura une.</p>';
async function seedAct(k,b){if(k==='seedsend')return navigator.share({text:`PokeVibe, seed ${S.sk}`}).catch(()=>{});try{await navigator.clipboard.writeText(S.sk);b.textContent='Seed copiée ✓'}catch{b.textContent='Copie impossible, recopie-la'}}
