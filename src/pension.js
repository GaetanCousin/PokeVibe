// Pension de la Route 5 et œufs
/* S.pen : jusqu'à 2 créatures confiées, [{c, from : niveau au dépôt}]. S.nid : 1 quand un œuf attend. S.eggs : œufs portés, 3 au plus, hors de l'équipe
   Un œuf : {id, ivs, nature, mv, shiny, left : pas restants, tot} */
/* Groupes d'œufs, un mot par espèce dans l'ordre des numéros. M monstre, W V X aquatiques, B insecte, F vol, G terrestre, Y fée, P plante, H humanoïde, K minéral, A amorphe, D dragon, T universel, - aucun */
const EGGS=('MP MP MP MD MD MD MW MW MW B B B B B B F F F G G F F GD GD GY GY G G MG - - MG MG MG Y Y G G Y Y F F P P P BP BP B B G G G G WG WG G G G G W W W H H H H H H P P P X X K K K G G MW MW K K FG F F WG WG A A X X A A A K H H X X K K P P M M H H M A A MG MG Y P M WD WD V V X X H B H H H B G VD VD MW T G G G G K WX WX WX WX F M - - - WD WD WD - -').split(' ');
const EGG_MAX=3,groupsOf=id=>EGGS[id-1],baby=id=>{let b=id;for(let e;e=EVO_FROM[b];)b=e.from;return b};
// Chances (en %) qu'un œuf apparaisse, à chaque contrôle. 0 : pas compatibles
function bond(a,b){if(!a||!b)return 0;const x=groupsOf(a.id),y=groupsOf(b.id);if(x==='-'||y==='-'||x==='T'&&y==='T')return 0;if(x==='T'||y==='T')return 50;const p=sexOf(a),q=sexOf(b);if(!p||!q||p===q||![...x].some(g=>y.includes(g)))return 0;return a.id===b.id?70:50}
const MOOD=[[70,'Ils s’entendent à merveille !'],[50,'Ils s’entendent plutôt bien.'],[0,'Ils préfèrent jouer chacun de leur côté.']],moodOf=v=>MOOD.find(m=>v>=m[0])[1];
// L'œuf prend l'espèce de la mère (ou du partenaire de Métamorph), 3 IV des parents et les attaques que les deux connaissent
function newEgg(){if(!DICE)return withDice(dice('oeuf'),newEgg);const[a,b]=S.pen.map(p=>p.c),ditto=c=>c.id===132,mum=ditto(a)?b:ditto(b)?a:sexOf(a)==='f'?a:b,dad=mum===a?b:a;let id=baby(mum.id);if(id===29||id===32)id=luck()<.5?29:32;
 const ivs=rollIvs(),k=ivs.map((_,i)=>[luck(),i]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(q=>q[1]);for(const i of k)ivs[i]=(luck()<.5?a:b).ivs[i];
 const mv=[...movesAt(id,5)],learn=new Set(dex(id).learn.map(e=>e[1])),cts=[...CT_KEYS,...CS_KEYS].filter(c=>canLearn(id,c)).map(c=>ITEM[c].ct);
 for(const m of new Set([...mum.mv.filter(m=>dad.mv.includes(m)&&learn.has(m)),...dad.mv.filter(m=>cts.includes(m))]))if(!mv.includes(m))mv.push(m);
 const tot=Math.min(1400,Math.max(400,Math.round(dex(id).s.reduce((x,y)=>x+y,0)*2.5)));return{id,ivs,nature:rollNature(),mv:mv.slice(-4),shiny:luck()<SHINY_RATE*(S.f.charme?3:1),left:tot,tot}}
// À chaque pas : 1 point d'expérience par pensionnaire, et parfois un œuf
function penStep(){for(const{c}of S.pen){if(c.l>=100)continue;c.xp++;while(c.l<100&&c.xp>=need(c.l)){c.xp-=need(c.l);c.l++}}
 if(S.pen.length>1&&!S.nid&&(S.nidn=(S.nidn||0)+1)>=150){S.nidn=0;if(dice('nid')()*100<bond(S.pen[0].c,S.pen[1].c))S.nid=1}}
// Ne renvoie une promesse que si un œuf éclot : le reste du pas ne doit pas attendre
function eggStep(){penStep();for(const e of S.eggs)e.left--;return S.eggs.some(e=>e.left<=0)?hatchReady():null}
async function hatchReady(){for(let e;e=S.eggs.find(e=>e.left<=0);){if(S.team.length>5&&S.box.length>=BOX_MAX){e.left=50;break}await hatch(e)}}

/* ---------- Le couple de la pension ---------- */
const penPrice=p=>100+100*(p.c.l-p.from),fit=()=>S.team.filter(c=>c.hp>0&&!c.dead).length;
QACT.pension=async n=>{const say=t=>`${n.n} : ${t}`,pay=c=>coins(c);
 if(S.nid){if(S.eggs.length>=EGG_MAX)return dialog([say('Tes Pokémon ont pondu un œuf ! Mais tu en portes déjà trois. Fais-en éclore un, je te le garde.')]);
  if(await ask(say('Tu ne vas pas me croire : tes Pokémon ont pondu un œuf ! Tu le veux ?'),[['Oui !',1],['Non',0]])){S.eggs.push(newEgg());S.nid=0;S.nidn=0;save();refreshNpc();son('cle',780,.3);await dialog(['Tu reçois un œuf !',say('Garde-le avec toi et marche. Il finira par éclore.')])}else{if(await ask(say('Vraiment ? Alors je le confie à quelqu’un d’autre.'),[['Attends, je le prends plus tard',1],['Oui, donne-le',0]])===0){S.nid=0;S.nidn=0;save();refreshNpc()}return}}
 const l=S.pen,v=await ask(say(l.length>1?moodOf(bond(l[0].c,l[1].c)):l.length?`${dex(l[0].c.id).n} se plaît ici. Il se sent un peu seul, peut-être.`:'Bienvenue à la Pension ! On élève tes Pokémon pendant que tu voyages. Tu veux nous en confier un ?'),
  [...l.map((p,i)=>[`Reprendre ${dex(p.c.id).n}, niv. ${p.c.l} · ${pay(penPrice(p))}`,'r'+i]),...(l.length<2?[['Confier un Pokémon','d']]:[]),['Au revoir',0]]);if(!v)return;
 if(v==='d'){if(S.team.length<2)return dialog([say('Il ne te resterait plus personne !')]);
  const k=await ask(say('Lequel veux-tu nous confier ?'),[...S.team.map((c,i)=>[`${dex(c.id).n}, niv. ${c.l}${{m:' ♂',f:' ♀'}[sexOf(c)]||''}`,i+1]),['Aucun',0]]);if(!k)return;const c=S.team[k-1];
  if(c.dead||c.hp<=0)return dialog([say('Il est K.O., le pauvre. Fais-le soigner d’abord.')]);if(fit()<2)return dialog([say('C’est ton dernier Pokémon en état de combattre. Garde-le !')]);
  S.team.splice(k-1,1);heal(c);l.push({c,from:c.l});S.nidn=0;save();refreshNpc();cry(c.id);return dialog([say(`On va bien s’occuper de ${dex(c.id).n}.`),...(l.length>1?[say(moodOf(bond(l[0].c,l[1].c)))]:[])])}
 const p=l[+v[1]],cost=penPrice(p);if(S.money<cost)return dialog([say(`Il me faut ${pay(cost)}. Reviens quand tu les auras, il est bien ici.`)]);if(S.team.length>5)return dialog([say('Ton équipe est complète. Fais de la place, puis reviens.')]);
 S.money-=cost;l.splice(+v[1],1);S.nidn=0;S.team.push(p.c);heal(p.c);save();refreshNpc();cry(p.c.id);await dialog([say(p.c.l>p.from?`${dex(p.c.id).n} a gagné ${p.c.l-p.from} niveau${p.c.l-p.from>1?'x':''} !`:`${dex(p.c.id).n} est content de te revoir.`)]);if(p.c.l>p.from)await study(p.c,p.from);save()};
// Maison, monsieur devant la porte, et les pensionnaires dans le jardin
ROOM.pension=()=>({title:'Pension',...PLANS.maison,npc:[{k:'mamie',s:'mamie',x:3,y:5,d:0,n:'Dame de la Pension',act:'pension'}],thing:[...hid([0,1],2,'Des biberons sèchent près de l’évier.'),...hid([2,3],2,'Des couvertures, de toutes les tailles.'),...hid([5],2,'La télévision est réglée sur les dessins animés.'),...hid([11,12],2,'« Comprendre son Pokémon », en douze volumes.'),...hid([6,7],4,'Un panier garni de paille, bien au chaud.'),...hid([6,7],5,'Un panier garni de paille, bien au chaud.')]});
{const z=ZONES.r5,b={...homeB('verte',14,2,0),room:'pension'};(z.build??=[]).push(b);const id=b.to='r5_pension',r=ROOM.pension();ZONES[id]={...r,name:'Pension · Route 5',kind:'room',links:{s:{z:'r5',x:b.door[0],y:b.door[1]+1}}};z.hg[0]=[12,6,8,3];z.after=()=>{rect(13,5,8,1,'p');rect(19,2,2,3,'g');rect(13,2,1,3,'g')};
 (z.npc??=[]).push({k:'mamie',s:'ancien',x:13,y:4,d:0,n:'Monsieur de la Pension',act:'pension'},...[[19,4],[20,2]].map(([x,y],i)=>({k:'bete',sp:1,x,y,d:0,n:'',pen:i,pet:'a l’air de bien s’amuser ici.',si:()=>!!S.pen?.[i]})));z.thing.push(sign(17,6,'PENSION. Confiez-nous vos Pokémon, ils grandiront pendant votre voyage.'))}
const penNpc=l=>{for(const n of l)if(n.pen!==undefined&&S.pen?.[n.pen])n.sp=S.pen[n.pen].c.id};

/* ---------- Œufs ---------- */
const EGGROWS=['.....####.....','....#wwww#....','...#wwwwww#...','..#wwwwggww#..','..#wwwggggw#..','.#wwwwggggww#.','.#wggwwggwww#.','#wggggwwwwwww#','#wggggwwwwggw#','#wwggwwwwggggs','#wwwwwwwwggggs','#wwwwggwwwggs#','.#wwggggwwws#.','.#swwggwwwss#.','..#sswwwsss#..','...##ssss##...','.....####.....'];
const eggArt=layer(14,17,x=>EGGROWS.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='.')return;x.fillStyle={'#':'#4a4038',w:'#fff6df',g:'#7fc08a',s:'#e2cfa6'}[c];x.fillRect(i,j,1,1)}))),eggURL=()=>eggArt.url??=layer(28,34,x=>{x.imageSmoothingEnabled=false;x.drawImage(eggArt,0,0,28,34)}).toDataURL();
const eggText=e=>{const r=e.left/e.tot;return r<.08?'Des bruits à l’intérieur ! Il va bientôt éclore.':r<.3?'Il bouge de temps en temps. Ce ne sera plus long.':r<.65?'Il remue un peu. Il a encore besoin de temps.':'Rien ne bouge. Il faudra marcher longtemps.'};
const eggBox=()=>S.eggs.length?`<h3>Œufs</h3><ul>${S.eggs.map(e=>`<li class="obj"><img class="it" alt="" src="${eggURL()}"><span><b>Œuf</b><small>${eggText(e)}</small></span></li>`).join('')}</ul>`:'';
async function hatch(e){S.eggs.splice(S.eggs.indexOf(e),1);const c=make(e.id,5);Object.assign(c,{ivs:e.ivs,nature:e.nature,mv:e.mv,shiny:e.shiny});fullPP(c);c.hp=maxHp(c);const team=S.team.length<6;(team?S.team:S.box).push(c);S.seen[c.id]=2;if(c.shiny)S.shiny[c.id]=2;save();
 if(!window.FAST)await hatchScene(c);await dialog([`${dex(c.id).n} est sorti de l’œuf !${c.shiny?' Et ses couleurs sont uniques !':''}`,team?'Il rejoint ton équipe.':'Équipe complète : il t’attend dans le PC.'])}
