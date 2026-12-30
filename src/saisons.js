// Saisons : herbe, arbres, chemins, fleurs et hautes herbes suivent le calendrier du jeu, ou le choix fait dans les options.
// Calendrier : une seconde = une minute, un jour = 24 min de jeu, une saison = 4 jours, une année = 16 jours. La partie commence au printemps.
// Planche « saisons » (assets/saisons/decor.png) : une bande de 64 px par saison. Sans elle, le décor d'origine reste en place.
const SEASONS=['Printemps','Été','Automne','Hiver'],SEASON_LIST=['auto','date',0,1,2,3,'off'],SEASON_DAYS=4;
const dateSeason=(d=new Date())=>[3,3,0,0,0,1,1,1,2,2,2,3][d.getMonth()];
const dayOf=(t=S?.t??0)=>Math.floor(t/DAY),gameSeason=t=>Math.floor(dayOf(t)/SEASON_DAYS)%4;
// Saison des règles et de la météo à l'instant t, puis numéro de la saison affichée. -1 : décor d'origine
const seasonAt=t=>{const s=S?.season??'auto';return s==='off'?-1:s==='auto'?gameSeason(t):s==='date'?dateSeason():s},season=()=>SHEET.saisons?seasonAt():-1;
const dateText=()=>{const s=seasonAt(),d=dayOf(),y=Math.floor(d/SEASON_DAYS/4)+1;return S.season==null||S.season==='auto'?`${SEASONS[s]}, jour ${d%SEASON_DAYS+1} sur ${SEASON_DAYS} · année ${y}`:`${s<0?'Jour':SEASONS[s]+', jour'} ${d+1}`};
// Minute du premier matin de la saison suivante, pour dormir jusque-là
// Cadran de l'écran de jeu : quatre quarts dans le sens des aiguilles d'une montre depuis midi. Le quart en cours est plein et déborde, l'aiguille montre l'avancée (calendrier du jeu seulement)
const DIALC=['#EE86AC','#F0B429','#DD6B2F','#62A8E0'];
const dialKey=()=>{const s=seasonAt();return s<0?'':s+((S.season??'auto')==='auto'?'/'+Math.floor(S.t/DAY%SEASON_DAYS/SEASON_DAYS*24):'')};
function seasonDial(){const s=seasonAt();if(s<0)return'';const P=(a,r)=>[14+r*Math.sin(a),14-r*Math.cos(a)].map(v=>v.toFixed(2)).join(' '),Q=Math.PI/2;
 const part=i=>{const r=i===s?13:10.5;return`<path d="M14 14L${P(i*Q,r)}A${r} ${r} 0 0 1 ${P((i+1)*Q,r)}Z" fill="${DIALC[i]}" opacity="${i===s?1:.38}" stroke="#FFFDF7" stroke-width="1.2"/>`};
 const a=(s+S.t/DAY%SEASON_DAYS/SEASON_DAYS)*Q,hand=(S.season??'auto')==='auto'?`<path d="M14 14L${P(a,10.5)}" stroke="#23312E" stroke-width="2.4" stroke-linecap="round"/><circle cx="14" cy="14" r="2.6" fill="#23312E"/>`:'';
 return`<svg viewBox="0 0 28 28" role="img" aria-label="${dateText()}">${[0,1,2,3].filter(i=>i!==s).map(part).join('')}${part(s)}${hand}</svg>`}
const nextSeasonAt=()=>(Math.floor(dayOf()/SEASON_DAYS)+1)*SEASON_DAYS*DAY+480;
/* Météo : la saison déplace les chances du climat. Hiver : la pluie devient surtout de la neige ; été : orages ; automne : brume */
const seasonSky=(w,s)=>{if(s<0||w.cendres)return w;const{clair:c=0,pluie:p=0,orage:o=0,neige:n=0,brume:b=0}=w,r=[{pluie:p*1.3,orage:o*.6,neige:n*.6,brume:b},{pluie:p*.7,orage:o*2.2,neige:n*.3,brume:b*.4},{pluie:p*1.2,orage:o,neige:n*.8,brume:b*1.5},{pluie:p*.35,neige:n?n+14:p*.75+o+6,brume:b}][s];
 return{clair:Math.max(20,100-Object.values(r).reduce((a,v)=>a+v,0)),...r}};
