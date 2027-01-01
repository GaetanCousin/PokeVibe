// Cris des créatures. Un seul fichier : 151 longueurs (entiers de 32 bits), puis les sons à la suite, 16 bits mono
const CRIES={src:'assets/sons/cris.bin',rate:10512,at:null,buf:{},on:{}};
fetch(CRIES.src).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>{const n=new Uint32Array(b,0,151);let p=0;CRIES.at=[...n].map(l=>[p,(p+=l)]);CRIES.pcm=new Int16Array(b,604)}).catch(()=>{}); // sans le fichier, le jeu garde ses bips
function cryBuffer(id){if(CRIES.buf[id])return CRIES.buf[id];const[a,b]=CRIES.at[id-1],s=CRIES.pcm.subarray(a,b);
 // certains navigateurs refusent les fréquences basses : on double alors deux fois le nombre de points
 for(const k of[1,4])try{const o=ac.createBuffer(1,s.length*k,CRIES.rate*k),d=o.getChannelData(0);for(let i=0;i<d.length;i++){const j=i/k|0,u=i/k-j;d[i]=(s[j]*(1-u)+(s[j+1]??0)*u)/32768}return CRIES.buf[id]=o}catch{}return null}
/* who : un seul cri à la fois par source, le nouveau coupe l'ancien. rate : 1 normal, plus bas pour un K.O. Renvoie faux si rien n'est joué */
function cry(id,{who='x',rate=1,vol=.2}={}){if(!S?.snd||window.FAST||document.hidden||!CRIES.at?.[id-1]||!audio())return false;const b=cryBuffer(id);if(!b)return false;
 try{const old=CRIES.on[who];if(old){const t=ac.currentTime;old.g.gain.setTargetAtTime(0,t,.015);old.n.stop(t+.08)}}catch{}
 const n=ac.createBufferSource(),g=ac.createGain();n.buffer=b;n.playbackRate.value=rate;g.gain.value=vol;n.connect(g).connect(soundBus());n.start();CRIES.on[who]={n,g};n.onended=()=>{if(CRIES.on[who]?.n===n)delete CRIES.on[who]};CRIES.last=[id,who,rate];return true}
// En ouvrant une fiche : une fois par créature, pas à chaque rafraîchissement
let greeted=0;const greet=id=>{if(id!==greeted){greeted=id;cry(id)}};
const cryButton=id=>`<button data-k="cry" data-i="${id}" aria-label="Écouter son cri">♪ Cri</button>`;
