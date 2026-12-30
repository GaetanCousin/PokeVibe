// Dresseurs en pied : ils se montrent avant le combat et reviennent après la défaite. Découpe de la planche « people »
/* Grille de 65 px, cases de 64 x 64. Une pose = [ligne, colonne] dans une rangée de la planche */
const CELL=(y,c)=>({img:'people',sx:8+65*c,sy:y,sw:64,sh:64}),FOLKS=(r,c)=>CELL(242+65*r,c),CHAMP=c=>CELL(667,c),MASTER=c=>CELL(767,c);
// Par apparence sur la carte
const POSE_LOOK={garcon:[0,0],fillette:[0,2],jeune:[0,4],costaud:[3,0],blond:[3,4],rousse:[0,5],jardiniere:[4,2],randonneur:[1,0],visiteuse:[2,1],ouvrier:[1,3],ermite:[2,0],elegant:[3,6],matelot:[0,3],voyageur:[5,0],reveuse:[2,3],forgeron:[1,2],assistant:[3,1],dandy:[2,5],capitaine:[3,5],pecheur:[1,4],cuisinier:[5,0],ancien:[2,0],voisine:[3,7]};
// Par nom, quand l'apparence ne suffit pas à dire qui c'est
const POSE_NAME={Loan:[0,1],'Noé':[0,1],Ruben:[0,1],Eliott:[0,0],'Aurélien':[2,7],Joris:[2,6],'Clémence':[4,1],'Élodie':[4,2],'Mélisande':[4,3],'Ophélie':[4,4],'Séléné':[4,3],Isidore:[1,5],'Côme':[4,5],Bastien:[2,4],Sylvain:[0,7],Malo:[1,1],Rodrigue:[1,1],'Régis':[1,1],Greg:[1,7],'Brise-Lame':[1,7],Naufrageur:[1,2],Naufrageuse:[4,6],'Capitaine Corvane':[3,7],'Timéa':[3,5]};
/* Poses détaillées, planche « pied » : cases de 86 x 128, [ligne, colonne]. Sans équivalent (champions, maîtres, Timéa, matelots…), on garde la petite planche */
const POSE_BIG={Loan:[0,2],'Noé':[0,2],Ruben:[0,2],Eliott:[0,4],Tristan:[0,4],Mathis:[11,7],'Maëlle':[0,3],'Inès':[0,3],'Timothée':[3,3],Lazare:[3,3],Bruno:[7,0],Hector:[7,0],Capucine:[2,2],Ysaure:[1,5],'Aliénor':[1,5],'Élodie':[3,4],Gaspard:[9,7],Anselme:[9,7],Romane:[0,6],Hugo:[4,3],Morgane:[4,4],Marcel:[6,2],Firmin:[6,2],Lucien:[6,2],Octave:[6,2],Aldo:[7,5],'Théodule':[7,5],Edgar:[7,5],Sylvain:[5,7],'Dr Watt':[7,1],'Honoré':[10,1],Lysandre:[10,1],'Barnabé':[4,2],'Côme':[3,0],Honorine:[3,1],'Aurélien':[2,1],Joris:[2,1],'Séléné':[6,5],'Mélisande':[8,6],'Tancrède':[9,3],Vulcain:[9,3],'Régis':[9,5],Malo:[9,5],Rodrigue:[9,5],Bastien:[3,6],Greg:[7,6],'Brise-Lame':[7,6],'Philéas':[4,0],Fanal:[9,0],Anatole:[1,0],'Clémence':[6,6],Alphonse:[3,5],Gwendal:[3,5],'Ophélie':[6,0],Isidore:[11,1],Naufrageur:[3,2],'Capitaine Corvane':[9,4]};
const bigPoses={};
// Image d'une pose, serrée autour du dessin, ou null si sa planche manque
function figure(m){if(!m?.big)return spr(m);const src=SHEET.pied,[r,c]=m.big;if(!src)return null;return bigPoses[r+'.'+c]??=(()=>{const w=80,h=88,d=src.getContext('2d').getImageData(c*86,r*128,w,h),p=new Uint32Array(d.data.buffer),bg=p[0];let a=w,b=0,t=h,e=0;for(let i=0;i<p.length;i++){if(p[i]===bg){p[i]=0;continue}const X=i%w,Y=i/w|0;a=Math.min(a,X);b=Math.max(b,X);t=Math.min(t,Y);e=Math.max(e,Y)}return layer(b-a+1,e-t+1,x=>x.putImageData(d,-a,-t))})()}
const poseOf=(name,look)=>{if(S.fine!==false&&SHEET.pied&&POSE_BIG[name])return{big:POSE_BIG[name]};let i=GYMS.findIndex(g=>g.n===name);if(i>=0)return CHAMP(i);i=LIGUE.findIndex(m=>m.n===name&&m.s);if(i>=0)return MASTER(i);const p=POSE_NAME[name]||POSE_LOOK[look||[...TRAINERS,...QUESTS].find(t=>t.n===name)?.s]||[3,0];return FOLKS(...p)};
// Le héros de dos : la première image attend, les suivantes lancent la balle
const backPose=k=>CELL(S.hero==='leaf'?1032:967,k);
/* Grandes poses de dos : [x, y, largeur, hauteur, milieu des hanches]. Attente, bras levé, lancer */
const BIGBACK={nils:[[3,20,52,108,25],[56,11,64,117,24],[121,34,69,94,15]],maud:[[257,11,54,117,27],[312,16,64,112,24],[376,34,72,94,16]]},bigCacheDos={};
function bigBack(k){const L=BIGBACK[S.hero],src=L&&SHEET.dos;if(!src)return null;const i=[0,0,1,1,2][k],[a,b,w,h,hip]=L[i];return{hip,im:bigCacheDos[S.hero+i]??=layer(w,h,x=>{const d=src.getContext('2d').getImageData(a,b,w,h),p=new Uint32Array(d.data.buffer),bg=new Uint32Array(src.getContext('2d').getImageData(a<256?2:258,2,1,1).data.buffer)[0];for(let q=0;q<p.length;q++)if(p[q]===bg)p[q]=0;x.putImageData(d,0,0)})}}
const heroReady=()=>BIGBACK[S.hero]?bigBack(0):spr(backPose(0));