// L'œuf tremble de plus en plus fort, se fend, puis laisse place au petit
function hatchScene(c){return new Promise(done=>{const x=$('profc').getContext('2d'),t0=performance.now(),LEN=(still()?600:3600)/boost();let over=false;mode='talk';talk=null;held=null;$('proft').textContent='Oh ? Ton œuf…';beep(440,.2);
 const draw=()=>{const t=performance.now()-t0,u=t/LEN;x.imageSmoothingEnabled=false;x.fillStyle=u<1?'#33456b':'#a9dcc4';x.fillRect(0,0,240,160);for(let i=0;i<12;i++){const a=i*.52+t/2600,r=u<1?60+Math.sin(t/300+i)*6:70;x.fillStyle=i%2?'#ffdc6a':'#fff6d8';x.fillRect(120+Math.cos(a)*r*1.3|0,82+Math.sin(a)*r*.8|0,3,3)}
  if(u<1){const s=u<.2?0:Math.sin(t/(u<.6?90:45))*(u<.6?3:6);x.save();x.translate(120+s,140);x.rotate(s*.02);x.drawImage(eggArt,-35,-85,70,85);if(u>.55){x.strokeStyle='#4a4038';x.lineWidth=3;x.beginPath();x.moveTo(-26,-46);const n=Math.min(6,(u-.55)*16|0);for(let i=1;i<=n;i++)x.lineTo(-26+i*9,-46+(i%2?9:0));x.stroke()}x.restore();if(u>.9){x.fillStyle=`rgba(255,255,255,${(u-.9)*10})`;x.fillRect(0,0,240,160)}}
  else{const im=creature(c.id,false,c.shiny),z=im.width===96?96:128;x.drawImage(im,120-z/2,144-z,z,z);if(!over){over=true;cry(c.id);setTimeout(()=>son('capture',880,.35),500);$('proft').textContent=`${dex(c.id).n} est né !`}}};
 const w=setInterval(draw,50);draw();$('prof').hidden=false;$('prof').onclick=()=>{if(!over)return;clearInterval(w);$('prof').hidden=true;mode='world';done()}})}
// Au chargement : écarte ce qui serait abîmé dans un code de sauvegarde
function fixPen(s){const ok=c=>dex(c?.id)?.id===c?.id&&Array.isArray(c.mv);s.pen=(Array.isArray(s.pen)?s.pen:[]).filter(p=>ok(p?.c)).slice(0,2).map(p=>({c:p.c,from:Math.min(p.c.l,+p.from||p.c.l)}));s.eggs=(Array.isArray(s.eggs)?s.eggs:[]).filter(e=>ok(e)&&Array.isArray(e.ivs)&&e.mv.every(m=>MOVES[m])).slice(0,EGG_MAX);for(const e of s.eggs){e.left=+e.left||1;e.tot=+e.tot||500}s.nid=s.nid&&s.pen.length>1?1:0}
