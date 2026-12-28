// Données du jeu : types, attaques, créatures. Tout s'équilibre ici.
const TYPES={seve:['Sève','#4f9a4a'],braise:['Braise','#d2553a'],maree:['Marée','#2f86b8'],foudre:['Foudre','#b98a12'],roche:['Roche','#8a7360'],vent:['Vent','#5d93a0'],brume:['Brume','#8468ac']};
// attaquant -> défenseur : multiplicateur (1 si absent)
const EFF={seve:{maree:1.5,roche:1.5,braise:.6,vent:.6},braise:{seve:1.5,vent:1.5,maree:.6,roche:.6},maree:{braise:1.5,roche:1.5,seve:.6,foudre:.6},foudre:{maree:1.5,vent:1.5,roche:.6,seve:.6},roche:{braise:1.5,foudre:1.5,seve:.6,maree:.6},vent:{seve:1.5,brume:1.5,foudre:.6,roche:.6},brume:{brume:1.5,roche:.6}};
// p puissance, a précision, n utilisations, fx effet
const MOVES={
 bec:{n:'Coup de bec',t:'vent',p:36,a:100,u:25},arc:{n:'Arc bref',t:'foudre',p:44,a:95,u:18},herisse:{n:'Plumes dressées',t:'foudre',p:0,a:100,u:12,fx:'atk+'},eclat:{n:'Orage de poche',t:'foudre',p:66,a:78,u:6},
 roulade:{n:'Boule roulante',t:'roche',p:38,a:95,u:22},vrille:{n:'Fouet de vrille',t:'seve',p:44,a:95,u:18},ecorce:{n:'Écorce',t:'seve',p:0,a:100,u:12,fx:'def+'},rosee:{n:'Rosée',t:'seve',p:0,a:100,u:5,fx:'heal'},
 griffe:{n:'Griffe tiède',t:'braise',p:38,a:100,u:25},tison:{n:'Saut de tison',t:'braise',p:46,a:93,u:16},cendre:{n:'Voile de cendre',t:'brume',p:0,a:100,u:12,fx:'def-'},brasier:{n:'Brasier',t:'braise',p:68,a:76,u:6},
 clapot:{n:'Clapotis',t:'maree',p:40,a:100,u:22},corail:{n:'Pointe de corail',t:'roche',p:42,a:93,u:16},plonge:{n:'Grand plongeon',t:'maree',p:62,a:82,u:7},lustre:{n:'Pelage lustré',t:'maree',p:0,a:100,u:12,fx:'def+'},
 pince:{n:'Pince-galet',t:'roche',p:42,a:97,u:20},eboulis:{n:'Éboulis',t:'roche',p:62,a:80,u:7},carapace:{n:'Repli',t:'roche',p:0,a:100,u:12,fx:'def+'},
 souffle:{n:'Souffle',t:'vent',p:40,a:100,u:22},graines:{n:'Pluie d’aigrettes',t:'seve',p:40,a:95,u:16},essor:{n:'Essor',t:'vent',p:0,a:100,u:12,fx:'atk+'},
 lueur:{n:'Lueur trouble',t:'brume',p:42,a:97,u:18},bave:{n:'Traînée',t:'maree',p:0,a:100,u:12,fx:'def-'},songe:{n:'Songe lourd',t:'brume',p:60,a:82,u:7},
 poudre:{n:'Poudre chaude',t:'braise',p:42,a:95,u:18}
};
// s : vie, attaque, défense, vitesse
const DEX=[
 {id:'voltuette',n:'Voltuette',t:'foudre',s:[46,52,42,62],m:['bec','arc','herisse','eclat'],d:'Ses plumes se dressent une seconde avant l’éclair.'},
 {id:'tatousse',n:'Tatousse',t:'seve',s:[58,44,62,30],m:['roulade','vrille','ecorce','rosee'],d:'Un bourgeon pousse entre les plaques de sa carapace.'},
 {id:'cendrynx',n:'Cendrynx',t:'braise',s:[44,60,40,60],m:['griffe','tison','cendre','brasier'],d:'Le bout de ses oreilles rougeoie quand il doute.'},
 {id:'loutrail',n:'Loutrail',t:'maree',s:[52,50,50,50],m:['clapot','corail','lustre','plonge'],d:'Sa collerette de corail abrite de minuscules crevettes.'},
 {id:'crabaroc',n:'Crabaroc',t:'roche',s:[50,52,66,24],m:['pince','clapot','carapace','eboulis'],d:'À marée basse, on le prend pour un galet. Une fois.'},
 {id:'aigrelou',n:'Aigrelou',t:'vent',s:[42,46,38,64],m:['souffle','graines','essor','bec'],d:'Un souffle suffit à le déplacer d’un village.'},
 {id:'limelune',n:'Limelune',t:'brume',s:[62,46,46,22],m:['lueur','clapot','bave','songe'],d:'Sa coquille éclaire les sentiers les nuits sans lune.'},
 {id:'phalumine',n:'Phalumine',t:'braise',s:[42,56,36,58],m:['poudre','souffle','cendre','lueur'],d:'Elle tourne autour des lanternes, et parfois les allume.'}
];
const dex=id=>DEX.find(c=>c.id===id);
const stat=(c,i)=>4+Math.floor(dex(c.id).s[i]*c.l/40);
const maxHp=c=>10+c.l+Math.floor(dex(c.id).s[0]*c.l/40);
const need=l=>14*l;
function make(id,l){const c={id,l,xp:0};c.hp=maxHp(c);c.pp=dex(id).m.map(m=>MOVES[m].u);return c}
function heal(c){c.hp=maxHp(c);c.pp=dex(c.id).m.map(m=>MOVES[m].u)}
