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

// Attaques
const MOVES={
 bec:{n:'Vive-Attaque',t:'normal',p:40,a:100,u:25,first:1},arc:{n:'Éclair',t:'foudre',p:45,a:100,u:20},herisse:{n:'Rugissement',t:'normal',p:0,a:100,u:15,fx:'atk+'},eclat:{n:'Tonnerre',t:'foudre',p:70,a:85,u:10},
 roulade:{n:'Charge',t:'normal',p:40,a:100,u:25},vrille:{n:'Fouet Lianes',t:'seve',p:45,a:100,u:20},ecorce:{n:'Armure',t:'normal',p:0,a:100,u:15,fx:'def+'},rosee:{n:'Synthèse',t:'seve',p:0,a:100,u:5,fx:'heal'},
 griffe:{n:'Griffe',t:'normal',p:40,a:100,u:25},tison:{n:'Flammèche',t:'braise',p:45,a:100,u:20},cendre:{n:'Brouillard',t:'normal',p:0,a:100,u:15,fx:'def-'},brasier:{n:'Lance-Flammes',t:'braise',p:70,a:85,u:10},
 clapot:{n:'Pistolet à O',t:'maree',p:45,a:100,u:20},corail:{n:'Morsure',t:'tenebres',p:45,a:95,u:18},plonge:{n:'Hydrocanon',t:'maree',p:70,a:82,u:8},lustre:{n:'Repli',t:'maree',p:0,a:100,u:15,fx:'def+'},
 pince:{n:'Jet-Pierres',t:'roche',p:45,a:95,u:20},eboulis:{n:'Éboulement',t:'roche',p:65,a:85,u:10},carapace:{n:'Boul’Armure',t:'normal',p:0,a:100,u:15,fx:'def+'},
 souffle:{n:'Tornade',t:'vent',p:40,a:100,u:25},graines:{n:'Tranch’Herbe',t:'seve',p:45,a:95,u:18},essor:{n:'Hâte',t:'psy',p:0,a:100,u:15,fx:'atk+'},
 lueur:{n:'Écras’Face',t:'normal',p:40,a:100,u:25},bave:{n:'Charme',t:'brume',p:0,a:100,u:15,fx:'def-'},songe:{n:'Métronome',t:'normal',p:65,a:85,u:10},
 poudre:{n:'Danse Flammes',t:'braise',p:45,a:95,u:18},
 massif:{n:'Coup Massif',t:'normal',p:70,a:85,u:10},solaire:{n:'Rayon Solaire',t:'seve',p:70,a:85,u:10},lameair:{n:'Lame d’Air',t:'vent',p:65,a:88,u:12},
 givre:{n:'Poudreuse',t:'glace',p:45,a:100,u:20},glacial:{n:'Rayon Glacé',t:'glace',p:70,a:85,u:10},paume:{n:'Coup de Paume',t:'combat',p:45,a:100,u:20},pied:{n:'Pied Tournant',t:'combat',p:70,a:85,u:10},
 dard:{n:'Dard Toxique',t:'poison',p:45,a:100,u:20},acide:{n:'Jet d’Acide',t:'poison',p:70,a:85,u:10},boue:{n:'Jet de Boue',t:'sol',p:45,a:95,u:20},secousse:{n:'Secousse',t:'sol',p:70,a:88,u:10},
 onde:{n:'Onde Mentale',t:'psy',p:45,a:100,u:20},choc:{n:'Choc Psychique',t:'psy',p:70,a:85,u:10},piqure:{n:'Piqûre',t:'insecte',p:45,a:100,u:20},elytre:{n:'Élytres Croisés',t:'insecte',p:70,a:85,u:10},
 hantise:{n:'Souffle Spectral',t:'spectre',p:45,a:100,u:20},ombre:{n:'Sphère d’Ombre',t:'spectre',p:70,a:85,u:10},drake:{n:'Souffle de Dragon',t:'dragon',p:45,a:100,u:20},serre:{n:'Serres de Dragon',t:'dragon',p:70,a:85,u:10},
 machoire:{n:'Mâchoire Sombre',t:'tenebres',p:70,a:85,u:10},fer:{n:'Griffe de Fer',t:'acier',p:45,a:100,u:20},metal:{n:'Rayon Métal',t:'acier',p:70,a:85,u:10},feerie:{n:'Brise Féerique',t:'brume',p:45,a:100,u:20},lunaire:{n:'Éclat Lunaire',t:'brume',p:70,a:85,u:10},
 /* Apprises en montant de niveau. crit : critiques fréquents, drain : rend la moitié des dégâts, recoil : blesse le lanceur, first : frappe en premier, st : inflige un statut */
 tranche:{n:'Tranche',t:'normal',p:58,a:95,u:15,crit:1},assaut:{n:'Assaut Final',t:'normal',p:100,a:85,u:5,recoil:1},
 roue:{n:'Roue de Feu',t:'braise',p:58,a:95,u:15},deflag:{n:'Déflagration',t:'braise',p:95,a:75,u:5},
 vague:{n:'Vague Vive',t:'maree',p:58,a:95,u:15},raz:{n:'Raz-de-Marée',t:'maree',p:95,a:75,u:5},
 racine:{n:'Racines Voraces',t:'seve',p:52,a:95,u:12,drain:1},tempete:{n:'Tempête de Feuilles',t:'seve',p:95,a:75,u:5},
 decharge:{n:'Décharge',t:'foudre',p:58,a:95,u:15},ciel:{n:'Colère du Ciel',t:'foudre',p:95,a:75,u:5},
 crocgel:{n:'Crocs Gelés',t:'glace',p:58,a:95,u:15},blizzard:{n:'Grand Blizzard',t:'glace',p:95,a:75,u:5},
 duo:{n:'Double Poing',t:'combat',p:58,a:95,u:15},poing:{n:'Poing Ultime',t:'combat',p:100,a:85,u:5,recoil:1},
 croc:{n:'Morsure Acide',t:'poison',p:58,a:95,u:15},nappe:{n:'Nappe Toxique',t:'poison',p:95,a:75,u:5},
 tunnel:{n:'Tunnel',t:'sol',p:58,a:95,u:15},seisme:{n:'Grand Séisme',t:'sol',p:95,a:75,u:5},
 pique:{n:'Piqué',t:'vent',p:52,a:95,u:12,first:1},ouragan:{n:'Ouragan',t:'vent',p:95,a:75,u:5},
 reve:{n:'Rêve Perçant',t:'psy',p:52,a:95,u:12,drain:1},esprit:{n:'Tempête Mentale',t:'psy',p:95,a:75,u:5},
 dard2:{n:'Suce-Sève',t:'insecte',p:52,a:95,u:12,drain:1},essaim:{n:'Essaim Royal',t:'insecte',p:95,a:75,u:5},
 lame:{n:'Roc Tranchant',t:'roche',p:58,a:92,u:15,crit:1},roc:{n:'Chute de Montagne',t:'roche',p:95,a:75,u:5},
 griffombre:{n:'Griffe d’Ombre',t:'spectre',p:58,a:95,u:15,crit:1},nuit:{n:'Nuit sans Fin',t:'spectre',p:95,a:75,u:5},
 queue:{n:'Queue de Dragon',t:'dragon',p:58,a:95,u:15},colere:{n:'Colère du Dragon',t:'dragon',p:95,a:75,u:5},
 basse:{n:'Coup Bas',t:'tenebres',p:52,a:95,u:12,first:1},eclipse:{n:'Éclipse',t:'tenebres',p:95,a:75,u:5},
 acier:{n:'Poing d’Acier',t:'acier',p:58,a:95,u:15},titan:{n:'Marteau Titan',t:'acier',p:100,a:85,u:5,recoil:1},
 baiser:{n:'Baiser Voleur',t:'brume',p:52,a:95,u:12,drain:1},aurore:{n:'Aurore Féerique',t:'brume',p:95,a:75,u:5},
 spore:{n:'Poudre Dodo',t:'seve',p:0,a:70,u:10,st:'slp'},toxine:{n:'Toxine',t:'poison',p:0,a:90,u:10,st:'psn'},fige:{n:'Onde Statique',t:'foudre',p:0,a:90,u:10,st:'par'},follet:{n:'Feu Follet',t:'braise',p:0,a:85,u:10,st:'brn'},
 /* Seulement par CT ou CS */
 tombero:{n:'Tomberoche',t:'roche',p:50,a:95,u:15},vibraqua:{n:'Vibraqua',t:'maree',p:60,a:100,u:15},gigasang:{n:'Giga-Sangsue',t:'seve',p:62,a:100,u:10,drain:1},bombe:{n:'Bomb-Beurk',t:'poison',p:76,a:95,u:10},psyko:{n:'Psyko',t:'psy',p:78,a:95,u:10},
 meteores:{n:'Météores',t:'normal',p:52,a:100,u:20},casse:{n:'Casse-Brique',t:'combat',p:62,a:100,u:15},aeropik:{n:'Aéropique',t:'vent',p:60,a:100,u:20},laser:{n:'Ultralaser',t:'normal',p:115,a:75,u:5},
 coupe:{n:'Coupe',t:'normal',p:50,a:95,u:30},vol:{n:'Vol',t:'vent',p:70,a:95,u:15},surf:{n:'Surf',t:'maree',p:74,a:100,u:15},force:{n:'Force',t:'normal',p:68,a:100,u:15},flash:{n:'Flash',t:'normal',p:0,a:95,u:20,fx:'def-'}
};
// Pour chaque type : attaque légère, attaque puissante, attaque de soutien
const KIT={normal:['corail','massif','herisse'],braise:['tison','brasier','cendre'],maree:['clapot','plonge','lustre'],seve:['vrille','solaire','rosee'],foudre:['arc','eclat','herisse'],glace:['givre','glacial','ecorce'],combat:['paume','pied','essor'],poison:['dard','acide','cendre'],sol:['boue','secousse','ecorce'],vent:['souffle','lameair','essor'],psy:['onde','choc','essor'],insecte:['piqure','elytre','ecorce'],roche:['pince','eboulis','carapace'],spectre:['hantise','ombre','cendre'],dragon:['drake','serre','essor'],tenebres:['corail','machoire','cendre'],acier:['fer','metal','carapace'],brume:['feerie','lunaire','bave']};

