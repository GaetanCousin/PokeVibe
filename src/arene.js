/* Décor des combats, peint par code du haut au bas de l'écran : rien n'est étiré et il n'y a pas de raccord, quelle que soit la hauteur.
   Peint à la moitié de la taille puis doublé, pour avoir les mêmes gros pixels que les créatures. Le biome vient du lieu, les arbres et l'herbe de la saison. */
const LEAVES=[ // sombre, moyen, clair, par saison ; puis pins et décor lointain
 [['#2f6b45','#4f9a4e','#86c25c'],['#2a5f4a','#3f8a56','#6fb468']],
 [['#23604a','#3a8c52','#6cb85a'],['#1f5548','#2f7a55','#58a662']],
 [['#8a4a26','#c9742e','#eba845'],['#7a5226','#a87a30','#d2a648']],
 [['#4a7d80','#a9cdd6','#f4fbff'],['#3c6d72','#86b5c0','#e2f2f8']]];
const TURF=[['#a9d070','#8dbd5c','#6f9f4c'],['#93c86c','#76b25a','#5a964c'],['#d2c474','#b8a658','#93843f'],['#eef7fb','#d3e6f0','#a9c6d6']];
const DIRT=[['#edd9a6','#dfc48c','#c7a76e'],['#ecd6a0','#dcbf86','#c4a268'],['#e6c79a','#d2ab7c','#b38a5e'],['#dfd9d2','#cbc3ba','#aba398']];
const HALL={beton:['#4c5a6e','#8fa3b5','#c9d5dc'],tapis:['#5a3f7c','#9a7ac0','#e0cff0'],psy:['#7a3a66','#d077a6','#f6d3e4'],phare:['#33536e','#7fb0c8','#dff0f2'],feu:['#7a3428','#d2664a','#f6cfae'],foudre:['#6a5a1c','#d8b23c','#f7ecb8'],poison:['#553768','#9a62b0','#e2c8ea'],roche:['#5b5046','#9c8a76','#dccfb9'],eau:['#28577a','#5b9fc8','#cfe8f2'],herbe:['#33603e','#6cab62','#d5ebc0'],sable:['#7a6234','#cfae68','#f3e4b8']};
const biomeOf=(floor,scene)=>['gym','hall'].includes(ZONE.kind)||ZONE.id==='etage'||!openAir()&&ZONE.kind!=='cave'?'salle':ZONE.kind==='cave'?floor==='glace'?'glace':'grotte':floor==='eau'?'mer':floor==='sable'?'plage':floor==='lave'?'volcan':floor==='roche'||floor==='neige'&&ZONE.rock?'mont':'bois';
const arenas=new Map();
// hz : hauteur de l'horizon, en pixels du jeu
function arena(W,H,hz,floor){const s=Math.max(0,seasonAt()<0?0:seasonAt()),kind=biomeOf(floor),key=[W,H,hz,floor,kind,s,ZONE.id].join();let c=arenas.get(key);if(c)return c;
 const w=Math.ceil(W/2),h=Math.ceil(H/2),z=hz/2|0;let sd=71+[...ZONE.id].reduce((a,b)=>a*31+b.charCodeAt(0)|0,7);const rn=()=>{sd=Math.imul(sd^sd>>>15,2246822519)+0x9e3779b9|0;return((sd^sd>>>13)>>>0)/4294967296};
 const live={leaf:[],sea:[],lava:[],glow:[],crowd:[],foam:null,kind,s,w,h,z};
 const small=layer(w,h,x=>{const R=(q,a,b,c,d)=>{x.fillStyle=q;x.fillRect(a|0,b|0,Math.max(1,c|0),Math.max(1,d|0))};
  const sky=(...l)=>{const n=l.length;l.forEach((q,i)=>R(q,0,z*i/n,w,z/n+2));for(let i=1;i<n;i++)for(let a=0;a<w;a+=2)R(l[i-1],a+(i%2),z*i/n,1,1)};
  // Rond plein, sans lissage
  const O=(q,a,b,r,k=1)=>{for(let y=-r;y<=r;y++){const d=Math.sqrt(Math.max(0,r*r-y*y))|0;R(q,a-d,b+y*k,d*2+1,1)}};
  const cloud=(a,b,r)=>{for(const[i,j,k]of[[-r,0,.6],[0,-r*.35,.9],[r,0,.65]])O('#f4fafc',a+i,b+j,r*k|0,.6);R('#d9ebf2',a-r*1.4,b+r*.35,r*2.8,1)};
  // Houppier : même forme en trois tons décalés vers la lumière
  const crown=(a,b,r,pal,flat=.8)=>{const p=Array.from({length:9},(_,i)=>{const t=i*.7,d=i?r*.58:0;return[a+Math.cos(t)*d*1.15,b+Math.sin(t)*d*flat,r*(.5+rn()*.14)|0]});for(const[i,j,k]of p)O(pal[0],i,j,k,flat);for(const[i,j,k]of p)O(pal[1],i-1,j-2,Math.max(1,k-2),flat);for(const[i,j,k]of p.slice(0,7))O(pal[2],i-2,j-k*.35-1,Math.max(1,k*.42|0),flat);for(let i=0;i<r*2;i++){const t=rn()*6.3,d=rn()*r*.85,A=a+Math.cos(t)*d*1.2|0,Y=b+Math.sin(t)*d*flat|0;R(pal[rn()*3|0],A,Y,2,1);if(r>5)live.leaf.push([A,Y,pal,rn()*6])}};
  const tree=(a,b,g,r,pal,wood=['#5e4330','#7d5b40','#9b7650'],k=4)=>{R('rgba(30,60,50,.22)',a-r*.8,b-1,r*1.6,3);const top=b-g;for(let y=top;y<=b;y++){const m=k+((y-top)/g)**4*k*.9;R(wood[1],a-m/2,y,m,1);R(wood[0],a+m*.14,y,m*.36,1);if(y%3===0)R(wood[2],a-m/2+1,y,1,1)}R(wood[1],a-k*1.4,top+2,k*2,2);crown(a,top-r*.35,r,pal)};
  const pine=(a,b,g,pal)=>{R('#6b4c36',a-1,b-3,3,4);const n=4;for(let i=0;i<n;i++){const y0=b-3-i*g/n*.8,q=g*.42*(1-i/(n+.6)),t=g/n*1.25;for(let y=0;y<t;y++){const m=q*(1-y/t);R(pal[0],a-m,y0-y,m*2+1,1);R(pal[1],a-m,y0-y,m*1.2,1);if(y>t*.55)R(pal[2],a-m,y0-y,m*.8+1,1)}}};
  const bush=(a,b,r,pal)=>crown(a,b,r,pal,.7);
  // Nappe au bord irrégulier, avec un liseré
  const patch=(a,b,rx,ry,q,edge)=>{for(let y=-ry;y<=ry;y++){const d=Math.sqrt(1-(y/ry)**2)*rx*(1+Math.sin(y*.55+a)*.05+Math.sin(y*1.3+b)*.03);if(edge)R(edge,a-d-1,b+y,d*2+2,1);R(q,a-d,b+y,d*2,1)}if(edge)for(let i=-rx;i<rx;i+=2){const e=Math.sqrt(Math.max(0,1-(i/rx)**2))*ry;R(edge,a+i,b+e,2,1);if(rn()<.35)R(q,a+i,b-e-1,1,1)}};
  const tuft=(a,b,q)=>{for(const[i,j]of[[-2,2],[0,3],[2,2]])R(q,a+i,b-j,1,j);R(q,a-1,b-1,1,1);R(q,a+1,b-1,1,1)};
  const stone=(a,b,r,q=['#8f8474','#b8ab96','#d6cbb5'])=>{R('rgba(60,50,40,.22)',a-r,b+1,r*2+2,1);O(q[0],a,b,r,.55);O(q[1],a-.5,b-1,r-1,.5);R(q[2],a-r*.5,b-r*.5,r*.7,1)};
  const blades=(a,b,n,g,pal)=>{for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*2,l=g*(1-Math.abs(t)*.45)*(.8+rn()*.35);for(let y=0;y<l;y++){const u=y/l,m=Math.max(1,3*(1-u)|0);R(pal[0],a+t*(n*.9+u*u*n*1.4)-1,b-y,m+1,1);R(pal[u>.55?2:1],a+t*(n*.9+u*u*n*1.4),b-y,m,1)}}};
  const ground=(g,every=1)=>{R(g[0],0,z,w,h-z);for(let i=0;i<w*(h-z)/70*every;i++){const y=z+rn()*(h-z),d=(y-z)/(h-z);R(g[1],rn()*w,y,2+d*7,1)}for(let i=0;i<w*(h-z)/420*every;i++)R(g[2],rn()*w,z+4+rn()*(h-z),2+rn()*3,1)};
  const ridge=(q,b,amp,f,ph,lit)=>{for(let a=0;a<w;a++){const y=b-Math.abs(Math.sin(a*f+ph))*amp-Math.sin(a*f*2.7+ph)*amp*.25;R(q,a,y,1,z-y+3);if(lit)R(lit,a,y,1,1+(a%3===0)*2)}};
  const wide=w>h,edge=wide?0:1;

  if(kind==='bois'){const[lf,pn]=LEAVES[s],t=TURF[s],d=floor==='neige'?DIRT[3]:DIRT[s],far=s===3?['#b7d3dd','#c9e0e8','#dcecf2']:s===2?['#b79a68','#c9ae7c','#d8c293']:['#6fa79a','#82b8a6','#9accb2'];
   sky(...(s===3?['#b9d6e6','#cfe3ee','#e2eff5']:['#8fcbe4','#a9d9ea','#c6e8ee']));cloud(w*.6,z*.22,wide?6:9);cloud(w*.25,z*.42,5);
   for(let a=-4;a<w+8;a+=11)crown(a+rn()*5,z-9-rn()*5,9,far);R(far[1],0,z-8,w,10);
   for(let i=0;i<(wide?5:4);i++)tree(w*(i+.6)/(wide?5:4)+rn()*8-4,z+1,z*.24,z*.12+4,far.map((q,j)=>j?q:'#5f958a'),['#6d6f5c','#83826a','#9a9678'],3);
   ground(t);R(t[1],0,z,w,2);
   // clairière de terre au milieu, herbe sur les côtés
   const c=z+(h-z)*.52;patch(w*.52,c,w*.66,(h-z)*.44,d[0],d[2]);R(d[0],0,c,w,h-c);
   for(let i=0;i<w*h/260;i++){const y=z+(h-z)*(.14+rn()*.86),a=rn()*w;if(((a-w*.52)/(w*.6))**2+((y-c)/((h-z)*.4))**2<1||y>c)R(rn()<.3?d[2]:d[1],a,y,2+rn()*6,1)}
   patch(-4,z+(h-z)*.17,w*.34,(h-z)*.09,t[0],t[2]);patch(w+6,z+(h-z)*.1,w*.3,(h-z)*.06,t[0],t[2]);patch(w+8,z+(h-z)*.66,w*.27,(h-z)*.085,t[0],t[2]);patch(-6,z+(h-z)*.93,w*.32,(h-z)*.09,t[0],t[2]);
   for(let i=0;i<14;i++)tuft(rn()*w,z+4+rn()*(h-z)*.1,t[2]);tuft(w*.08,z+(h-z)*.18,t[2]);tuft(w*.17,z+(h-z)*.2,t[2]);tuft(w*.92,z+(h-z)*.67,t[2]);tuft(w*.96,z+(h-z)*.7,t[2]);tuft(w*.04,z+(h-z)*.44,t[2]);
   stone(w*.09,z+(h-z)*.32,4);stone(w*.15,z+(h-z)*.34,2);stone(w*.74,z+(h-z)*.58,5);stone(w*.81,z+(h-z)*.6,2);
   // grands arbres des bords, qui montent jusqu'en haut
   const big=wide?z*.36:z*.44;tree(w*.13,z+(h-z)*.1,big*1.5,big*.72,lf,undefined,7);if(s!==1)pine(w*.33,z+4,z*.62,pn);else tree(w*.33,z+4,big*.8,big*.42,pn);tree(w*.93,z+(h-z)*.07,big*1.45,big*.75,lf,undefined,6);tree(w*.7,z+3,big*.7,big*.4,pn,undefined,4);
   crown(w*.02,2,big*.62,lf);crown(w*.99,0,big*.6,lf);bush(0,z+(h-z)*.09,z*.17,pn);bush(w,z+(h-z)*.05,z*.15,pn);
   blades(w*.05,h,7,h*.085,s===3?['#7f9fae','#b9d2dd','#eef7fb']:lf);blades(w*.22,h+2,5,h*.05,s===3?['#7f9fae','#b9d2dd','#eef7fb']:lf);blades(w*.97,h,7,h*.08,s===3?['#7f9fae','#b9d2dd','#eef7fb']:lf)}

  else if(kind==='mont'||kind==='volcan'){const v=kind==='volcan',sn=!v&&(s===3||floor==='neige');sky(...(v?['#5b3440','#8a4742','#c46a48','#e59a5c']:['#8fc3dc','#a9d4e4','#cbe6ec']));if(!v){cloud(w*.62,z*.2,8);cloud(w*.18,z*.34,6)}
   ridge(v?'#4a3038':'#9db4bf',z-z*.2,z*.42,.045,1.2,v?'#6a4044':'#eef6f8');ridge(v?'#5c3a3a':'#8a8f8c',z-z*.06,z*.32,.07,2.6,v?'#7c4c44':sn?'#f4fafc':'#aeb0a6');ridge(v?'#3b272c':'#6f6a60',z+1,z*.16,.11,.4,v?'#57383a':'#918a7c');
   if(v){const a=w*.6;for(let y=0;y<z*.5;y++){R('#f08a3c',a+Math.sin(y*.4)*3,z*.42+y,3+y*.08,1);live.lava.push([a+Math.sin(y*.4)*3|0,z*.42+y|0,3+y*.08|0,y,1])}for(let i=0;i<16;i++)R('rgba(80,60,64,.5)',a-14+rn()*28,rn()*z*.4,6+rn()*8,2)}
   const g=v?['#8c6f68','#775a55','#54403f']:sn?['#e9f1f5','#cfdde5','#a3b6c2']:['#c9b799','#b3a083','#8f7d63'];ground(g,1.5);
   for(let i=0;i<4;i++)patch(rn()*w,z+(h-z)*(.12+i*.24),w*.22,(h-z)*.04,g[1],g[2]);
   const st=v?['#3c2c30','#5a4344','#7c5f5a']:['#6b6257','#94897a','#b9ad9a'];for(const[a,b,r]of[[.06,.06,13],[.95,.04,15],[.2,.02,7],[.8,.03,6],[.05,.45,6],[.93,.62,7],[.8,.66,3],[.04,.96,12],[.98,.97,13]]){stone(w*a,z+(h-z)*b,r,st);if(sn)R('#f7fbfd',w*a-r*.5,z+(h-z)*b-r*.6,r,2)}
   if(v)for(const y of[.3,.86])for(let a=0;a<w;a++){const q=z+(h-z)*y+Math.sin(a*.12)*3;R('#c84a2a',a,q-1,1,4);R('#ff9a3c',a,q,1,2);live.lava.push([a,q|0,1,a,0])}
   else if(!sn)for(let i=0;i<10;i++)tuft(rn()*w,z+4+rn()*(h-z-6),'#8a9a58')}

  else if(kind==='mer'||kind==='plage'){sky('#7fc4e2','#9bd3ea','#bde4f0','#d8f0f3');cloud(w*.28,z*.3,9);cloud(w*.78,z*.52,7);cloud(w*.55,z*.12,5);
   const sea=['#3f93bd','#5aabd0','#a9dcea'],end=kind==='mer'?h:z+(h-z)*.24;R(sea[0],0,z-z*.1,w,end-z+z*.1);R(sea[2],0,z-z*.1,w,1);for(let i=0;i<w*(end-z)/38;i++){const y=z-z*.08+rn()*(end-z),d=(y-z)/(h-z);const A=rn()*w,m=3+Math.max(0,d)*9,q=rn()<.25?sea[2]:sea[1];if(i%2)live.sea.push([A,y|0,m,q,rn()*6]);else R(q,A,y,m,1)}live.tones=sea;
   patch(w*.86,z-z*.09,w*.2,z*.07,'#6f9f86','#5b8874');patch(w*.1,z-z*.1,w*.13,z*.05,'#7dab90','#6a9680');
   if(kind==='plage'){live.foam=end;const g=['#f3e2b2','#e5cd94','#c9ab72'];for(let a=0;a<w;a++){const q=end+Math.sin(a*.09)*2;R('#e9f7f5',a,q-2,1,3);R('#d3bd8a',a,q+1,1,2);R(g[0],a,q+3,1,h)}for(let i=0;i<w*(h-end)/60;i++)R(rn()<.3?g[2]:g[1],rn()*w,end+5+rn()*(h-end),2+rn()*5,1);
    for(const[a,b,r]of[[.08,.36,4],[.9,.62,5],[.83,.65,2],[.06,.7,3]])stone(w*a,z+(h-z)*b,r);for(const[a,b]of[[.7,.7],[.25,.42],[.94,.4]]){const q='#ee8a76';R(q,w*a-2,z+(h-z)*b,5,1);R(q,w*a,z+(h-z)*b-2,1,5)}blades(w*.03,h,6,h*.07,['#5f8a48','#86b05a','#b4d27a']);blades(w*.97,h,6,h*.07,['#5f8a48','#86b05a','#b4d27a'])}
   else for(const[a,b,r]of[[.05,.2,8],[.95,.34,9],[.04,.93,11],[.97,.95,10]]){stone(w*a,z+(h-z)*b,r,['#5c6a72','#87959b','#b4c0c2']);R('#dff3f5',w*a-r-1,z+(h-z)*b+r*.4,r*2+3,1)}}

  else if(kind==='grotte'||kind==='glace'){const i=kind==='glace',p=i?['#2f4e6b','#4d7a9a','#86b7cf','#cfeaf2']:['#3a3244','#574b60','#786a7c','#a3949f'];R(p[0],0,0,w,h);
   for(let k=0;k<w*z/50;k++)R(rn()<.5?p[1]:'rgba(0,0,0,.14)',rn()*w,rn()*z,4+rn()*8,2+rn()*3);
   // fond éclairé, colonnes et stalactites
   patch(w*.55,z*.72,w*.3,z*.3,p[1]);patch(w*.55,z*.78,w*.18,z*.2,p[2]);
   for(let a=0;a<w;a+=7){const g=z*(.14+rn()*.3)*(Math.abs(a/w-.55)<.2?.6:1),m=3+rn()*4;for(let y=0;y<g;y++){const q=m*(1-y/g);R(p[1],a-q,y,q*2,1);R(p[2],a-q,y,q*.7,1)}}
   for(const[a,k]of[[.05,1],[.94,1.1],[.24,.6],[.8,.55]]){const m=w*.07*k;for(let y=0;y<z+4;y++){const q=m*(.75+Math.abs(y/z-.5)*.9);R(p[1],w*a-q,y,q*2,1);R(p[2],w*a-q,y,q*.7,1);if(y%6===0)R(p[0],w*a-q*.4,y,q,1)}}
   ground(i?['#a9d3e2','#8cbdd2','#6596b2']:['#7d6f80','#6c5f70','#51465a'],1.4);R(p[0],0,z,w,2);
   for(const[a,b,r]of[[.06,.1,9],[.94,.08,10],[.05,.5,5],[.92,.62,7],[.03,.96,12],[.98,.95,12]])if(i){const a0=w*a,b0=z+(h-z)*b;for(const[o,g]of[[-r*.4,r*1.6],[r*.3,r*2.3]])for(let y=0;y<g;y++){const q=Math.max(1,r*.35*(1-y/g));R('#7cc4dc',a0+o-q,b0-y,q*2,1);R('#dff6fb',a0+o-q,b0-y,q*.7+1,1)}live.glow.push([a0-r*.2|0,b0-r|0,rn()*6],[a0+r*.35|0,b0-r*1.7|0,rn()*6])}else stone(w*a,z+(h-z)*b,r,['#4a4052','#6d6076','#94869a'])}

  else{const p=HALL[floor]||HALL.beton,tone=(q,k)=>{const n=parseInt(q.slice(1),16);return`rgb(${[16,8,0].map(b=>Math.round((n>>b&255)*k)).join()})`};R(tone(p[0],.8),0,0,w,z);
   for(let a=0;a<w;a+=16){R(p[0],a,0,15,z);R(tone(p[0],1.22),a,0,1,z)}for(let y=z*.16;y<z*.62;y+=z*.23)for(let a=6;a<w;a+=16){R(tone(p[0],.6),a-2,y,8,z*.13);R(p[2],a-1,y+1,6,z*.13-2);R('#ffffff',a-1,y+1,2,z*.13-2)}
   R(p[1],0,z*.7,w,4);R(tone(p[1],1.2),0,z*.7,w,1);R(tone(p[0],.62),0,z*.7+4,w,z*.3);for(let a=0;a<w;a+=4){const A=a+rn()*2|0,Y=z*.8+rn()*z*.12|0,q=['#e8c49c','#7a4a34','#c79a74','#4a3340'][rn()*4|0];R(q,A,Y,3,3);if(rn()<.6)live.crowd.push([A,Y,q,tone(p[0],.62),rn()*6])}R(p[1],0,z-3,w,4);
   for(const a of[.04,.96,.34,.68]){const m=a<.1||a>.9?5:3;R(p[1],w*a-m,0,m*2,z+2);R(p[2],w*a-m,0,m*.7,z+2);R(tone(p[0],.7),w*a-m-1,z-2,m*2+2,5)}
   R(p[2],0,z,w,h-z);for(let i=0,y=z;y<h;i++){const g=3+i*2.2;R(tone(p[2],.93),0,y,w,g/2);y+=g}for(let k=-9;k<=9;k++)for(let y=z;y<h;y+=1)R(tone(p[2],.86),w/2+k*(6+(y-z)*.32),y,1,1);
   const c=z+(h-z)*.52;for(let a=-w*.46;a<w*.46;a++){const e=Math.sqrt(1-(a/(w*.46))**2)*(h-z)*.36;R(p[1],w/2+a,c-e,1,2);R(p[1],w/2+a,c+e,1,2)}R(p[1],0,c,w,2)}
 });
 // Un élément mobile caché par un arbre ou un rocher peint ensuite est retiré
 const px=small.getContext('2d').getImageData(0,0,w,h).data,at=(a,b)=>{const i=((b|0)*w+(a|0))*4;return a<0||b<0||a>=w||b>=h?'':'#'+[0,1,2].map(k=>px[i+k].toString(16).padStart(2,'0')).join('')};
 live.leaf=live.leaf.filter(l=>l[2].includes(at(l[0],l[1]))).filter((l,i,a)=>a.length<320||i%Math.ceil(a.length/320)===0);live.sea=live.sea.filter(l=>live.tones.includes(at(l[0],l[1]))&&live.tones.includes(at(l[0]+l[2],l[1])));live.lava=live.lava.filter(l=>at(l[0],l[1])==='#ff9a3c'||at(l[0],l[1])==='#f08a3c');
 live.crowd=live.crowd.filter(l=>at(l[0]+1,l[1]+1)===l[2]);
 c=layer(W,H,x=>{x.imageSmoothingEnabled=false;x.drawImage(small,0,0,w*2,h*2)});c.live=live;arenas.set(key,c);if(arenas.size>8)arenas.delete(arenas.keys().next().value);return c}

