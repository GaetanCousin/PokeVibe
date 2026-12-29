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
 bec:{n:'Vive-Attaque',t:'normal',p:40,a:100,u:25},arc:{n:'Éclair',t:'foudre',p:45,a:100,u:20},herisse:{n:'Rugissement',t:'normal',p:0,a:100,u:15,fx:'atk+'},eclat:{n:'Tonnerre',t:'foudre',p:70,a:85,u:10},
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
 machoire:{n:'Mâchoire Sombre',t:'tenebres',p:70,a:85,u:10},fer:{n:'Griffe de Fer',t:'acier',p:45,a:100,u:20},metal:{n:'Rayon Métal',t:'acier',p:70,a:85,u:10},feerie:{n:'Brise Féerique',t:'brume',p:45,a:100,u:20},lunaire:{n:'Éclat Lunaire',t:'brume',p:70,a:85,u:10}
};
// Pour chaque type : attaque légère, attaque puissante, attaque de soutien
const KIT={normal:['corail','massif','herisse'],braise:['tison','brasier','cendre'],maree:['clapot','plonge','lustre'],seve:['vrille','solaire','rosee'],foudre:['arc','eclat','herisse'],glace:['givre','glacial','ecorce'],combat:['paume','pied','essor'],poison:['dard','acide','cendre'],sol:['boue','secousse','ecorce'],vent:['souffle','lameair','essor'],psy:['onde','choc','essor'],insecte:['piqure','elytre','ecorce'],roche:['pince','eboulis','carapace'],spectre:['hantise','ombre','cendre'],dragon:['drake','serre','essor'],tenebres:['corail','machoire','cendre'],acier:['fer','metal','carapace'],brume:['feerie','lunaire','bave']};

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
  c.m = [['roulade', 'griffe', 'bec', 'lueur'][c.id % 4], kit[0], other && other !== 'normal' ? KIT[other][0] : kit[2], kit[1]];
}
const dex = id => {
  const num = ALIAS[id] || Number(id) || 25;
  return DEX.find(c => c.id === num) || DEX[0];
};

// Statistiques, dans l'ordre des tableaux s (espèce) et ivs (individu)
const STATS = ['PV', 'Attaque', 'Défense', 'Vitesse'];
const IV_MAX = 15;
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
const potential = (c, i) => (dex(c.id).s[i] + (c.ivs?.[i] ?? 0)) * c.l / 40;
// Non arrondi : sinon, à bas niveau, deux individus différents finiraient avec les mêmes valeurs
const stat = (c, i) => (4 + potential(c, i)) * natureMult(c, i);

// Nom affiché dans les menus (HTML). Étoile dorée = version chromatique
const STAR = '<i class="star" role="img" aria-label="chromatique">★</i>';
const label = c => dex(c.id).n + (c.shiny ? ' ' + STAR : '');
const maxHp = c => 10 + c.l + Math.floor(potential(c, 0));
const need = l => 14 * l;
/* Évolutions : départ>arrivée:palier. Un nombre est un niveau, une lettre une Pierre (f feu, e eau, d foudre, p plante) */
const STONES={f:'pfeu',e:'peau',d:'pfoudre',p:'pplante'},EVO={};
`1>2:16 2>3:32 4>5:16 5>6:36 7>8:16 8>9:36 10>11:7 11>12:10 13>14:7 14>15:10 16>17:18 17>18:36 19>20:20 21>22:20 23>24:22 25>26:d 27>28:22 29>30:16 30>31:p 32>33:16 33>34:p
35>36:e 37>38:f 39>40:e 41>42:22 43>44:21 44>45:p 46>47:24 48>49:31 50>51:26 52>53:28 54>55:33 56>57:28 58>59:f 60>61:25 61>62:e 63>64:16 64>65:40 66>67:28 67>68:40 69>70:21 70>71:p
72>73:30 74>75:25 75>76:40 77>78:40 79>80:37 81>82:30 84>85:31 86>87:34 88>89:38 90>91:e 92>93:25 93>94:40 96>97:26 98>99:28 100>101:30 102>103:p 104>105:28 109>110:35 111>112:42
116>117:32 118>119:33 120>121:e 129>130:20 133>134:e 133>135:d 133>136:f 138>139:40 140>141:40 147>148:30 148>149:55`
 .split(/\s+/).forEach(e=>{const[a,to,p]=e.split(/[>:]/);(EVO[a]??=[]).push(STONES[p]?{to:+to,stone:STONES[p]}:{to:+to,lv:+p})});
const EVO_FROM={};for(const a in EVO)for(const e of EVO[a])EVO_FROM[e.to]={...e,from:+a};
const evoAt=c=>EVO[c.id]?.find(e=>e.lv<=c.l);
// wild : rencontre sauvage, seule occasion d'être chromatique
function make(id,l,wild=false){const c={id,l,xp:0,ivs:rollIvs(),nature:rollNature(),shiny:wild&&Math.random()<SHINY_RATE};c.hp=maxHp(c);c.pp=dex(id).m.map(m=>MOVES[m].u);return c}
function heal(c){if(c.dead)return; // Nuzlocke : un K.O. est définitif
 c.hp=maxHp(c);c.st=null;c.pp=dex(c.id).m.map(m=>MOVES[m].u)}
