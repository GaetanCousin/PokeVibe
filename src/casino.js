// Machines à sous du Casino. Les jetons s'achètent en coins et s'échangent contre des Pokémon, jamais contre des écus
/* S.coins : jetons. Chaque lancer est un vrai tirage : la position de chaque rouleau est choisie au hasard au départ, le bouton ne fait que l'arrêter */
const REELS=['7SDRMPCSD7MPRSDMCPSMD','7CDMSPRCDMSPCDR7SMPDS','7PSMDRPSMD7RPDSMPSDMR'],PAYS={7:300,R:100,P:15,D:15,M:8,S:8};
// Lignes : rangée visée sur chaque rouleau. 1 jeton : le milieu. 2 : les trois rangées. 3 : les diagonales en plus
const LINES=[[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]],lineCount=b=>[1,3,5][b-1];
const COINS_MAX=9999,LOTS=[[63,9,150],[35,10,400],[147,18,1500],[123,25,2500],[137,26,4000],...BONUS.lots].sort((a,b)=>a[2]-b[2]);
const symAt=(r,i)=>REELS[r][((i%21)+21)%21];
// Gain d'un arrêt : at[r] = position du rouleau r (symbole du haut)
function slotWin(at,bet){let sum=0;const on=[];LINES.slice(0,lineCount(bet)).forEach((l,i)=>{const s=l.map((k,r)=>symAt(r,at[r]+k)),w=s[0]==='C'?s[1]==='C'?6:2:s[0]===s[1]&&s[1]===s[2]?PAYS[s[0]]:0;if(w){sum+=w;on.push(i)}});return{sum,on}}
let SL=null;const slotArt=new Image();
const SYMBOX={7:[732,203],R:[765,203],P:[732,236],D:[765,236],C:[732,269],M:[765,269],S:[732,302]},symPic={};
function symbol(k){if(symPic[k])return symPic[k];if(!slotArt.naturalWidth)return null;return symPic[k]=layer(32,32,x=>{x.drawImage(slotArt,...SYMBOX[k],32,32,0,0,32,32);const d=x.getImageData(0,0,32,32),p=d.data;for(let i=0;i<p.length;i+=4)if((p[i]>250&&p[i+1]>115&&p[i+1]<135&&p[i+2]<50)||(i%128===0||i<128||i%128===124||i>=3968)&&p[i]+p[i+1]+p[i+2]>740)p[i+3]=0;x.putImageData(d,0,0)})}
const SEG=['1110111','0010010','1011101','1011011','0111010','1101011','1101111','1010010','1111111','1111011'];
function digits(x,n,X,Y){x.fillStyle='#000';x.fillRect(X-1,Y-1,28,10);String(Math.min(9999,n)).padStart(4,'0').split('').forEach((c,i)=>{const a=X+i*7,on=SEG[c],R=(k,b,d,w,h)=>{x.fillStyle=on[k]==='1'?'#ffef42':'#3a3510';x.fillRect(a+b,Y+d,w,h)};R(0,1,0,3,1);R(1,0,1,1,3);R(2,4,1,1,3);R(3,1,4,3,1);R(4,0,5,1,3);R(5,4,5,1,3);R(6,1,8,3,1)})}
function drawSlot(t){if(!SL)return;requestAnimationFrame(drawSlot);const c=$('slotc').getContext('2d'),q=SL;q.last??=t;const dt=Math.min(50,t-q.last);q.last=t;c.imageSmoothingEnabled=false;
 if(slotArt.naturalWidth)c.drawImage(slotArt,490,1094,240,144,0,0,240,144);else{c.fillStyle='#efae0a';c.fillRect(0,0,240,144)}
 for(let r=0;r<3;r++){const X=64+r*40,w=q.wheel[r];if(w.on){w.pos-=dt*.026;if(w.stop!==null&&w.pos<=w.stop){w.pos=w.stop;w.on=false;son('touche',300+r*90,.1);landed()}}
  c.save();c.beginPath();c.rect(X,40,32,72);c.clip();const g=c.createLinearGradient(0,40,0,112);g.addColorStop(0,'#74747c');g.addColorStop(.22,'#f7f7ff');g.addColorStop(.78,'#f7f7ff');g.addColorStop(1,'#74747c');c.fillStyle=g;c.fillRect(X,40,32,72);
  const base=Math.floor(w.pos),off=w.pos-base;for(let k=-1;k<4;k++){const s=symAt(r,base+k),im=symbol(s),y=Math.round(52+(k-off)*24);if(im)c.drawImage(im,X,y-16);else{c.fillStyle='#23312E';c.font='700 18px system-ui';c.textAlign='center';c.fillText(s,X+16,y+6)}}
  c.restore();if(!w.on&&q.spin){c.fillStyle='rgba(60,20,0,.45)';c.beginPath();c.arc(X+16,128,7,0,7);c.fill()}}
 // lignes jouées, puis lignes gagnantes qui clignotent
 const COL=['#3f6cff','#ff9a2e','#ff9a2e','#2fbf5b','#2fbf5b'],show=q.won?q.won.on.filter(()=>t%360<230):q.spin?[]:LINES.map((_,i)=>i).slice(0,lineCount(q.bet));
 c.lineWidth=q.won?3:1.5;c.globalAlpha=q.won?1:.55;for(const i of show){c.strokeStyle=COL[i];c.beginPath();LINES[i].forEach((k,r)=>c[r?'lineTo':'moveTo'](80+r*40,52+k*24));c.moveTo(60,52+LINES[i][0]*24);c.lineTo(80,52+LINES[i][0]*24);c.moveTo(160,52+LINES[i][2]*24);c.lineTo(180,52+LINES[i][2]*24);c.stroke()}c.globalAlpha=1;
 if(slotArt.naturalWidth){const f=t/300&1,face=q.won?414:q.lost?440:0;if(face)for(const X of[9,209])c.drawImage(slotArt,491+f*25,face,24,24,X,114,24,24);if(q.won?.sum){const l=t/110%3|0;for(const X of[8,184])c.drawImage(slotArt,491+l*49,472,48,12,X,0,48,12)}}
 digits(c,S.coins|0,83,10);digits(c,q.pay|0,131,10)}
