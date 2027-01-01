// Créatures visibles sur la carte : rencontres uniques, compagnons des villes, et celle qui suit le héros
/* Planche « walk » : 15 blocs par ligne, un bloc = 2 colonnes de 4 images de 32 px. À gauche : dos, dos, face, face. À droite : gauche, gauche, droite, droite.
   Les numéros 3 et 25 y ont deux blocs (femelle et mâle) */
const WALK_COL=[0,65,130,194,259,324,389,454,519,584,649,714,779,844,909],walkCache={};
function walkCell(id){const k=id-1+(id>3)+(id>25),c=k%15,r=k/15|0;return[WALK_COL[c]-(r>6&&c<4&&c?1:0)-(r===9&&c===14?3:0),r*129]}
// Couleur de fond : la plus fréquente sur le tour de l'image
// Fond du bloc (couleur la plus fréquente près du bord), traits de séparation et points de couleur sont effacés, en une seule lecture de la planche
const WALK_CLEAR=[[0,64,128],[0,0,128],[0,128,255],[255,0,255]];
function roam(id,d=0,f=0){const src=SHEET.walk;if(!src||!(id>=1&&id<=151))return null;return walkCache[id*8+d*2+f]??=layer(32,32,x=>{const[a,b]=walkCell(id),im=src.getContext('2d').getImageData(a+(d>1?32:0),b+[64,0,0,64][d]+f*32,32,32),p=im.data,n=new Map();
 const see=(i,j)=>{const q=(j*32+i)*4,k=p[q]<<16|p[q+1]<<8|p[q+2];n.set(k,(n.get(k)||0)+1)};for(let i=2;i<30;i++){see(i,1);see(i,30);see(2,i);see(29,i)}
 const k=[...n].sort((a,b)=>b[1]-a[1])[0][0],l=[[k>>16,k>>8&255,k&255],...WALK_CLEAR];for(let i=0;i<p.length;i+=4)if(l.some(([r,g,e])=>Math.abs(p[i]-r)+Math.abs(p[i+1]-g)+Math.abs(p[i+2]-e)<=8))p[i+3]=0;x.putImageData(im,0,0)})}
function putRoam(x,im,X,Y,sx=1,sy=1){const w=64*sx,h=64*sy;x.imageSmoothingEnabled=false;x.drawImage(im,X-w/2|0,Y+4-h|0,w,h)}

/* Compagnons des villes. t : ce qu'on remarque en s'approchant */
const PETS=[
 {z:'village',sp:16,x:9,y:14,t:'picore des miettes. Une fenêtre s’ouvre : quelqu’un lui en jette tous les matins.'},
 {z:'v1',sp:52,x:4,y:11,t:'fait briller une pièce trouvée par terre. Pas question de la partager.'},
 {z:'v1',sp:21,x:9,y:10,t:'te regarde de travers, puis bombe le torse.'},
 {z:'v2',sp:66,x:12,y:11,t:'soulève un caillou deux fois plus gros que sa tête. Bruyamment.'},
 {z:'v3',sp:54,x:15,y:19,t:'se tient la tête à deux mains. Rien que d’y penser, tu as mal au crâne.'},
 {z:'v3',sp:62,x:16,y:8,t:'s’étire avant d’aller nager. Des enfants comptent ses longueurs.'},
 {z:'v4',sp:39,x:18,y:20,t:'fredonne un air très doux. Tu bâilles sans le vouloir.'},
 {z:'v5',sp:113,x:5,y:12,t:'veille sur les gens du port, un pansement toujours prêt.'},
 {z:'v6',sp:35,x:14,y:11,t:'danse sur la place, sans se soucier des passants.'},
 {z:'v7',sp:104,x:12,y:11,t:'se cache derrière son casque. Tu restes un moment là, sans rien dire.'}
];
for(const p of PETS)(ZONES[p.z].npc??=[]).push({k:'bete',sp:p.sp,x:p.x,y:p.y,d:0,pet:p.t,n:''});
const petDir=(n,t)=>{if(n.hold>t)return n.d;const i=Math.floor(t/1900+hash(n.x,n.y)*9);return[0,0,2,0,3,0,2,3][(i*5+(n.x*3+n.y))%8]};
function drawPet(x,n,X,Y,t){const d=petDir(n,t),u=(t/1900+hash(n.x,n.y)*9)%1,hop=still()?0:n.hold>t?Math.abs(Math.sin(t/110))*7:u<.12?Math.sin(u/.12*3.14)*4:0,im=roam(n.sp,d,still()?0:(t/420+n.x|0)%2);
 if(im)return putRoam(x,im,X+16,Y+30-hop);const s=creature(n.sp,false);x.drawImage(s,X-2,Y-6-hop|0,36,36)}
async function pat(n){n.hold=performance.now()+2200;if(!cry(n.sp))beep(520+hash(n.sp,1)*500,.09),setTimeout(()=>beep(700+hash(n.sp,1)*500,.12),110);return dialog([`${dex(n.sp).n} ${n.pet}`])}

/* Rencontre unique : souffle lent si elle dort, battement d'ailes sinon. Renvoie faux si l'image manque */
function drawWild(x,o,t){const im=roam(o.sp,0,still()||o.sleep?0:(t/300|0)%2);if(!im)return false;const X=o.x*T+T,Y=o.y*T+30,q=still()?0:Math.sin(t/(o.sleep?900:260));
 if(o.sleep){putRoam(x,im,X,Y,1-.015*q,1+.035*q);x.fillStyle='#fff';x.strokeStyle='#33304a';x.lineWidth=3;for(let i=0;i<2;i++){const u=still()?.4+i*.3:(t/2600+i/2)%1;x.globalAlpha=1-u;x.font=`700 ${9+u*9|0}px system-ui`;x.strokeText('Z',X+18+u*14,Y-42-u*22);x.fillText('Z',X+18+u*14,Y-42-u*22)}x.globalAlpha=1}
 else putRoam(x,im,X,Y-6-Math.round(q*2.5));return true}

/* Celle qui suit le héros : elle regarde là où elle va */
function drawTail(x,id,X,Y,t,moving){const a=S.x-S.fx,b=S.y-S.fy,d=Math.abs(a)>Math.abs(b)?a<0?2:3:b<0?1:0,im=roam(id,d,still()?0:(t/(moving?130:420)|0)%2);if(!im)return false;putRoam(x,im,X+16,Y+30);return true}
