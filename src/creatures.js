// Types et efficacité
const TYPES={seve:['Plante','#4f9a4a'],braise:['Feu','#d2553a'],maree:['Eau','#2f86b8'],foudre:['Électrik','#b98a12'],roche:['Roche','#8a7360'],vent:['Vol','#5d93a0'],brume:['Fée','#8468ac']};
const EFF={seve:{maree:1.5,roche:1.5,braise:.6,vent:.6},braise:{seve:1.5,vent:1.5,maree:.6,roche:.6},maree:{braise:1.5,roche:1.5,seve:.6,foudre:.6},foudre:{maree:1.5,vent:1.5,roche:.6,seve:.6},roche:{braise:1.5,foudre:1.5,seve:.6,maree:.6},vent:{seve:1.5,brume:1.5,foudre:.6,roche:.6},brume:{brume:1.5,roche:.6}};

// Attaques
const MOVES={
 bec:{n:'Vive-Attaque',t:'vent',p:40,a:100,u:25},arc:{n:'Éclair',t:'foudre',p:45,a:100,u:20},herisse:{n:'Rugissement',t:'foudre',p:0,a:100,u:15,fx:'atk+'},eclat:{n:'Tonnerre',t:'foudre',p:70,a:85,u:10},
 roulade:{n:'Charge',t:'roche',p:40,a:100,u:25},vrille:{n:'Fouet Lianes',t:'seve',p:45,a:100,u:20},ecorce:{n:'Armure',t:'seve',p:0,a:100,u:15,fx:'def+'},rosee:{n:'Synthèse',t:'seve',p:0,a:100,u:5,fx:'heal'},
 griffe:{n:'Griffe',t:'braise',p:40,a:100,u:25},tison:{n:'Flammèche',t:'braise',p:45,a:100,u:20},cendre:{n:'Brouillard',t:'brume',p:0,a:100,u:15,fx:'def-'},brasier:{n:'Lance-Flammes',t:'braise',p:70,a:85,u:10},
 clapot:{n:'Pistolet à O',t:'maree',p:45,a:100,u:20},corail:{n:'Morsure',t:'roche',p:45,a:95,u:18},plonge:{n:'Hydrocanon',t:'maree',p:70,a:82,u:8},lustre:{n:'Repli',t:'maree',p:0,a:100,u:15,fx:'def+'},
 pince:{n:'Jet-Pierres',t:'roche',p:45,a:95,u:20},eboulis:{n:'Éboulement',t:'roche',p:65,a:85,u:10},carapace:{n:'Boul’Armure',t:'roche',p:0,a:100,u:15,fx:'def+'},
 souffle:{n:'Tornade',t:'vent',p:40,a:100,u:25},graines:{n:'Tranch’Herbe',t:'seve',p:45,a:95,u:18},essor:{n:'Hâte',t:'vent',p:0,a:100,u:15,fx:'atk+'},
 lueur:{n:'Écras’Face',t:'brume',p:40,a:100,u:25},bave:{n:'Charme',t:'maree',p:0,a:100,u:15,fx:'def-'},songe:{n:'Métronome',t:'brume',p:65,a:85,u:10},
 poudre:{n:'Danse Flammes',t:'braise',p:45,a:95,u:18}
};

// Compatibilité avec les 8 noms de départ de la carte
const ALIAS={voltuette:25,tatousse:1,cendrynx:4,loutrail:7,crabaroc:74,aigrelou:16,limelune:35,phalumine:37};

const DEX = typeof POKEDEX_151 !== 'undefined' ? POKEDEX_151 : [];
const dex = id => {
  const num = ALIAS[id] || Number(id) || 25;
  return DEX.find(c => c.id === num) || DEX[0];
};
const stat = (c,i) => 4 + Math.floor(dex(c.id).s[i]*c.l/40);
const label = c => dex(c.id).n + (c.shiny ? ' ★' : ''); // étoile = version chromatique
const maxHp = c => 10 + c.l + Math.floor(dex(c.id).s[0]*c.l/40);
const need = l => 14 * l;
function make(id,l){const c={id,l,xp:0};c.hp=maxHp(c);c.pp=dex(id).m.map(m=>MOVES[m].u);return c}
function heal(c){c.hp=maxHp(c);c.st=null;c.pp=dex(c.id).m.map(m=>MOVES[m].u)}
