// Effets sonores. Un seul fichier : nombre de sons, longueurs (entiers de 32 bits), puis les sons à la suite, 16 bits mono. Ordre des noms = ordre du fichier.
const FXSND={src:'assets/sons/effets.bin?v=3',rate:22050,buf:{},on:{},names:'ok,texte,retour,ouvre,ferme,refuse,sauve,mur,saut,marches,soin,lance,sort,rappel,touche,pris,fort,normal,faible,ko,fuite,alerte,xp,repos,badge,objet,cle,niveau,capture,attaque,quete,onglet,achat,coupe,porte,sortie,peche,statut,sonnette,plein,pc,pcok,pcfin'.split(',')};
fetch(FXSND.src).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>{const n=new Uint32Array(b,4,new Uint32Array(b,0,1)[0]);let p=0;FXSND.at={};n.forEach((l,i)=>FXSND.at[FXSND.names[i]]=[p,p+=l]);FXSND.pcm=new Int16Array(b,4+n.length*4)}).catch(()=>{}); // sans le fichier, le jeu garde ses bips
// Volume (0,3 par défaut). Les jingles passent sur une voie à part et baissent la musique le temps de jouer
const FXVOL={texte:.1,ok:.16,retour:.16,ouvre:.16,ferme:.16,refuse:.12,mur:.1,saut:.18,marches:.18,xp:.22,alerte:.14,touche:.3,ko:.2,fuite:.22,onglet:.16,achat:.2,coupe:.22,porte:.2,sortie:.2,statut:.2,sonnette:.16,plein:.16,pc:.14,pcok:.14,pcfin:.14},JINGLES=['repos','badge','objet','cle','niveau','capture','attaque','quete'];
// Joue un effet. Renvoie faux si rien n'est joué. Un même son relancé, ou un nouveau jingle, coupe le précédent
function sfx(name,{rate=1,wait=0,from=0,dur=0}={}){if(!S?.snd||window.FAST||document.hidden||!FXSND.at?.[name]||!audio())return false;
 try{const b=FXSND.buf[name]??=(([p,q])=>{const o=ac.createBuffer(1,q-p,FXSND.rate),d=o.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=FXSND.pcm[p+i]/32768;return o})(FXSND.at[name]);
  const jingle=JINGLES.includes(name),way=jingle?'jingle':name,at=ac.currentTime+wait,old=FXSND.on[way];if(old)try{old.g.gain.setTargetAtTime(0,at,.012);old.n.stop(at+.07)}catch{}
  const n=ac.createBufferSource(),g=ac.createGain();n.buffer=b;n.playbackRate.value=rate;g.gain.value=FXVOL[name]??.26;n.connect(g).connect(soundBus());n.start(at,from);if(dur){g.gain.setTargetAtTime(0,at+dur/rate,.02);n.stop(at+dur/rate+.1)}FXSND.on[way]={n,g};n.onended=()=>{if(FXSND.on[way]?.n===n)delete FXSND.on[way]};
  if(jingle){const m=musicBus().gain;m.cancelScheduledValues(at);m.setTargetAtTime(.12,at,.04);m.setTargetAtTime(1,at+b.duration/rate,.35)}
  FXSND.last=name;return true}catch{return false}}
// Effet, ou bip de secours
const son=(name,f,d,w)=>sfx(name)||beep(f,d,w);
let mbus=null,mout=null,sbus=null;
// Volumes : S.vmus et S.vsnd, de 0 à 100. À 0, la musique ou les sons s'arrêtent vraiment (S.music, S.snd)
const loud=v=>(Math.max(0,Math.min(100,v??100))/100)**1.7,busAt=v=>{const g=ac.createGain();g.gain.value=loud(v);g.connect(master);return g};
const soundBus=()=>sbus??=busAt(S?.vsnd),musicOut=()=>mout??=busAt(S?.vmus),musicBus=()=>{if(!mbus){mbus=ac.createGain();mbus.connect(musicOut())}return mbus};
const setVolumes=()=>{setVolumes.at=S.vsnd+'/'+S.vmus;S.snd=S.vsnd>0;S.music=S.vmus>0;if(ac&&master)for(const[g,v]of[[soundBus(),S.vsnd],[musicOut(),S.vmus]])g.gain.setTargetAtTime(loud(v),ac.currentTime,.03)};
// Changement de lieu : porte pour entrer, porte pour sortir, sinon marches
const doorSound=(from,to)=>{const out=k=>['town','route','sea'].includes(k),cave=from==='cave'||to==='cave';son(!cave&&out(from)&&!out(to)?'porte':!cave&&!out(from)&&out(to)?'sortie':'marches',500,.06)};
// Contre un mur : au plus deux fois par seconde
let thudAt=0;const thud=()=>{const t=performance.now();if(t-thudAt>480){thudAt=t;sfx('mur')}};
// Peu de PV : trois rappels, une seule fois tant que la créature n'est pas soignée
function lowHp(){const c=B?.me?.c;if(!c)return;const low=c.hp>0&&c.hp<=maxHp(c)*.2;if(low&&B.low!==c){B.low=c;for(const i of[0,1,2])setTimeout(()=>{if(B&&B.me?.c===c&&c.hp>0&&B.low===c)sfx('alerte')},500+i*650)}else if(!low&&B.low===c)B.low=null}