// Annonce du changement de saison
let toldSeason=null;
function seasonTick(){if(mode!=='world')return;const s=seasonAt(),k=SLOT+'/'+(S.season??'auto');if(toldSeason?.k===k&&toldSeason.s!==s&&s>=0){const e=$('saison');e.textContent=['Le printemps est là','L’été est là','L’automne est là','L’hiver est là'][s];e.className='s'+s;void e.offsetWidth;e.classList.add('new')}toldSeason={k,s}}
const seasonText=()=>{const s=S.season??'auto';return s==='auto'?`calendrier du jeu (${SEASONS[gameSeason()].toLowerCase()})`:s==='date'?`date du téléphone (${SEASONS[dateSeason()].toLowerCase()})`:s==='off'?'décor d’origine':SEASONS[s].toLowerCase()};
const nextSeason=()=>{S.season=SEASON_LIST[(SEASON_LIST.indexOf(S.season??'auto')+1)%SEASON_LIST.length]};
// Découpes, en pixels de la planche : x, y dans la bande de la saison, largeur, hauteur
const SEA={bigTree:[64,0,64,64],pine:[128,0,32,64],cone:[160,0,32,64],road:[192,0,16,16],petal:[208,0,16,16],edge:[192,16,32,16],flowers:[192,32,32,32],plant:[224,0,32,32],accent:[224,32,32,32]};
const seaDraw=(x,s,k,X,Y,z=1)=>{const[a,b,w,h]=SEA[k];x.imageSmoothingEnabled=false;x.drawImage(SHEET.saisons,a,b+s*64,w,h,X,Y,w*z,h*z)};
const seaShade=(x,X,Y,w)=>{x.fillStyle='rgba(25,45,55,.22)';x.beginPath();x.ellipse(X,Y,w,w*.36,0,0,7);x.fill()};
// Remplace tile() pour les éléments de saison. X = bord gauche, Y = bord bas
function seasonTile(x,k,X,Y,w,part){const s=season();if(s<0||!openAir())return false;const i=Math.round(X/T),j=Math.round(Y/T)-1;
 if(k==='grass'){x.imageSmoothingEnabled=false;x.drawImage(SHEET.saisons,(i&3)*16,(j&3)*16+s*64,16,16,X,Y-T,T,T);return true}
 if(k==='bigTree'){seaShade(x,X+T,Y-5,22);seaDraw(x,s,k,X,Y-64);return true}
 if(k==='tree'||k==='smallTree'||k==='bush'){seaShade(x,X+16,Y-4,13);seaDraw(x,s,hash(i,j)<.5?'pine':'cone',X,Y-64);return true}
 if(k==='flowers'){seaDraw(x,s,k,X,Y-T);return true}
 // Hautes herbes : deux touffes derrière, deux devant. part < 1 : seulement celles qui passent devant les pieds
 if(k==='tallGrass'){const q=hash(i,j);if(part===1){seaDraw(x,s,'plant',X-8,Y-43);seaDraw(x,s,q<.12?'accent':'plant',X+8,Y-43)}
  seaDraw(x,s,'plant',X,Y-30);return true}
 return false}
/* Bord d'herbe posé sur un chemin ou du sable : chaque quart de case (8 px de planche) lit la bande « edge » selon sa distance à l'herbe.
   v, h, d : herbe au-dessus ou en dessous, sur le côté, en diagonale. mask : partie du chemin à effacer pour laisser voir l'herbe. */
const seaEdge={};
function edgeQuarter(s,v,h,d,right,low,odd,mask){return seaEdge[[s,v,h,d,right,low,odd,mask]]??=layer(8,8,x=>{const src=layer(32,16,c=>c.drawImage(SHEET.saisons,192,16+s*64,32,16,0,0,32,16)).getContext('2d').getImageData(0,0,32,16).data,o=x.createImageData(8,8);
 for(let b=0;b<8;b++)for(let a=0;a<8;a++){const u=right?7-a:a,w=low?7-b:b; // distance au côté et au haut (ou bas)
  let e,l;if(v&&h){e=8-Math.hypot(7.5-u,7.5-w);l=u<w?b:a}else if(v){e=w;l=a}else if(h){e=u;l=b}else{e=Math.hypot(u+.5,w+.5)-1;l=u<w?a:b}
  const r=Math.max(0,Math.round(e));if(r>7)continue;const p=(r*32+l+odd*8)*4,t=(b*8+a)*4;for(let n=0;n<3;n++)o.data[t+n]=src[p+n];o.data[t+3]=mask?r<2?255:r===2?120:0:r<2?0:[0,0,150,255,225,165,95,40][r]}
 x.putImageData(o,0,0)})}
