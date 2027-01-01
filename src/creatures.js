// Les 18 types : nom, couleur
const TYPES={normal:['Normal','#8f8a70'],braise:['Feu','#d2553a'],maree:['Eau','#2f86b8'],seve:['Plante','#4f9a4a'],foudre:['Électrik','#b98a12'],glace:['Glace','#4fa3a8'],combat:['Combat','#a8402f'],poison:['Poison','#8f4c9c'],sol:['Sol','#a8803f'],vent:['Vol','#6f82c4'],psy:['Psy','#d0507a'],insecte:['Insecte','#7f9020'],roche:['Roche','#8a7360'],spectre:['Spectre','#5f5088'],dragon:['Dragon','#5a48c8'],tenebres:['Ténèbres','#5a4a40'],acier:['Acier','#7c7c98'],brume:['Fée','#c8649a']};
// Une lettre par type, pour garder les deux tableaux ci-dessous lisibles
const TYPE_KEY={N:'normal',F:'braise',W:'maree',G:'seve',E:'foudre',I:'glace',C:'combat',P:'poison',S:'sol',V:'vent',Y:'psy',B:'insecte',R:'roche',H:'spectre',D:'dragon',K:'tenebres',A:'acier',M:'brume'};
// Efficacité, par type d'attaque : [×2, ×0,5, sans effet]. Le reste vaut ×1
const CHART={N:['','RA','H'],F:['GIBA','FWRD',''],W:['FSR','WGD',''],E:['WV','EGD','S'],G:['WSR','FGPVBDA',''],I:['GSVD','FWIA',''],C:['NIRKA','PVYBM','H'],P:['GM','PSRH','A'],S:['FEPRA','GB','V'],V:['GCB','ERA',''],Y:['CP','YA','K'],B:['GYK','FCPVHAM',''],R:['FIVB','CSA',''],H:['YH','K','N'],D:['D','A','M'],K:['YH','CKM',''],A:['IRM','FWEA',''],M:['CDK','FPA','']};
const EFF={};
for(const k in CHART){const o=EFF[TYPE_KEY[k]]={};CHART[k].forEach((l,i)=>{for(const d of l)o[TYPE_KEY[d]]=[2,.5,0][i]})}
// Efficacité d'un type d'attaque sur une espèce : les deux types se multiplient (de 0 à 4)
const effect=(t,id)=>dex(id).ts.reduce((p,d)=>p*(EFF[t]?.[d]??1),1);

// Compatibilité avec les 8 noms de départ de la carte
const ALIAS={voltuette:25,tatousse:1,cendrynx:4,loutrail:7,crabaroc:74,aigrelou:16,limelune:35,phalumine:37};

const DEX = typeof POKEDEX_151 !== 'undefined' ? POKEDEX_151 : [];
// Types de chaque espèce, dans l'ordre des numéros (une ou deux lettres de TYPE_KEY)
const SPECIES_TYPES = 'GP GP GP F F FV W W W B B BV BP BP BP NV NV NV N N NV NV P P E E S S P P PS P P PS M M F F NM NM PV PV GP GP GP BG BG BP BP S S N N W W C C F F W W WC Y Y Y C C C GP GP GP WP WP RS RS RS F F WY WY EA EA NV NV NV W WI P P W WI HP HP HP RS Y Y W W E E GY GY S S C C N P P SR SR N G N W W W W W WY YM BV IY E F B N W WV WI N N W E F N RW RW RW RW RV N IV EV FV D D DV Y Y'.split(' ');
for (const c of DEX) {
  c.ts = [...(SPECIES_TYPES[c.id - 1] || 'N')].map(l => TYPE_KEY[l]);
  c.t = c.ts[0];
  c.s = [...c.s.slice(0, 4), ...SPECIAL[c.id - 1]];
  c.learn = LEARN[c.id - 1];
}
// Attaques d'une créature rencontrée à ce niveau : les quatre dernières apprises
const movesAt = (id, l) => dex(id).learn.filter(e => e[0] <= l).map(e => e[1]).slice(-4);
// PP Plus : jusqu'à 3 par attaque, +20 % chacun. Le compte est dans c.plus
const maxPP = (c, k) => MOVES[k].u + Math.floor(MOVES[k].u / 5) * (c.plus?.[k] || 0);
const fullPP = c => { c.pp = c.mv.map(k => maxPP(c, k)); delete c.left; }; // left : PP des attaques mises de côté
const dex = id => {
  const num = ALIAS[id] || Number(id) || 25;
  return DEX.find(c => c.id === num) || DEX[0];
};