// Moyenne et ultime de chaque type, et type de complément des espèces à type unique
const KIT2={normal:['tranche','assaut'],braise:['roue','deflag'],maree:['vague','raz'],seve:['racine','tempete'],foudre:['decharge','ciel'],glace:['crocgel','blizzard'],combat:['duo','poing'],poison:['croc','nappe'],sol:['tunnel','seisme'],vent:['pique','ouragan'],psy:['reve','esprit'],insecte:['dard2','essaim'],roche:['lame','roc'],spectre:['griffombre','nuit'],dragon:['queue','colere'],tenebres:['basse','eclipse'],acier:['acier','titan'],brume:['baiser','aurore']};
const COVER={normal:'sol',braise:'combat',maree:'glace',seve:'poison',foudre:'normal',glace:'maree',combat:'roche',poison:'tenebres',sol:'roche',vent:'normal',psy:'brume',insecte:'poison',roche:'sol',spectre:'tenebres',dragon:'braise',tenebres:'spectre',acier:'roche',brume:'psy'},AFFLICT={seve:'spore',poison:'toxine',foudre:'fige',braise:'follet',spectre:'follet',psy:'spore'};

// Compatibilité avec les 8 noms de départ de la carte
const ALIAS={voltuette:25,tatousse:1,cendrynx:4,loutrail:7,crabaroc:74,aigrelou:16,limelune:35,phalumine:37};