/* B.duo : f adversaire, m héros. fx, mx : décalage vers le bord. k : image du lancer */
async function present(opt){const f=poseOf(opt.name,opt.look);if(window.FAST||!figure(f)||!heroReady())return false;const off=still()?0:1;B.duo={f,m:true,fx:260*off,mx:-260*off,k:0};document.body.classList.add('duo');
 await tween(420,u=>{const q=1-easeOut(u);B.duo.fx=260*off*q;B.duo.mx=-260*off*q});await say(`${opt.name} te défie !`,650);return true}
async function foeSteps(){const d=B.duo;await tween(240,u=>d.fx=260*easeIn(u));d.f=null}
async function heroThrows(){const d=B.duo;document.body.classList.remove('duo');await tween(300,u=>d.k=Math.min(4,1+u*4|0));tween(260,u=>d.mx=-260*easeIn(u)).then(()=>{if(B?.duo===d)B.duo=null})}
async function salute(name){const f=poseOf(name,B.opt.look);if(window.FAST||!figure(f))return;const d=B.duo={f,m:false,fx:still()?0:260,mx:0,k:0};if(!still())await tween(360,u=>d.fx=260*(1-easeOut(u)));await say(`Victoire contre ${name} !`,750)}
function drawDuo(x,[fx,fy],[mx,my],zf,zm,H){const d=B.duo;if(!d)return;x.imageSmoothingEnabled=false;const f=d.f&&figure(d.f),big=d.m&&bigBack(d.k),m=d.m&&!BIGBACK[S.hero]&&spr(backPose(d.k));if(big){const z=H>=300?2:1,{im,hip}=big;x.drawImage(im,mx-hip*z+d.mx|0,H-(z>1?40:14)-im.height*z,im.width*z,im.height*z)}if(f){const z=zf/64;x.drawImage(f,fx-f.width*z/2+d.fx|0,fy-f.height*z|0,f.width*z,f.height*z)}if(m)x.drawImage(m,mx-zm/2+d.mx|0,my-zm|0,zm,zm)}