// Statistiques, dans l'ordre des tableaux s (espèce) et ivs (individu)
const STATS = ['PV', 'Attaque', 'Défense', 'Vitesse', 'Att. Spé.', 'Déf. Spé.'];
const STAT_ORDER = [0, 1, 2, 4, 5, 3]; // ordre d'affichage
const IV_MAX = 31; // potentiel de naissance, tiré une fois pour toutes
// EV : l'entraînement. 4 EV valent 1 point au niveau 100, 252 au plus par statistique et 510 en tout
const EV_MAX = 252, EV_ALL = 510;
const SHINY_RATE = 1 / 64; // chance qu'une créature sauvage soit chromatique
// Natures : up gagne 10 %, down perd 10 % (indices de STATS). Sans up ni down : neutre
const NATURES = {
  robuste: { n: 'Hardi' },
  solo: { n: 'Solo', up: 1, down: 2 },
  brave: { n: 'Brave', up: 1, down: 3 },
  rigide: { n: 'Rigide', up: 1, down: 4 },
  mauvais: { n: 'Mauvais', up: 1, down: 5 },
  assure: { n: 'Assuré', up: 2, down: 1 },
  docile: { n: 'Docile' },
  placide: { n: 'Relax', up: 2, down: 3 },
  malin: { n: 'Malin', up: 2, down: 4 },
  lache: { n: 'Lâche', up: 2, down: 5 },
  timide: { n: 'Timide', up: 3, down: 1 },
  presse: { n: 'Pressé', up: 3, down: 2 },
  serieux: { n: 'Sérieux' },
  jovial: { n: 'Jovial', up: 3, down: 4 },
  naif: { n: 'Naïf', up: 3, down: 5 },
  modeste: { n: 'Modeste', up: 4, down: 1 },
  doux: { n: 'Doux', up: 4, down: 2 },
  discret: { n: 'Discret', up: 4, down: 3 },
  pudique: { n: 'Pudique' },
  foufou: { n: 'Foufou', up: 4, down: 5 },
  calme: { n: 'Calme', up: 5, down: 1 },
  gentil: { n: 'Gentil', up: 5, down: 2 },
  malpoli: { n: 'Malpoli', up: 5, down: 3 },
  prudent: { n: 'Prudent', up: 5, down: 4 },
  bizarre: { n: 'Bizarre' }
};
const natureMult = (c, i) => { const n = NATURES[c.nature]; return n?.up === i ? 1.1 : n?.down === i ? .9 : 1; };
const rollIvs = () => STATS.map(() => Math.floor(luck() * (IV_MAX + 1)));
const rollNature = () => { const k = Object.keys(NATURES); return k[Math.floor(luck() * k.length)]; };
// Formules officielles : au niveau 100, un IV vaut un point et quatre EV aussi
const potential = (c, i) => (dex(c.id).s[i] * 2 + (c.ivs?.[i] ?? 0) + Math.floor((c.evs?.[i] ?? 0) / 4)) * c.l / 100;
// Non arrondi : sinon, à bas niveau, deux individus différents finiraient avec les mêmes valeurs
const stat = (c, i) => (5 + potential(c, i)) * natureMult(c, i);