function openSlot(){if(!(S.coins>0))return dialog(['Une machine à sous. Il te faut des jetons : le caissier en vend, au fond à gauche.']);
 slotArt.src||='assets/planches/machine-a-sous.png';mode='menu';held=null;SL={bet:Math.min(3,S.coins),spin:false,pay:0,won:null,lost:false,wheel:[0,1,2].map(r=>({pos:Math.random()*21|0,on:false,stop:null}))};$('bandit').hidden=false;slotUI('Choisis ta mise, puis lance.');requestAnimationFrame(drawSlot)}
function slotUI(m){const q=SL;if(m)$('slotn').textContent=m;$('slotb').querySelectorAll('[data-bet]').forEach(b=>{const n=+b.dataset.bet;b.setAttribute('aria-pressed',q.bet===n);b.disabled=q.spin||S.coins<n});$('slotgo').disabled=!q.spin&&S.coins<q.bet;$('slotgo').textContent=q.spin?'Stop':`Lancer (${q.bet})`;$('slotq').disabled=q.spin;$('slotb').querySelectorAll('[data-r]').forEach(b=>b.disabled=!q.spin||!q.wheel[b.dataset.r].on||q.wheel[b.dataset.r].stop!==null)}
function spin(){const q=SL;if(q.spin||S.coins<q.bet)return;S.coins-=q.bet;const r=dice('casino');save();Object.assign(q,{spin:true,pay:0,won:null,lost:false});for(const w of q.wheel){w.pos=Math.floor(w.pos)+21;w.on=true;w.stop=null;w.at=r()*21|0}son('ok',520,.08);slotUI('Arrête les rouleaux un par un.')}
// L'arrêt tombe sur la position tirée au départ, trois symboles plus loin
function halt(r){const w=SL.wheel[r];if(!SL.spin||!w.on||w.stop!==null)return;w.pos=w.at+3+(w.pos-Math.floor(w.pos));w.stop=w.at;slotUI()}
function landed(){const q=SL;slotUI();if(q.wheel.some(w=>w.on))return;const w=slotWin(q.wheel.map(w=>w.pos),q.bet);q.spin=false;q.pay=w.sum;
 if(w.sum){q.won=w;S.coins=Math.min(COINS_MAX,S.coins+w.sum);w.sum>=100?son('badge',880,.3):son('achat',760,.15)}else{q.lost=true}
 if(q.bet>S.coins)q.bet=Math.max(1,Math.min(3,S.coins));save();slotUI(w.sum>=300?`JACKPOT ! ${w.sum} jetons !`:w.sum?`Gagné : ${w.sum} jetons !`:S.coins?'Perdu. On retente ?':'Tu n’as plus de jetons.')}
