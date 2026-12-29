// Créatures visibles sur la carte : rencontres uniques, compagnons des villes, et celle qui suit le héros
/* Découpe de la planche « roam », par numéro. Quatre images : de face, de dos, vers la gauche, vers la droite. Une seule pour les rencontres uniques.
   Chaque image : [x, y, largeur, hauteur], affichée x2 et posée sur le bas de la case */
const row=(y,h,...c)=>c.map(([x,w,dy=0])=>[x,y+dy,w,h-dy]);
const ROAM={
 143:[[3,3,24,22]],145:[[30,7,24,19]],146:[[56,6,24,20]],144:[[82,6,24,20]],
 21:row(27,14,[3,12,1],[18,12],[32,16,2],[50,16,2]),138:row(44,14,[3,13],[19,15],[36,15,1],[53,15,1]),54:row(79,15,[3,15],[20,15],[37,16],[55,16]),
 29:row(96,14,[3,12],[17,12],[31,13],[46,13]),32:row(112,14,[3,12],[17,12],[31,13],[46,13]),33:row(128,15,[2,14],[18,12],[32,16],[50,16]),
 52:row(145,14,[2,15],[19,15],[36,14],[52,14]),104:row(180,15,[2,14],[18,14],[34,13],[49,13]),
 79:row(43,15,[94,15],[111,15],[128,16,1],[146,16,1]),80:row(60,16,[94,16],[112,15],[129,16],[147,16]),66:row(78,15,[95,13],[110,13],[125,11],[138,11]),
 40:row(95,16,[94,15],[111,15],[128,13],[143,13]),84:row(113,16,[94,16],[112,16],[130,13],[145,13]),22:row(131,16,[94,16],[112,16],[130,16],[148,16]),67:row(172,16,[93,15],[110,15],[127,12],[141,12]),
 16:row(75,13,[173,12],[187,12],[201,16,1],[219,16,1]),35:row(75,13,[237,14],[253,14],[269,14],[285,14]),39:row(90,13,[173,13],[188,13],[203,14],[219,14]),25:row(105,14,[172,14],[188,14],[204,16],[222,16]),
 113:row(121,15,[171,16],[189,16],[207,16],[225,16]),18:row(137,16,[172,14],[188,14],[204,16,1],[222,16,1]),62:row(156,14,[171,16],[189,16],[207,13,1],[222,13,1])
};
const roam=(id,d=0)=>{const p=ROAM[id],[sx,sy,sw,sh]=p?.[d]||p?.[0]||[];return p?spr({img:'roam',sx,sy,sw,sh}):null};
// (X, Y) : milieu et bas. sx, sy : étirement
function putRoam(x,im,X,Y,sx=1,sy=1){const w=im.width*2*sx,h=im.height*2*sy;x.imageSmoothingEnabled=false;x.drawImage(im,X-w/2|0,Y-h|0,w,h)}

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
function drawPet(x,n,X,Y,t){const d=petDir(n,t),u=(t/1900+hash(n.x,n.y)*9)%1,hop=still()?0:n.hold>t?Math.abs(Math.sin(t/110))*7:u<.12?Math.sin(u/.12*3.14)*4:0,im=roam(n.sp,d);
 if(im)return putRoam(x,im,X+16,Y+30-hop);const s=creature(n.sp,false);x.drawImage(s,X-2,Y-6-hop|0,36,36)}
async function pat(n){n.hold=performance.now()+2200;beep(520+hash(n.sp,1)*500,.09);setTimeout(()=>beep(700+hash(n.sp,1)*500,.12),110);return dialog([`${dex(n.sp).n} ${n.pet}`])}

/* Rencontre unique : souffle lent si elle dort, battement d'ailes sinon. Renvoie faux si l'image manque */
function drawWild(x,o,t){const im=roam(o.sp);if(!im)return false;const X=o.x*T+T,Y=o.y*T+30,q=still()?0:Math.sin(t/(o.sleep?900:260));
 if(o.sleep){putRoam(x,im,X,Y,1-.015*q,1+.035*q);x.fillStyle='#fff';x.strokeStyle='#33304a';x.lineWidth=3;for(let i=0;i<2;i++){const u=still()?.4+i*.3:(t/2600+i/2)%1;x.globalAlpha=1-u;x.font=`700 ${9+u*9|0}px system-ui`;x.strokeText('Z',X+16+u*14,Y-36-u*22);x.fillText('Z',X+16+u*14,Y-36-u*22)}x.globalAlpha=1}
 else putRoam(x,im,X,Y-6-Math.round(q*2.5),1+.05*q,1);return true}

/* Celle qui suit le héros : elle regarde là où elle va */
function drawTail(x,id,X,Y,t,moving){const a=S.x-S.fx,b=S.y-S.fy,d=Math.abs(a)>Math.abs(b)?a<0?2:3:b<0?1:0,im=ROAM[id]?.length===4&&roam(id,d);if(!im)return false;const hop=still()?0:moving?Math.abs(Math.sin(t/85))*4:Math.max(0,Math.sin(t/520))*1.5;putRoam(x,im,X+16,Y+30-hop);return true}
