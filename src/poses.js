// Dresseurs en pied : ils se montrent avant le combat et reviennent après la défaite. Découpe de la planche « people »
/* Grille de 65 px, cases de 64 x 64. Une pose = [ligne, colonne] dans une rangée de la planche */
const CELL=(y,c)=>({img:'people',sx:8+65*c,sy:y,sw:64,sh:64}),FOLKS=(r,c)=>CELL(242+65*r,c),CHAMP=c=>CELL(667,c),MASTER=c=>CELL(767,c);
// Par apparence sur la carte
const POSE_LOOK={garcon:[0,0],fillette:[0,2],jeune:[0,4],costaud:[3,0],blond:[3,4],rousse:[0,5],jardiniere:[4,2],randonneur:[1,0],visiteuse:[2,1],ouvrier:[1,3],ermite:[2,0],elegant:[3,6],matelot:[0,3],voyageur:[5,0],reveuse:[2,3],forgeron:[1,2],assistant:[3,1],dandy:[2,5],capitaine:[3,5],pecheur:[1,4],cuisinier:[5,0],ancien:[2,0],voisine:[3,7],rocket:[3,2],rockette:[3,3],campeuse:[2,1],motard:[1,1],nageur:[1,5],nageuse:[1,6],baigneur:[1,5]};
// Par nom, quand l'apparence ne suffit pas à dire qui c'est
const POSE_NAME={Loan:[0,1],'Noé':[0,1],Ruben:[0,1],Eliott:[0,0],'Aurélien':[2,7],Joris:[2,6],'Clémence':[4,1],'Élodie':[4,2],'Mélisande':[4,3],'Ophélie':[4,4],'Séléné':[4,3],Isidore:[1,5],'Côme':[4,5],Bastien:[2,4],Sylvain:[0,7],Malo:[1,1],Rodrigue:[1,1],'Régis':[1,1],Greg:[1,7]};
const poseOf=(name,look)=>{if(look?.img)return look; // duel entre amis : le héros de l'autre
 if(name==='Blue')return CELL(142,S.badges.length>7?2:S.badges.length>3?1:0);let i=GYMS.findIndex(g=>g.n===name);if(i>=0)return CHAMP(i);i=LIGUE.findIndex(m=>m.n===name&&m.s);if(i>=0)return MASTER(i);const p=POSE_NAME[name]||POSE_LOOK[look||[...TRAINERS,...QUESTS].find(t=>t.n===name)?.s]||[3,0];return FOLKS(...p)};
// Le héros de dos : la première image attend, les suivantes lancent la balle
const backPose=k=>CELL(S.hero==='leaf'?1032:967,k);
const heroReady=()=>spr(backPose(0));

/* B.duo : f adversaire, m héros. fx, mx : décalage vers le bord. k : image du lancer */
async function present(opt){const f=poseOf(opt.name,opt.look);if(window.FAST||!spr(f)||!heroReady())return false;const off=still()?0:1;B.duo={f,m:true,fx:260*off,mx:-260*off,k:0};document.body.classList.add('duo');
 await tween(420,u=>{const q=1-easeOut(u);B.duo.fx=260*off*q;B.duo.mx=-260*off*q});await say(`${opt.name} te défie !`,650);return true}
async function foeSteps(){const d=B.duo;await tween(240,u=>d.fx=260*easeIn(u));d.f=null}
async function heroThrows(){const d=B.duo;document.body.classList.remove('duo');await tween(300,u=>d.k=Math.min(4,1+u*4|0));tween(260,u=>d.mx=-260*easeIn(u)).then(()=>{if(B?.duo===d)B.duo=null})}
async function salute(name){const f=poseOf(name,B.opt.look);if(window.FAST||!spr(f))return;const d=B.duo={f,m:false,fx:still()?0:260,mx:0,k:0};if(!still())await tween(360,u=>d.fx=260*(1-easeOut(u)));await say(`Victoire contre ${name} !`,750)}
function drawDuo(x,[fx,fy],[mx,my],zf,zm,H){const d=B.duo;if(!d)return;x.imageSmoothingEnabled=false;const f=d.f&&spr(d.f),m=d.m&&spr(backPose(d.k));if(f){const z=zf/64;x.drawImage(f,fx-f.width*z/2+d.fx|0,fy-f.height*z|0,f.width*z,f.height*z)}if(m)x.drawImage(m,mx-zm/2+d.mx|0,my-zm|0,zm,zm)}