function closeSlot(){if(!SL||SL.spin)return;SL=null;$('bandit').hidden=true;mode='world';save()}
const slotTap=()=>{if(!SL)return;if(!SL.spin)return spin();const r=SL.wheel.findIndex(w=>w.on&&w.stop===null);if(r>=0)halt(r)};
$('slotgo').onclick=slotTap;$('slotq').onclick=closeSlot;
$('slotb').onclick=e=>{const b=e.target.closest('button');if(!b||!SL)return;if(b.dataset.bet){SL.bet=+b.dataset.bet;SL.won=null;SL.lost=false;son('onglet',440,.04);slotUI()}else if(b.dataset.r)halt(+b.dataset.r)};
// Toucher un rouleau l'arrête aussi
$('slotc').onclick=e=>{if(!SL?.spin)return;const b=e.currentTarget.getBoundingClientRect(),r=Math.floor(((e.clientX-b.left)/b.width*240-60)/40);if(r>=0&&r<3)halt(r)};
addEventListener('keydown',e=>{if(!SL)return;if(e.code==='Escape'||e.code==='Backspace'){e.preventDefault();e.stopImmediatePropagation();closeSlot()}else if(e.code==='Space'||e.code==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)slotTap()}},true);

/* ---------- Guichets ---------- */
ACT.jetons=async n=>{if(!S.f.jetons){S.f.jetons=1;S.coins=50;save();son('cle',780,.2);return dialog([`${n.n} : Première visite ? La maison t’offre une Boîte à Jetons et 50 jetons.`,`${n.n} : Joue sur les machines, puis échange tes gains au comptoir des lots.`])}
 const l=[[50,1000],[250,4500],[1000,16000]],q=await ask(`${n.n} : Tu as ${S.coins|0} jetons. Il t’en faut d’autres ?`,[...l.map(([c,p])=>[`${c} · ${coins(p)}`,c]),['Non merci',0]]);if(!q)return;const p=l.find(x=>x[0]===q)[1];
 if(S.money<p)return dialog([`${n.n} : Il te manque ${coins(p-S.money)}.`]);if((S.coins|0)+q>COINS_MAX)return dialog([`${n.n} : Ta boîte est pleine !`]);
 S.money-=p;S.coins=(S.coins|0)+q;save();son('achat',740,.08);return dialog([`Tu reçois ${q} jetons. Il t’en reste ${S.coins}.`])};
ACT.lots=async n=>{const cts=CT_KEYS.filter(k=>ITEM[k].jet&&!S.bag[k]);if(cts.length){const w=await ask(`${n.n} : Bienvenue au comptoir des lots ! Tu as ${S.coins|0} jetons. Que veux-tu voir ?`,[['Les Pokémon',1],['Les CT',2],['Plus tard',0]]);if(!w)return;if(w===2){const k=await ask(`${n.n} : Voici nos CT.`,[...cts.map(k=>[`${ITEM[k].n} · ${ITEM[k].jet}`,k]),['Plus tard',0]]);if(!k)return;const p=ITEM[k].jet;if((S.coins|0)<p)return dialog([`${n.n} : Elle coûte ${p} jetons. Il t’en manque ${p-(S.coins|0)}.`]);S.coins-=p;S.bag[k]=1;save();son('objet',780,.2);return dialog([`Tu reçois la ${ITEM[k].n} !`])}}
 const k=await ask(`${n.n} : Échange tes jetons contre un Pokémon ! Tu en as ${S.coins|0}.`,[...LOTS.map(([id,l,p])=>[`${dex(id).n} · ${p}`,id]),['Plus tard',0]]);if(!k)return;const[id,l,p]=LOTS.find(x=>x[0]===k),c=dex(id).n;
 if((S.coins|0)<p)return dialog([`${n.n} : ${c} coûte ${p} jetons. Il t’en manque ${p-(S.coins|0)}.`]);if(S.team.length>5&&S.box.length>=BOX_MAX)return dialog([`${n.n} : Tu n’as plus de place, ni dans l’équipe ni dans le PC.`]);
 if(!await ask(`${n.n} : ${c}, niveau ${l}, pour ${p} jetons. C’est bien ça ?`,[['Oui',1],['Non',0]]))return;const team=S.team.length<6;S.coins-=p;(team?S.team:S.box).push(make(id,l));S.seen[id]=2;save();son('capture',780,.2);
 return dialog([`Tu reçois ${c}, niveau ${l} !`,team?'Il rejoint ton équipe.':'Équipe complète : il t’attend dans le PC.'])};
for(const[id,,p]of LOTS)(OTHER_WAYS[id]??=[]).push(['Casino',`Casino de Céladopole, contre ${p} jetons`]);
Object.defineProperty(KEYS,'jetons',{enumerable:true,get:()=>['Boîte à Jetons',`Contient ${S.coins|0} jetons du Casino de Céladopole.`]});