/* Vie du décor, dessinée à chaque image par-dessus la peinture : feuillage, eau, lave, public… Rien ne bouge si l'appareil demande moins d'animations */
const FALL=[['#f7c6ee','#fbe3f6','#f2a9d8'],['#fdf6d8','#f7ecb0','#ffffff'],['#d9553f','#e8962f','#f0c24b'],['#ffffff','#eef7fc','#dcecf5']];
function arenaLife(x,c,t){const L=c.live;if(!L||calmView.matches)return;const{kind,s,w,h,z}=L,R=(q,a,b,m,n)=>{x.fillStyle=q;x.fillRect((a|0)*2,(b|0)*2,m*2,n*2)},T=t/1000,gust=.6+.4*Math.sin(T*.5);
 // le vent passe de gauche à droite dans les feuillages
 for(const[a,b,p,o]of L.leaf){const v=Math.sin(T*2.1-a*.05+o*.25)*gust;if(v>.2)R(p[2],a+1,b,3,1);else if(v<-.3)R(p[1],a-1,b,3,1)}
 for(const[a,b,m,q,o]of L.sea){const v=Math.sin(T*1.1+o+b*.16);if(v>-.35)R(q,a+Math.sin(T*.7+o)*4,b,Math.max(1,m*(.55+v*.45)|0),1)}
 if(L.foam!==null){const y=L.foam+Math.sin(T*.9)*1.6;for(let a=0;a<w;a+=2)R('#ffffff',a,y+Math.sin(a*.09+T*.4)*2-1,2,1)}
 for(const[a,b,m,k,down]of L.lava){const v=(k*(down?1:.6)-T*(down?9:7))%14;if((v<0?v+14:v)<4)R('#ffe08a',a,b,m,1)}
 for(const[a,b,o]of L.glow){const v=Math.sin(T*1.7+o*3);if(v>.55){R('#ffffff',a,b-1,1,3);R('#ffffff',a-1,b,3,1)}}
 // le public sautille, avec quelques flashs
 for(const[a,b,q,dark,o]of L.crowd)if(Math.sin(T*3.2+o*2)>.3){R(dark,a,b+2,3,1);R(q,a,b-1,3,3)}
 if(kind==='salle'){const n=T*1.3|0,u=T*1.3%1;if(u<.12&&L.crowd.length){const f=L.crowd[(n*37)%L.crowd.length];R('#ffffff',f[0],f[1]-1,3,3);R('#ffffff',f[0]-1,f[1],5,1)}}
 const drift=(n,cols,vx,vy,size)=>{for(let i=0;i<n;i++){const v=.6+i%4*.2,a=wrap(hash(i,5)*(w+8)+T*vx*v+Math.sin(T*1.3+i)*5,w+8)-4,b=wrap(hash(7,i)*(h+8)+T*vy*v,h+8)-4,flip=Math.sin(T*4+i*2)>0;R(cols[i%cols.length],a,b,size&&flip?2:1,size&&!flip?2:1)}};
 if(kind==='bois')drift(s===3?26:s===1?7:13,FALL[s],s===1?4:7,s===1?-2.5:s===3?8:10,s!==1&&s!==3);
 if(kind==='mont'){x.globalAlpha=.45;for(let i=0;i<6;i++){const a=wrap(i*53+T*(22+i%3*9),w+40)-20,b=z+(h-z)*((i*.17+.08)%1);R('#fff8e6',a,b,8+i%3*4,1)}x.globalAlpha=1}
 if(kind==='volcan')drift(16,['#ffb04a','#ff7a3a','#ffe08a'],3,-11,false);
 if(kind==='glace')for(let i=0;i<12;i++){const v=Math.sin(T*1.9+i*2.4);if(v>.6){const a=hash(i,9)*w,b=z+4+hash(9,i)*(h-z-8);R('#ffffff',a,b-1,1,3);R('#ffffff',a-1,b,3,1)}}
 if(kind==='grotte'||kind==='glace')for(let i=0;i<4;i++){const p=2.6+i*.7,u=(T+i*1.3)%p/p,a=w*(.16+i*.22),y0=z*.3,y1=z+(h-z)*(.08+i*.05);if(u<.35){const k=u/.35;R('#cfe6f2',a,y0+(y1-y0)*k*k,1,2)}else if(u<.5){const m=(u-.35)*40|0;R('#cfe6f2',a-m,y1,1,1);R('#cfe6f2',a+m,y1,1,1);R('#cfe6f2',a-m/2,y1-1,1,1)}}
 // touffes du premier plan, qui se balancent
 if(kind==='bois'||kind==='plage'){const p=kind==='plage'?['#5f8a48','#86b05a','#b4d27a']:s===3?['#7f9fae','#b9d2dd','#eef7fb']:LEAVES[s][0];for(const[a,b]of[[.1,1],[.3,1.01],[.9,1]])for(let i=-2;i<3;i++){const g=9+(i*i^2)%4,v=Math.sin(T*1.6+i*.5+a*9)*gust*2;for(let y=0;y<g;y++)R(p[y>g*.5?2:1],w*a+i*3+(y/g)**2*(i*2+v),h*b-y,y<g*.6?2:1,1)}}}