const DEX = typeof POKEDEX_151 !== 'undefined' ? POKEDEX_151 : [];
// Types de chaque espèce, dans l'ordre des numéros (une ou deux lettres de TYPE_KEY)
const SPECIES_TYPES = 'GP GP GP F F FV W W W B B BV BP BP BP NV NV NV N N NV NV P P E E S S P P PS P P PS M M F F NM NM PV PV GP GP GP BG BG BP BP S S N N W W C C F F W W WC Y Y Y C C C GP GP GP WP WP RS RS RS F F WY WY EA EA NV NV NV W WI P P W WI HP HP HP RS Y Y W W E E GY GY S S C C N P P SR SR N G N W W W W W WY YM BV IY E F B N W WV WI N N W E F N RW RW RW RW RV N IV EV FV D D DV Y Y'.split(' ');
// Attaques : une normale, une légère du type principal, une du second type (ou de soutien), une puissante
for (const c of DEX) {
  c.ts = [...(SPECIES_TYPES[c.id - 1] || 'N')].map(l => TYPE_KEY[l]);
  c.t = c.ts[0];
  const main = c.t === 'normal' && c.ts[1] ? c.ts[1] : c.t, other = c.ts.find(t => t !== main), kit = KIT[main];
  const basic = ['roulade', 'griffe', 'bec', 'lueur'][c.id % 4];
  c.m = [basic, kit[0], other && other !== 'normal' ? KIT[other][0] : kit[2], kit[1]]; // attaques d'avant l'apprentissage : sert à relire les anciennes parties
  // Attaques apprises : [niveau, attaque]. Le décalage évite que toutes les espèces apprennent aux mêmes niveaux
  const second = other || COVER[main], k2 = KIT[second], shift = c.id % 3, aid = AFFLICT[main] || AFFLICT[other] || ['essor', 'herisse', 'ecorce', 'cendre'].filter(k => k !== kit[2])[c.id % 3];
  const at = [[1, basic], [3, kit[0]], [6, kit[2]], [10, k2[0]], [15, KIT2[main][0]], [20, aid], [25, KIT2[second][0]], [31, kit[1]], [38, k2[1]], [46, KIT2[main][1]], [54, KIT2[second][1]]], got = new Set();
  c.learn = at.filter(([, k]) => !got.has(k) && got.add(k)).map(([l, k]) => [l > 6 ? l + shift : l, k]);
}
// Attaques d'une créature rencontrée à ce niveau : les trois offensives les plus récentes et le dernier soutien
const movesAt = (id, l) => {
  const all = dex(id).learn.filter(e => e[0] <= l).map(e => e[1]), hit = all.filter(k => MOVES[k].p), aid = all.filter(k => !MOVES[k].p).slice(-1);
  return [...hit.slice(aid.length ? -3 : -4), ...aid];
};
const fullPP = c => { c.pp = c.mv.map(k => MOVES[k].u); delete c.left; }; // left : PP des attaques mises de côté
const dex = id => {
  const num = ALIAS[id] || Number(id) || 25;
  return DEX.find(c => c.id === num) || DEX[0];
};

