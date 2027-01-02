// Installation sur l'écran d'accueil et jeu hors connexion
const pwa={ready:false,prompt:null,app:matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true},isApple=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1;
// Tout ce qu'il faut pour jouer sans réseau : la page, les scripts, les planches et les polices déjà chargées
const needed=()=>[...new Set(['./','manifest.webmanifest','icons/app-192.png?v=2','icons/charge-portrait.jpg?v=3','icons/charge-paysage.jpg?v=2','icons/courant-portrait.png?v=2','icons/courant-paysage.png?v=2',...[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(n=>n.src||n.href),...Object.values(TILE_SHEETS).map(s=>s.src),CRIES.src,FXSND.src,...performance.getEntriesByType('resource').map(r=>r.name).filter(n=>n.startsWith('https://fonts.gstatic.com/'))])];
if('serviceWorker'in navigator&&(location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname))){
 navigator.serviceWorker.addEventListener('message',e=>{if('ready'in(e.data||{})){pwa.ready=e.data.ready;refreshInstall()}});
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(async r=>{await document.fonts?.ready;setTimeout(()=>r.active?.postMessage({files:needed()}),1200)}).catch(()=>{}))}
/* Mises à jour. Une appli gardée en arrière-plan ne se recharge pas d'elle-même : on compare la version en ligne à celle qui tourne, au lancement, à chaque retour dans le jeu et toutes les 5 minutes.
   À l'écran titre, le jeu se recharge seul (une fois par version) ; s'il reste ancien malgré tout, un bouton y apparaît. En pleine partie, un bouton le propose.
   ?maj=… : une adresse jamais vue, pour qu'aucun relais ne rende l'ancienne page */
const verIn=t=>/src\/main\.js\?v=(\w+)/.exec(t)?.[1],VERNOW=verIn(document.documentElement.innerHTML);let verAt=0;
const pageAt=k=>{const u=new URL(location);k?u.searchParams.set('maj',k):u.searchParams.delete('maj');return u.href},renew=()=>location.replace(pageAt(Date.now()));if(location.search.includes('maj='))history.replaceState(null,'',pageAt());
async function checkUpdate(){if(document.hidden||window.FAST||!VERNOW||performance.now()-verAt<15e3&&verAt)return;verAt=performance.now();
 try{const r=await fetch('./?maj='+Date.now(),{cache:'no-store'});if(!r.ok)return;const copy=r.clone(),v=verIn(await r.text());if(!v||v===VERNOW)return;
  if('caches'in window)await(await caches.open('estran')).put(new URL('./',location).href,copy);
  let tried;try{tried=sessionStorage.getItem('maj')===v;sessionStorage.setItem('maj',v)}catch{tried=true}
  if(mode==='title'&&!tried&&$('ioshelp').hidden&&$('sheet').hidden)return renew();$('maj').hidden=$('majt').hidden=false}catch{}}
$('maj').onclick=()=>{saveNow();renew()};
$('majt').onclick=async()=>{const b=$('majt'),t=b.innerHTML;b.disabled=true;b.textContent='Mise à jour…';try{if((await fetch('./?maj='+Date.now(),{cache:'no-store'})).ok)return renew()}catch{}b.textContent='Pas de connexion, réessaie';b.disabled=false;setTimeout(()=>b.innerHTML=t,2500)};
addEventListener('load',()=>setTimeout(checkUpdate,600));addEventListener('pageshow',e=>{if(e.persisted)void checkUpdate()});document.addEventListener('visibilitychange',()=>void checkUpdate());setInterval(checkUpdate,3e5);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();pwa.prompt=e;refreshInstall()});
addEventListener('appinstalled',()=>{pwa.prompt=null;pwa.app=true;refreshInstall()});
const refreshInstall=()=>{$('install').hidden=pwa.app||!(pwa.prompt||isApple);if(!$('sheet').hidden&&$('body').querySelector('#pwabox'))$('pwabox').innerHTML=installBox()};
// Encadré des Options, selon l'appareil
function installBox(){const off=`<p>${pwa.ready?'✓ Prêt à jouer sans connexion.':'La copie hors connexion se prépare. Garde la page ouverte quelques secondes.'}</p>`;
 if(pwa.app&&isApple&&innerHeight>innerWidth&&barTop()===0)return`<p><b>Une bande de couleur en haut ?</b> Le jeu peut passer sous l’heure, avec un léger flou. L’iPhone garde le réglage du jour de l’installation. Il faut réinstaller le jeu, sans perdre tes parties :</p><ol><li><b>Copie ton code</b> (plus bas, Code de sauvegarde) et colle-le dans une note. Vérifie qu’il y est bien.</li><li>Supprime l’icône du jeu, puis rouvre la page du jeu dans Safari et ajoute-la à l’écran d’accueil.</li><li>Au premier écran, touche « J’ai un code de sauvegarde » et colle ton code.</li></ol>${off}`;
 if(pwa.app)return`<p>Le jeu est installé sur cet appareil.</p>${off}`;
 if(isApple)return`<ol><li><b>Copie d’abord ton code</b> (Menu, Options, Code de sauvegarde) : sur iPhone et iPad, le jeu installé démarre avec une partie vide.</li><li>Ouvre cette page dans Safari et touche Partager.</li><li>Choisis « Sur l’écran d’accueil », puis Ajouter.</li><li>Dans le jeu installé, touche « J’ai un code de sauvegarde ».</li></ol>${off}`;
 if(pwa.prompt)return`<p>Une icône sur ton écran d’accueil, le plein écran et le jeu sans connexion.</p><button data-k="install">Installer le jeu</button>${off}`;
 return`<p>Ouvre le menu de ton navigateur, puis choisis « Installer l’application » ou « Ajouter à l’écran d’accueil ».</p>${off}`}
async function install(){if(!pwa.prompt){if(mode==='title')return iosHelp();return}const p=pwa.prompt;pwa.prompt=null;try{await p.prompt();await p.userChoice}catch{}refreshInstall()}
// Depuis l'écran titre : consignes pour iPhone et iPad
function iosHelp(){$('ioshelp').hidden=false;$('ioshelpb').innerHTML=installBox();if(KB)$('ioshelpx').focus()}
$('ioshelpx').onclick=()=>$('ioshelp').hidden=true;
$('install').onclick=()=>install();refreshInstall();
// Écran de chargement : la barre suit les planches, puis laisse la place au titre. Jamais plus de 8 s, même si une planche manque
{const el=$('boot'),all=Object.keys(TILE_SHEETS).filter(k=>!TILE_SHEETS[k].lazy),t0=performance.now();
 const step=()=>{const n=all.filter(k=>SHEET[k]||SHEET_ERR[k]).length,t=performance.now()-t0;el.style.setProperty('--p',6+94*n/all.length+'%');
  if(n<all.length&&t<8000||t<700)return setTimeout(step,60);el.classList.add('fin');setTimeout(()=>el.remove(),400)};step()}
