// Saisons : herbe, arbres, chemins, fleurs et hautes herbes changent selon la date du téléphone, ou selon le choix fait dans les options.
// Planche « saisons » (assets/saisons/decor.png) : une bande de 64 px par saison. Sans elle, le décor d'origine reste en place.
const SEASONS=['Printemps','Été','Automne','Hiver'],SEASON_LIST=['auto',0,1,2,3,'off'];
const dateSeason=(d=new Date())=>[3,3,0,0,0,1,1,1,2,2,2,3][d.getMonth()];
// Numéro de la saison affichée, -1 pour le décor d'origine
const season=()=>{const s=S?.season??'auto';return s==='off'||!SHEET.saisons?-1:s==='auto'?dateSeason():s};
const seasonText=()=>{const s=S.season??'auto';return s==='auto'?`automatique (${SEASONS[dateSeason()].toLowerCase()})`:s==='off'?'décor d’origine':SEASONS[s].toLowerCase()};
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
