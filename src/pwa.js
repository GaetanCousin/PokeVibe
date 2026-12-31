// Installation sur l'écran d'accueil et jeu hors connexion
const pwa={ready:false,prompt:null,app:matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true},isApple=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1;
// Tout ce qu'il faut pour jouer sans réseau : la page, les scripts, les planches et les polices déjà chargées
const needed=()=>[...new Set(['./','manifest.webmanifest','icons/app-192.png?v=2','icons/charge-portrait.jpg?v=3','icons/charge-paysage.jpg?v=2','icons/courant-portrait.png?v=2','icons/courant-paysage.png?v=2',...[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(n=>n.src||n.href),...Object.values(TILE_SHEETS).map(s=>s.src),CRIES.src,FXSND.src,...performance.getEntriesByType('resource').map(r=>r.name).filter(n=>n.startsWith('https://fonts.gstatic.com/'))])];
if('serviceWorker'in navigator&&(location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname))){
 navigator.serviceWorker.addEventListener('message',e=>{if('ready'in(e.data||{})){pwa.ready=e.data.ready;refreshInstall()}});
 addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(async r=>{await document.fonts?.ready;setTimeout(()=>r.active?.postMessage({files:needed()}),1200)}).catch(()=>{}))}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();pwa.prompt=e;refreshInstall()});
addEventListener('appinstalled',()=>{pwa.prompt=null;pwa.app=true;refreshInstall()});
const refreshInstall=()=>{$('install').hidden=pwa.app||!(pwa.prompt||isApple);if(!$('sheet').hidden&&$('body').querySelector('#pwabox'))$('pwabox').innerHTML=installBox()};
// Encadré des Options, selon l'appareil
function installBox(){const off=`<p>${pwa.ready?'✓ Prêt à jouer sans connexion.':'La copie hors connexion se prépare. Garde la page ouverte quelques secondes.'}</p>`;
 if(pwa.app&&isApple&&innerHeight>innerWidth&&barTop()>0)return`<p><b>Le haut de l’écran est flou ?</b> L’iPhone garde le réglage du jour de l’installation. Il faut réinstaller le jeu, sans perdre tes parties :</p><ol><li><b>Copie ton code</b> (plus bas, Code de sauvegarde) et colle-le dans une note. Vérifie qu’il y est bien.</li><li>Supprime l’icône du jeu, puis rouvre la page du jeu dans Safari et ajoute-la à l’écran d’accueil.</li><li>Au premier écran, touche « J’ai un code de sauvegarde » et colle ton code.</li></ol>${off}`;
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
// iPhone, jeu installé : l'heure et la batterie ont leur bande, qu'on ne peut ni cacher ni recouvrir sans que iOS la floute. Elle prend la couleur du haut de l'image, pour se fondre dans le décor
const edgeMix=layer(8,1,()=>{}).getContext('2d',{willReadFrequently:true});let edgeWas='';
function edgeColor(){if(!$('store').hidden||!$('boot')?.classList.contains('fin')&&$('boot'))return'#1e5b53';const c=mode==='title'?$('homecv'):cv;if(!c.width||!c.height)return'#1e5b53';
 edgeMix.imageSmoothingEnabled=true;edgeMix.fillStyle='#1e5b53';edgeMix.fillRect(0,0,8,1);edgeMix.drawImage(c,0,0,c.width,Math.max(1,c.height*.02|0),0,0,8,1);const d=edgeMix.getImageData(0,0,8,1).data,m=[0,0,0];for(let i=0;i<32;i++)if(i%4<3)m[i%4]+=d[i]/8;return'#'+m.map(v=>(v&248|4).toString(16).padStart(2,'0')).join('')}
function tintEdge(){try{const k=edgeColor();if(k!==edgeWas){edgeWas=k;$('topfix').style.backgroundColor=k;document.querySelector('meta[name=theme-color]').content=k}}catch{}}
if(pwa.app)setInterval(()=>{if(!document.hidden)tintEdge()},700);