// Nom affiché dans les menus (HTML). Étoile dorée = version chromatique
const STAR = '<i class="star" role="img" aria-label="chromatique">★</i>';
const label = c => dex(c.id).n + (c.shiny ? ' ' + STAR : '');
const maxHp = c => 10 + c.l + Math.floor(potential(c, 0));
// EV donnés par une espèce battue : dans sa meilleure statistique, 1 pour une forme de base, 2 pour une évolution, 3 pour un dernier stade ou une créature unique
const evYield = id => { const s = dex(id).s, from = EVO_FROM[id]; return [s.indexOf(Math.max(...s)), id >= 144 && id <= 146 || id >= 150 ? 3 : !from ? 1 : EVO_FROM[from.from] ? 3 : 2]; };
// Ajoute les EV dans la limite des plafonds, et les PV gagnés avec. Renvoie ce qui a vraiment été gagné
function train(c, id) { const [i, n] = evYield(id), e = c.evs ??= STATS.map(() => 0), got = Math.max(0, Math.min(n, EV_MAX - e[i], EV_ALL - e.reduce((a, b) => a + b))), h = maxHp(c); e[i] += got; if (c.hp > 0) c.hp += maxHp(c) - h; return [i, got]; }
// EV qu'une vitamine peut encore donner à cette créature dans la statistique i
const VIT_MAX = 100, vitGain = (c, i) => { const e = c.evs ?? STATS.map(() => 0); return Math.max(0, Math.min(10, VIT_MAX - e[i], EV_ALL - e.reduce((a, b) => a + b))); };
const need = l => Math.round(14 * l * (1 + Math.max(0, l - 34) / 20)); // la montée ralentit après le niveau 34
/* Données officielles, dans l'ordre des numéros : expérience de base, taux de capture (3 à 255), courbe de croissance (r rapide, m moyenne, n parabolique, l lente) */
const BASE_XP='64 142 236 62 142 240 63 142 239 39 72 178 39 72 178 50 122 216 51 145 52 155 58 157 112 218 60 158 55 128 227 55 128 227 113 217 60 177 95 196 49 159 64 138 221 57 142 61 158 53 149 58 154 64 175 61 159 70 194 60 135 230 62 140 225 61 142 227 60 137 221 67 180 60 137 223 82 175 63 172 65 163 132 62 165 65 166 65 175 61 184 62 142 225 77 66 169 65 166 66 172 65 186 64 149 159 159 77 68 172 69 170 395 87 172 59 154 64 158 68 182 161 100 159 172 173 175 172 40 189 187 101 65 184 184 184 79 71 173 71 173 180 189 261 261 261 60 147 270 306 270'.split(' ').map(Number);
const CATCH='45 45 45 45 45 45 45 45 45 255 120 45 255 120 45 255 120 45 255 127 255 90 255 90 190 75 255 90 235 120 45 235 120 45 150 25 190 75 170 50 255 90 255 120 45 190 75 190 75 255 50 255 90 190 75 190 75 190 75 255 120 45 200 100 50 180 90 45 255 120 45 190 60 255 120 45 190 60 190 75 190 60 45 190 45 190 75 190 75 190 60 190 90 45 45 190 75 225 60 190 60 90 45 190 75 45 45 45 190 60 120 60 30 45 45 225 75 225 60 225 60 45 45 45 45 45 45 45 255 45 45 35 45 45 45 45 45 45 45 45 45 45 25 3 3 3 45 45 45 3 45'.split(' ').map(Number);
const GROWTH='nnnnnnnnnmmmmmmnnnmmmmmmmmmmnnnnnnrrmmrrmmnnnmmmmmmmmmmmmllnnnnnnnnnnnnllnnnmmmmmmmmmmmmmllnnnmmmmmmmllmmmmmmmllrmmmmmmllmmmmmlllllmmmmmmmmmmllllllllln';
// Expérience donnée par une espèce : 1 = moyenne. L'écart est resserré, pour que les combats du début ne rapportent pas trois fois rien
const yieldOf = id => .0361 * BASE_XP[dex(id).id - 1] ** .731;
// Vitesse de progression de l'espèce qui reçoit l'expérience
const growth = id => ({ r: 1.2, m: 1, n: 1, l: .85 })[GROWTH[dex(id).id - 1]];
const yieldName = id => { const y = yieldOf(id); return y < .7 ? 'faible' : y < 1.1 ? 'moyenne' : y < 1.6 ? 'forte' : 'très forte'; };
/* Évolutions : départ>arrivée:palier. Un nombre est un niveau, une lettre une Pierre (f feu, e eau, d foudre, p plante, l lune). Les évolutions par échange se font au niveau 40 */
const STONES={f:'pfeu',e:'peau',d:'pfoudre',p:'pplante',l:'plune'},EVO={};
`1>2:16 2>3:32 4>5:16 5>6:36 7>8:16 8>9:36 10>11:7 11>12:10 13>14:7 14>15:10 16>17:18 17>18:36 19>20:20 21>22:20 23>24:22 25>26:d 27>28:22 29>30:16 30>31:l 32>33:16 33>34:l
35>36:l 37>38:f 39>40:l 41>42:22 43>44:21 44>45:p 46>47:24 48>49:31 50>51:26 52>53:28 54>55:33 56>57:28 58>59:f 60>61:25 61>62:e 63>64:16 64>65:40 66>67:28 67>68:40 69>70:21 70>71:p
72>73:30 74>75:25 75>76:40 77>78:40 79>80:37 81>82:30 84>85:31 86>87:34 88>89:38 90>91:e 92>93:25 93>94:40 96>97:26 98>99:28 100>101:30 102>103:p 104>105:28 109>110:35 111>112:42
116>117:32 118>119:33 120>121:e 129>130:20 133>134:e 133>135:d 133>136:f 138>139:40 140>141:40 147>148:30 148>149:55`
 .split(/\s+/).forEach(e=>{const[a,to,p]=e.split(/[>:]/);(EVO[a]??=[]).push(STONES[p]?{to:+to,stone:STONES[p]}:{to:+to,lv:+p})});
const EVO_FROM={};for(const a in EVO)for(const e of EVO[a])EVO_FROM[e.to]={...e,from:+a};
const evoAt=c=>EVO[c.id]?.find(e=>e.lv<=c.l);
// wild : rencontre sauvage, seule occasion d'être chromatique
function make(id,l,wild=false){if(!DICE)return withDice(dice(`m/${id}/${l}`),()=>make(id,l,wild));const c={id,l,xp:0,ivs:rollIvs(),evs:STATS.map(()=>0),nature:rollNature(),shiny:wild&&luck()<SHINY_RATE*(S?.f?.charme?3:1)};c.hp=maxHp(c);c.mv=movesAt(id,l);fullPP(c);return c}
function heal(c){if(c.dead)return; // Nuzlocke : un K.O. est définitif
 c.hp=maxHp(c);c.st=null;fullPP(c)}
