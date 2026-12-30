/* Orientation : classes « port » ou « land » sur la page, et « rot » quand on tourne le jeu soi-même (iPhone ne permet pas de verrouiller l'écran).
   Rien n'est recréé : l'état du jeu, le combat, les menus et la boucle continuent. */
const ORIENTS={auto:'automatique',port:'portrait forcé',land:'paysage forcé'};
const orient={rot:false,land:false,timer:0};
// Dimensions du jeu et vecteurs du doigt, dans le repère du jeu
const turned=(dx,dy)=>orient.rot?[dy,-dx]:[dx,dy];
// Position d'un appui dans un élément, de 0 à 1
const inside=(el,e)=>{const r=el.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;return orient.rot?[v,1-u]:[u,v]};
// En paysage, l'encoche n'est que d'un côté, mais iPhone réserve la même marge des deux. On rend la place du côté libre
const notchSide=()=>{const q=screen.orientation?.angle??window.orientation,c=document.body.classList,on=orient.land&&!orient.rot;c.toggle('free-r',on&&q===90);c.toggle('free-l',on&&(q===270||q===-90))};
function applyOrient(){const w=innerWidth,h=innerHeight,want=S?.orient||'auto',wide=w>h*1.1,phone=Math.min(w,h)<=560||matchMedia('(pointer:coarse)').matches;
 const land=want==='land'||want==='auto'&&wide&&phone,rot=want==='land'&&w<h||want==='port'&&wide&&phone;if(land===orient.land&&rot===orient.rot&&document.body.classList.contains(land?'land':'port'))return;
 // le doigt posé ne doit rien déclencher sous la nouvelle disposition ; la position dans les listes est gardée
 const b=$('body'),max=b.scrollHeight-b.clientHeight,part=max>0?b.scrollTop/max:0,c=document.body.classList;held=null;pad.dataset.d='';c.add('turning');clearTimeout(orient.timer);orient.timer=setTimeout(()=>c.remove('turning'),280);
 Object.assign(orient,{land,rot});c.toggle('land',land);c.toggle('port',!land);c.toggle('rot',rot);notchSide();size();requestAnimationFrame(()=>{size();if(part)b.scrollTop=part*(b.scrollHeight-b.clientHeight)})}
let orientWait=0;const orientSoon=()=>{clearTimeout(orientWait);orientWait=setTimeout(()=>{fitH();applyOrient();notchSide();size()},120)};
addEventListener('resize',orientSoon);matchMedia('(orientation:landscape)').addEventListener?.('change',orientSoon);screen.orientation?.addEventListener?.('change',orientSoon);
// Option : automatique, portrait ou paysage
function nextOrient(){const l=Object.keys(ORIENTS);S.orient=l[(l.indexOf(S.orient||'auto')+1)%3];save();try{S.orient==='auto'?screen.orientation?.unlock?.():screen.orientation?.lock?.(S.orient==='land'?'landscape':'portrait')?.catch?.(()=>{})}catch{}applyOrient()}
// La bande du bas (voir fitH dans index.html) peut revenir sans aucun signal du navigateur : on vérifie au retour dans le jeu, puis chaque seconde
const refit=()=>{if(!document.hidden&&fitH())size()};for(const k of['visibilitychange','pageshow','focus'])addEventListener(k,()=>{refit();setTimeout(refit,300)});setInterval(refit,1000);addEventListener('scroll',refit);