const SEACELL=layer(T,T,()=>{});
function seasonGround(out,k,i,j){const s=season();if(s<0||!openAir())return false;const p=TILE_MAP[k],x=SEACELL.getContext('2d');x.imageSmoothingEnabled=false;
 if(k==='path'||!tileOK(k))seaDraw(x,s,'road',0,0,2);else for(let b=0;b<T;b+=p.sh*PX)for(let a=0;a<T;a+=p.sw*PX)x.drawImage(cut({...p,edges:0,block:0}),a,b,p.sw*PX,p.sh*PX);
 for(const[dx,dy]of around){const v=grassy(i,j+dy),h=grassy(i+dx,j),d=grassy(i+dx,j+dy),R=dx>0,B=dy>0;if(v||h||d)for(const m of[1,0]){x.globalCompositeOperation=m?'destination-out':'source-over';x.drawImage(edgeQuarter(s,v,h,d,R,B,v&&!h?(i&1)*2+R:(j&1)*2+B,m),R?H:0,B?H:0,H,H)}}
 out.drawImage(SEACELL,i*T,j*T);return true}
// Pétales au printemps, feuilles en automne : quelques-uns portés par le vent quand il fait beau
const PETALS=[['#f7c6ee','#fbe3f6','#f2a9d8'],0,['#d9553f','#e8962f','#b9482e']];
function drawPetals(x,W,H,t,X,Y){const c=PETALS[season()];if(!c||sky.kind!=='clair'||nightness()>.5)return;for(let i=0;i<14;i++){const a=wrap(i*71.3+t*(.016+i%3*.006)+Math.sin(t/900+i)*12-X,W+12)-6,b=wrap(i*113.7+t*(.02+i%4*.004)-Y,H+12)-6,f=Math.sin(t/240+i*2)>0;x.fillStyle=c[i%3];x.fillRect(a|0,b|0,f?4:2,f?2:4)}}
/* Neige posée en hiver sur les toits, les haies et les rochers. thick : épaisseur au bord haut de chaque colonne ; dust : part du haut du dessin saupoudrée. */
const SNOWED=new WeakMap();
function snowed(im,thick,dust=0,cap=true){const got=SNOWED.get(im);if(got)return got;const c=layer(im.width,im.height,x=>{x.drawImage(im,0,0);const W=im.width,H=im.height,d=x.getImageData(0,0,W,H),p=d.data,on=(a,b)=>p[(b*W+a)*4+3]>128,top=[];
 const mix=(a,b,k,[r,g,e])=>{const i=(b*W+a)*4;p[i]+=(r-p[i])*k;p[i+1]+=(g-p[i+1])*k;p[i+2]+=(e-p[i+2])*k};
 for(let a=0;a<W;a++){let b=0;while(b<H&&!on(a,b))b++;top[a]=b}
 const px=Math.max(1,Math.round(thick/4)),z=H*dust;
 if(dust)for(let b=0;b<z;b++)for(let a=0;a<W;a++){if(!on(a,b))continue;const i=(b*W+a)*4,l=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255,f=1-(b/z)**5;mix(a,b,(l<.2?0:Math.min(.88,.5+(l-.2)*1.2))*f,[232,242,252])}
 if(cap)for(let a=0;a<W;a++){const t=top[a];if(t>H*.6)continue;const n=thick+Math.round(Math.sin(Math.floor(a/px)*px/thick*1.1)*thick*.28);for(let b=t;b<Math.min(H,t+n+px);b++)if(on(a,b))mix(a,b,1,b<t+px?[214,228,244]:b<t+n?[250,253,255]:[176,198,222])}
 x.putImageData(d,0,0)});SNOWED.set(im,c);return c}
// Réglages par élément : [épaisseur, part saupoudrée, bord haut enneigé]
const SNOWY={hedgeH:[4,1],hedgeEndR:[4,1],hedgeEndT:[4,1],hedgeTL:[4,1],hedgeTR:[4,1],hedgeV:[4,1,false],hedgeEndB:[4,1,false],hedgeBL:[4,1,false],hedgeBR:[4,1,false],rock:[3,.5],rockCliff:[3,.5],cutTree:[3,.7],sign:[2],signTown:[2],signGym:[2]};
const isRoof=k=>TILE_MAP[k]?.img==='buildings'&&TILE_MAP[k].sw>=64||k==='gym';
const inSnow=()=>season()===3&&openAir();
const snowTile=(k,im)=>{if(!inSnow())return im;const o=SNOWY[k]||isRoof(k)&&[6,.42];return o?snowed(im,...o):im};
const snowArt=im=>inSnow()?snowed(im,12,.46):im;
