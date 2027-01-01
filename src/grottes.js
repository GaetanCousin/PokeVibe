// Grottes sombres (CS Flash) et rochers à pousser dans les trous (CS Force)
/* Un rocher ne quitte pas sa salle (area) : il ne peut donc ni boucher un passage, ni manquer au trou voisin.
   Un trou comblé le reste (S.f). Un rocher coincé revient à sa place quand on sort : S.rk garde les positions de la grotte en cours */
const DARK=['tunnel','tunnel2','taupe','grottes'];DARK.forEach(z=>ZONES[z].dark=1);
const rockArt=layer(32,32,x=>{const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
 R('rgba(30,40,50,.28)',4,27,25,4);R('#2b2838',8,2,16,28);R('#2b2838',4,5,24,22);R('#2b2838',2,9,28,16);
 R('#8d8172',8,4,16,24);R('#8d8172',5,7,22,18);R('#8d8172',4,10,24,13);R('#b5a996',8,5,13,9);R('#b5a996',6,8,12,9);R('#d8cdb8',10,6,7,3);R('#d8cdb8',8,8,4,4);
 R('#6b6155',19,17,8,7);R('#6b6155',12,23,12,4);R('#4d453d',18,9,2,6);R('#4d453d',20,14,2,4);R('#4d453d',9,18,4,2);R('#4d453d',12,20,2,3)});
const holeArt=layer(32,32,x=>{const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};R('#5b5146',5,3,22,26);R('#5b5146',2,6,28,20);R('#2b2438',6,5,20,23);R('#2b2438',4,8,24,17);R('#120e1a',7,9,18,18);R('#120e1a',5,12,22,12)});
const rockAt=(id,x,y,area)=>({k:'rock',id,x,y,x0:x,y0:y,area}),holeAt=(id,x,y)=>({k:'hole',id,x,y});
// Deux cachettes possibles, creusées dans toutes les grottes au même endroit : au-dessus de la salle nord-est, et sous la salle sud-ouest
const nookUp=(z,n,two,...it)=>{const a=[14,6,20,13];(ZONES[z].dig??=[]).push([15,2,5,3],[17,5,1,3],[14,8,7,6]);ZONES[z].thing.push(holeAt(`t${n}a`,17,7),rockAt(`p${n}a`,16,11,a),...two?[holeAt(`t${n}b`,17,6),rockAt(`p${n}b`,18,10,a)]:[],chest('w'+n,17,3,...it))};
const nookDown=(z,n,...it)=>{(ZONES[z].dig??=[]).push([4,23,5,2],[6,22,1,1],[4,17,5,5]);ZONES[z].thing.push(holeAt(`t${n}a`,6,22),rockAt(`p${n}a`,5,19,[3,16,9,22]),chest('w'+n,5,24,...it))};
for(const z of['tunnel','taupe','grottes','secrete'])ZONES[z].thing??=[];
nookUp('tunnel','g1',0,'focus',1);nookDown('tunnel','g2','vitpv',3);
nookUp('taupe','g3',0,'griffe2',1);nookDown('taupe','g4','vitatk',3);
nookUp('grottes','g5',1,'fanal',1);nookDown('grottes','g6','vitspd',3);
nookUp('secrete','g7',1,'fanal',1);nookDown('secrete','g8','rappel',5);
const setRocks=id=>{if(S.rk?.z!==id)S.rk=null;for(const o of ZONES[id].thing||[])if(o.k==='rock'){[o.x,o.y]=S.rk?.p?.[o.id]||[o.x0,o.y0];o.from=null}};
// Pousse le rocher o dans la direction d. Renvoie vrai si la case est libérée
function pushRock(o,d){if(!S.f.force)return false;const[a,b]=DIR[d],x=o.x+a,y=o.y+b,[x1,y1,x2,y2]=o.area,h=thingAt(x,y);if(x<x1||x>x2||y<y1||y>y2||h?.k!=='hole'&&blocked(x,y))return false;
 o.from={x:o.x,y:o.y,t:performance.now()};o.x=x;o.y=y;
 if(h){S.f[h.id]=S.f[o.id]=1;if(h.sw)void dialog(['La dalle s’enfonce sous le rocher. Au nord, une grille s’ouvre !']);else if(ZONE.flow&&h.id.startsWith('tse'))void dialog([ZONE.flow.calm()?'Le rocher tombe dans l’eau, plus bas. Le courant se calme enfin !':'Le rocher tombe dans l’eau, plus bas. Le courant faiblit, mais il en faudrait un autre.']);son('coupe',110,.25,'square');shown={t:performance.now(),x,y}}else if(outdoor(S.z))beep(95,.12,'square');else{((S.rk??={z:S.z,p:{}}).p)[o.id]=[x,y];beep(95,.12,'square')}
 save();return true}
let shown=null;
function drawRock(cx,o){let x=o.x*T,y=o.y*T;if(o.from){const q=Math.min(1,(performance.now()-o.from.t)/190);x=((o.from.x+(o.x-o.from.x)*q)*T)|0;y=((o.from.y+(o.y-o.from.y)*q)*T)|0;if(q>=1)o.from=null}cx.drawImage(rockArt,x,y-3)}
// Nuage de poussière quand un trou est comblé
function drawDust(cx){if(!shown)return;const u=(performance.now()-shown.t)/500;if(u>1)return void(shown=null);cx.fillStyle=`rgba(216,205,184,${.8*(1-u)})`;for(let i=0;i<8;i++){const a=i*.785,r=6+u*18;cx.fillRect(shown.x*T+14+Math.cos(a)*r|0,shown.y*T+14+Math.sin(a)*r*.7|0,5,5)}}
const rockText=o=>o.sw?['Une dalle de pierre. Elle bouge un peu sous ton pied, puis remonte. Il faudrait un poids bien plus lourd.']:o.k==='hole'?['Un trou profond barre le passage. Un gros rocher suffirait à le combler.']:S.f.force?['Avance vers le rocher pour le pousser. S’il se coince, sors de la grotte : il reviendra à sa place.']:['Un énorme rocher. Avec la CS Force, il bougerait.'];
// Obscurité autour du héros (a, b en pixels du jeu)
function drawDark(x,W,H,a,b,t){const lit=S.f.flash,r=(lit?250:92)+Math.sin(t/420)*3,g=x.createRadialGradient(a,b,r*(lit?.35:.3),a,b,r),m=lit?.62:.95;g.addColorStop(0,'rgba(10,8,22,0)');g.addColorStop(.6,`rgba(10,8,22,${m*.55})`);g.addColorStop(1,`rgba(10,8,22,${m})`);x.fillStyle=g;x.fillRect(0,0,W,H)}
// Première fois dans le noir, puis première fois avec Flash
function darkTalk(){if(!ZONE.dark)return null;if(S.f.flash){if(S.f.lueur)return null;S.f.lueur=1;save();return dialog(['Flash illumine la grotte !'])}if(S.f.noir)return null;S.f.noir=1;save();return dialog(['Il fait très sombre, on ne voit pas loin. La CS Flash éclairerait la grotte.','Un assistant du Prof. Chen en a une, sur la Route 2.'])}