// Statistiques, dans l'ordre des tableaux s (espèce) et ivs (individu)
const STATS = ['PV', 'Attaque', 'Défense', 'Vitesse'];
const IV_MAX = 31; // potentiel de naissance, tiré une fois pour toutes
// EV : l'entraînement. 4 EV valent 1 point au niveau 100, 252 au plus par statistique et 510 en tout
const EV_MAX = 252, EV_ALL = 510;
const SHINY_RATE = 1 / 64; // chance qu'une créature sauvage soit chromatique
// Natures : up gagne 10 %, down perd 10 % (indices de STATS). Sans up ni down : neutre
const NATURES = {
  rigide: { n: 'Rigide', up: 1, down: 2 },
  brave: { n: 'Brave', up: 1, down: 3 },
  assure: { n: 'Assuré', up: 2, down: 1 },
  placide: { n: 'Placide', up: 2, down: 3 },
  timide: { n: 'Timide', up: 3, down: 1 },
  jovial: { n: 'Jovial', up: 3, down: 2 },
  robuste: { n: 'Robuste' },
  serieux: { n: 'Sérieux' }
};
const natureMult = (c, i) => { const n = NATURES[c.nature]; return n?.up === i ? 1.1 : n?.down === i ? .9 : 1; };
const rollIvs = () => STATS.map(() => Math.floor(Math.random() * (IV_MAX + 1)));
const rollNature = () => { const k = Object.keys(NATURES); return k[Math.floor(Math.random() * k.length)]; };
// Au niveau 100, un IV vaut un point et quatre EV aussi. Les statistiques d'espèce sont notées sur une échelle 2,5 fois plus petite
const potential = (c, i) => (dex(c.id).s[i] * 2.5 + (c.ivs?.[i] ?? 0) + Math.floor((c.evs?.[i] ?? 0) / 4)) * c.l / 100;
// Non arrondi : sinon, à bas niveau, deux individus différents finiraient avec les mêmes valeurs
const stat = (c, i) => (4 + potential(c, i)) * natureMult(c, i);

// Nom affiché dans les menus (HTML). Étoile dorée = version chromatique
const STAR = '<i class="star" role="img" aria-label="chromatique">★</i>';
const label = c => dex(c.id).n + (c.shiny ? ' ' + STAR : '');
const maxHp = c => 10 + c.l + Math.floor(potential(c, 0));
// EV donnés par une espèce battue : dans sa meilleure statistique, 1 pour une forme de base, 2 pour une évolution, 3 pour un dernier stade ou une créature unique
const evYield = id => { const s = dex(id).s, from = EVO_FROM[id]; return [s.indexOf(Math.max(...s)), id >= 144 && id <= 146 || id >= 150 ? 3 : !from ? 1 : EVO_FROM[from.from] ? 3 : 2]; };
// Ajoute les EV dans la limite des plafonds, et les PV gagnés avec. Renvoie ce qui a vraiment été gagné
function train(c, id) { const [i, n] = evYield(id), e = c.evs ??= STATS.map(() => 0), got = Math.max(0, Math.min(n, EV_MAX - e[i], EV_ALL - e.reduce((a, b) => a + b))), h = maxHp(c); e[i] += got; if (c.hp > 0) c.hp += maxHp(c) - h; return [i, got]; }
// EV qu'une vitamine peut encore donner à cette créature dans la statistique i
const VIT_MAX = 100, vitGain = (c, i) => { const e = c.evs ?? [0, 0, 0, 0]; return Math.max(0, Math.min(10, VIT_MAX - e[i], EV_ALL - e.reduce((a, b) => a + b))); };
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
function make(id,l,wild=false){const c={id,l,xp:0,ivs:rollIvs(),evs:STATS.map(()=>0),nature:rollNature(),shiny:wild&&Math.random()<SHINY_RATE*(S?.f?.charme?3:1)};c.hp=maxHp(c);c.mv=movesAt(id,l);fullPP(c);return c}
function heal(c){if(c.dead)return; // Nuzlocke : un K.O. est définitif
 c.hp=maxHp(c);c.st=null;fullPP(c)}
