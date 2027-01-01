// Carte de dresseur (onglet Badges) et cérémonie du Panthéon
/* Sept couleurs, dans l'ordre de la planche. La carte change à chaque exploit accompli, peu importe l'ordre */
const FEATS=[['4 badges',()=>S.badges.length>=4],['Les 8 badges',()=>S.badges.length>=8],['La Ligue',()=>!!S.f.ligue],['100 espèces attrapées',()=>caughtN()>=100],['Étage 50 du Phare Sans Fin',()=>(S.f.tb||0)>=50],['Les 151 espèces attrapées',()=>caughtN()>=DEX.length]];
const CARDS=['Émeraude','Améthyste','Rubis','Argent','Or','Onyx','Diamant'],caughtN=()=>Object.values(S.seen).filter(v=>v===2).length,featN=()=>FEATS.filter(f=>f[1]()).length;
const playText=()=>{const m=(S.play||0)/60000|0;return`${m/60|0} h ${String(m%60).padStart(2,'0')}`},trainerId=()=>String(10000+Math.abs(S.seed|0)%90000);
function cardPic(){const im=SHEET.carte||wantSheet('carte');if(!im)return null;const n=featN(),Z=4;return layer(256*Z,168*Z,x=>{const T=(t,X,Y,s,w=700,al='left')=>{x.font=`${w} ${s*Z}px ${getComputedStyle(document.body).fontFamily}`;x.textAlign=al;x.fillText(t,X*Z,Y*Z)};
 x.imageSmoothingEnabled=false;x.drawImage(im,14,15+n*184,256,168,0,0,256*Z,168*Z);const dark=n===5,c=im.getContext('2d').getImageData(14+206,15+n*184+92,1,1).data,ink=dark?'#fff':'#14302b';
 // titre en français par-dessus celui de la planche, et curseur effacé
 const pill=`rgb(${c[0]*.42|0},${c[1]*.42|0},${c[2]*.42|0})`;x.fillStyle=pill;x.beginPath();x.roundRect(15*Z,8.5*Z,138*Z,21*Z,5*Z);x.fill();x.fillStyle='#fff';T('CARTE DE DRESSEUR',84,22.8,10.5,700,'center');
 x.drawImage(im,14+44,15+n*184+47,3,14,33*Z,47*Z,9*Z,14*Z);
 const face=HEROES[S.hero]?.face;if(inSheet(face))x.drawImage(cut(face),0,0,64,78,164*Z,20*Z,64*Z,78*Z);
 x.fillStyle=ink;[['Nom',HEROES[S.hero]?.n||'Red'],['N° ID',trainerId()],['Argent',coins(S.money)],['Pokédex',`${caughtN()} sur ${DEX.length}`],['Temps de jeu',playText()]].forEach(([k,v],i)=>{const y=[44,60,76,92,113][i];T(k,21,y,8.5,400);T(v,148,y,9.5,700,'right')});
 GYMS.forEach((g,i)=>{const p=badgePic(i),on=S.badges.includes(i);const X=33+i*26.5,Y=136.5;x.globalAlpha=on?1:.22;if(!on)x.filter='grayscale(1) brightness(.5)';x.drawImage(p,(X-12.5)*Z,(Y-12.5)*Z,25*Z,25*Z);x.globalAlpha=1;x.filter='none'})})}
function cardBox(){const n=featN(),left=FEATS.filter(f=>!f[1]()).map(f=>f[0]);
 // La Ball tourne pendant que la planche arrive et que la carte se dessine, puis la carte prend sa place
 whenSheet('carte',()=>afterPaint(()=>{const w=$('body').querySelector('#cardw .wait'),c=w&&cardPic();if(c)c.toBlob(b=>{if(!w.isConnected)return;const u=URL.createObjectURL(b),i=new Image();i.id='card';i.alt=`Carte de dresseur ${CARDS[n]}. ${HEROES[S.hero]?.n}, n° ${trainerId()}, ${S.badges.length} badges, ${caughtN()} espèces, ${playText()} de jeu.`;i.onload=()=>{URL.revokeObjectURL(u);w.replaceWith(i)};i.src=u},'image/jpeg',.92);else w?.remove()}));
 return`<div id="cardw">${SHEET_ERR.carte?'':ballWait('','wcard')}<p><b>Carte ${CARDS[n]}</b>${left.length?`<br><small>Elle change de couleur à chaque exploit. À accomplir : ${left.join(', ').replace(/^./,a=>a.toLowerCase()).replace(/, (Les|La|Étage)/g,(_,a)=>', '+a.toLowerCase())}.</small>`:'<br><small>Tous les exploits sont accomplis. Il n’existe pas de carte plus rare.</small>'}</p></div>`}

/* ---------- Panthéon ---------- */
// Une salle à six socles : après la victoire, chaque créature de l'équipe y apparaît. SHOW : nombre de socles allumés
ZONES.pantheon={name:'Panthéon',kind:'hall',col:'#3b6fb5',pic:{img:'salles',sx:208,sy:0},entry:[5,11],exits:[4,5,6],links:{s:{z:'plateau',x:12,y:11}},grid:['###########','###########','###########','#.#..#..#.#','#.#..#..#.#','#.........#','#.#.....#.#','#.#.....#.#','#.........#','#.#.....#.#','#.#.....#.#','#.........#','####...####']};
let SHOW=null;const PEDESTAL=[[2,3],[8,3],[2,6],[8,6],[2,9],[8,9]];
function drawHall(x,E,t){if(!SHOW||S.z!=='pantheon')return;S.team.slice(0,SHOW.n).forEach((c,i)=>{const[a,b]=PEDESTAL[i],X=a*T+16,Y=b*T+12,u=Math.min(1,(performance.now()-SHOW.t[i])/450);
 E.push([b*T+T*1.7,()=>{x.fillStyle=`rgba(255,240,170,${.34*u})`;x.beginPath();x.moveTo(X-10,Y);x.lineTo(X-30,Y-90);x.lineTo(X+30,Y-90);x.lineTo(X+10,Y);x.fill();const im=creature(c.id,false,c.shiny),z=72*(.3+.7*u);x.imageSmoothingEnabled=false;x.globalAlpha=u;x.drawImage(im,X-z/2,Y-z+4+Math.sin(t/380+i)*2,z,z);x.globalAlpha=1}])})}
async function ceremony(lines){if(window.FAST){await dialog(lines);return}
 mode='talk';talk=null;held=null;const msg=async(t,ms)=>{$('msg').textContent=t;$('msg').hidden=false;$('msg').classList.remove('more');await sleep(ms)};
 for(let i=0;i<6;i++){const y=S.y;S.fx=S.x;S.fy=y;mv={x:S.x,y,t:0};S.y--;const t0=performance.now();while(mv&&mv.t<1){mv.t=Math.min(1,(performance.now()-t0)/260);await new Promise(requestAnimationFrame)}mv=null}
 SHOW={n:0,t:[]};await msg('Le Panthéon garde le souvenir des équipes qui ont vaincu la Ligue.',1900);
 for(const c of S.team.slice(0,6)){SHOW.t.push(performance.now());SHOW.n++;if(!cry(c.id))beep(620,.15);await msg(`${dex(c.id).n}, niveau ${c.l}${c.shiny?' ★':''}`,1250)}
 son('badge',880,.4);$('msg').hidden=true;await dialog([`${HEROES[S.hero]?.n||'Red'} et son équipe entrent au Panthéon !`,...lines]);SHOW=null}
