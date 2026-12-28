// Pixel art original, dessiné par le code : formes simples, ombrage à 3 tons, contour automatique.
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function pix(w,h,unit,fn){
 const k=w/unit,col=Array(w*h),pid=new Int16Array(w*h);let id=0;
 const put=(x,y,c)=>{if(x>=0&&y>=0&&x<w&&y<h){col[y*w+x]=c;pid[y*w+x]=id}};
 const g={
  E(cx,cy,rx,ry,p,a=0){id++;cx*=k;cy*=k;rx*=k;ry*=k;const c=Math.cos(a),s=Math.sin(a),r=Math.max(rx,ry)+1;
   for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){const dx=x+.5-cx,dy=y+.5-cy,u=(dx*c+dy*s)/rx,v=(dy*c-dx*s)/ry;if(u*u+v*v>1)continue;
    const l=-(dx/r)*.55-(dy/r)*.85;put(x,y,p[l>.38?2:l<-.3?0:1])}},
  P(pts,p){id++;const q=pts.map(a=>a.map(v=>v*k)),ys=q.map(a=>a[1]),xs=q.map(a=>a[0]),y0=Math.min(...ys),y1=Math.max(...ys),x0=Math.min(...xs),x1=Math.max(...xs);
   for(let y=Math.floor(y0);y<=y1;y++)for(let x=Math.floor(x0);x<=x1;x++){let i=0;const X=x+.5,Y=y+.5;for(let a=0,b=q.length-1;a<q.length;b=a++)if((q[a][1]>Y)!==(q[b][1]>Y)&&X<(q[b][0]-q[a][0])*(Y-q[a][1])/(q[b][1]-q[a][1])+q[a][0])i^=1;
    if(i){const l=(X-x0)/(x1-x0||1)*.5+(Y-y0)/(y1-y0||1)*.7;put(x,y,p[l<.32?2:l>.78?0:1])}}},
  R(x,y,a,b,c){for(let j=Math.round(y*k);j<Math.max(Math.round((y+b)*k),Math.round(y*k)+1);j++)for(let i=Math.round(x*k);i<Math.max(Math.round((x+a)*k),Math.round(x*k)+1);i++)put(i,j,c)},
  eye(x,y,r,c='#1b1830'){id++;const n=id;this.E(x,y,r,r*1.15,[c,c,c]);this.R(x-r*.55,y-r*.7,r*.7,r*.7,'#ffffff')}
 };
 fn(g);
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d'),im=x.createImageData(w,h);
 const at=(X,Y)=>X<0||Y<0||X>=w||Y>=h?undefined:col[Y*w+X];
 for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){let c=at(X,Y),f=1;
  const nb=[[1,0],[-1,0],[0,1],[0,-1]];
  if(!c){for(const[a,b]of nb){const n=at(X+a,Y+b);if(n){c=n;f=.28;break}}if(!c)continue}
  else if(w>40)for(const[a,b]of nb){const n=at(X+a,Y+b);if(n&&pid[(Y+b)*w+X+a]<pid[Y*w+X]&&n!==c&&pid[Y*w+X]-pid[(Y+b)*w+X+a]<60){f=.8;break}}
  const o=(Y*w+X)*4,q=hex(c);im.data[o]=q[0]*f;im.data[o+1]=q[1]*f;im.data[o+2]=q[2]*f+(f<.5?14:0);im.data[o+3]=255}
 x.putImageData(im,0,0);return cv}

const C={ind:['#34306b','#4b4a96','#6f74c4'],cr:['#cdbb95','#efe2c0','#fff8e2'],or:['#c9791c','#f0ac2c','#ffdc6a'],gr:['#2f6b46','#4b9a57','#83c96c'],br:['#5d4334','#86634a','#b18a66'],pk:['#b0486c','#e27896','#ffb3c0'],
 gy:['#4d4a5b','#77748a','#a5a3b5'],rd:['#8f2f2b','#cf4d35','#f58a4e'],bl:['#1f5a80','#3389b5','#69c0d8'],co:['#b43f4d','#ee6b62','#ffa48c'],sl:['#565b68','#808896','#b2bac2'],wh:['#b9c4cf','#e4ebee','#ffffff'],
 vi:['#57407f','#8164b4','#b196dc'],lu:['#8fae55','#d3e47c','#f8ffc4'],te:['#1f6663','#35948a','#74c9b2']};
// b = vu de dos
const ART={
 voltuette(g,b){g.P([[20,24],[10,4],[28,18]],C.or);g.P([[44,24],[54,4],[36,18]],C.or);g.P([[27,18],[32,3],[37,18]],C.or);
  g.E(25,58,5,3,C.or);g.E(39,58,5,3,C.or);if(b)g.P([[24,50],[32,63],[40,50]],C.or);
  g.E(32,38,18,20,C.ind);if(!b){g.E(32,46,11,11,C.cr);for(const[x,y]of[[28,43],[35,45],[30,50]])g.R(x,y,4,2,'#c9a868')}
  g.E(13,41,6,13,C.ind,.25);g.E(51,41,6,13,C.ind,-.25);g.R(9,47,5,2,'#f0ac2c');g.R(50,47,5,2,'#f0ac2c');
  if(!b){g.E(24,29,9,9,C.cr);g.E(40,29,9,9,C.cr);g.eye(25,30,4.5);g.eye(39,30,4.5);g.P([[29,33],[35,33],[32,40]],C.or)}else{g.R(24,32,4,2,'#f0ac2c');g.R(36,32,4,2,'#f0ac2c');g.R(30,38,4,2,'#f0ac2c')}},
 tatousse(g,b){const f=x=>b?64-x:x;g.P([[f(50),44],[f(63),54],[f(48),54]],C.br);g.E(f(22),56,5,4,C.br);g.E(f(46),56,5,4,C.br);
  if(!b){g.E(f(14),44,11,9,C.br);g.P([[f(16),36],[f(14),24],[f(22),34]],C.br)}else g.E(f(12),42,8,7,C.br);
  g.E(f(35),41,20,16,C.gr);g.E(f(28),43,4,13,C.gr);g.E(f(36),42,4,15,C.gr);g.E(f(44),43,4,13,C.gr);
  g.P([[f(35),28],[f(22),17],[f(33),20]],C.gr);g.P([[f(37),28],[f(50),17],[f(39),20]],C.gr);g.E(f(36),17,7,9,C.pk);g.P([[f(33),24],[f(36),8],[f(39),24]],C.pk);
  if(!b){g.eye(f(12),42,3.2);g.E(f(4),47,3,2.5,C.pk)}},
 cendrynx(g,b){const f=x=>b?64-x:x;g.E(f(54),36,5,12,C.gy,b?.4:-.4);g.E(f(58),24,4,5,C.rd);
  g.E(f(27),57,4,6,C.gy);g.E(f(46),57,4,6,C.gy);g.E(f(38),46,16,11,C.gy);g.E(f(22),58,4,5,C.gy);
  g.P([[f(12),24],[f(8),2],[f(23),17]],C.gy);g.P([[f(26),17],[f(39),2],[f(37),25]],C.gy);g.P([[f(9),11],[f(8),1],[f(15),9]],C.rd);g.P([[f(32),9],[f(39),1],[f(38),12]],C.rd);
  g.E(f(24),29,15,13,C.gy);if(!b){g.P([[f(10),32],[f(3),40],[f(16),40]],C.wh);g.P([[f(38),32],[f(45),40],[f(32),40]],C.wh);g.E(f(22),36,7,5,C.wh);g.eye(f(17),28,3.4,'#7a2415');g.eye(f(30),28,3.4,'#7a2415');g.R(f(21),33,3,2,'#8f2f2b')}
  for(const x of[36,43,49])g.R(f(x),40,2,5,'#f58a4e')},
 loutrail(g,b){const f=x=>b?64-x:x;g.E(f(50),53,12,5,C.bl,b?.4:-.4);g.E(f(24),59,6,3,C.bl);g.E(f(38),59,6,3,C.bl);g.E(f(31),44,13,16,C.bl);if(!b)g.E(f(29),46,8,12,C.cr);
  g.E(f(17),43,4,8,C.bl,.5);g.E(f(45),43,4,8,C.bl,-.5);
  for(const[x,y]of[[14,34],[20,39],[28,41],[36,41],[44,38],[49,32]])g.E(f(x),y,5,5,C.co);for(const[x,y]of[[9,30],[53,27]])g.E(f(x),y,3,5,C.co);
  g.E(f(20),12,4,4,C.bl);g.E(f(42),12,4,4,C.bl);g.E(f(31),22,15,13,C.bl);
  if(!b){g.E(f(30),28,8,5,C.cr);g.eye(f(24),21,3.4);g.eye(f(38),21,3.4);g.R(28,25,5,3,'#1b1830')}},
 crabaroc(g,b){for(const x of[14,22,42,50])g.P([[x-3,48],[x+3,48],[x<32?x-6:x+6,61]],C.co);
  g.E(9,34,8,7,C.co);g.E(55,34,8,7,C.co);g.P([[4,30],[2,17],[12,28]],C.co);g.P([[10,28],[17,18],[15,33]],C.co);g.P([[60,30],[62,17],[52,28]],C.co);g.P([[54,28],[47,18],[49,33]],C.co);
  g.E(32,46,19,9,C.co);g.E(32,36,21,15,C.sl);g.E(24,30,6,4,C.sl);g.E(42,34,5,4,C.sl);g.E(34,22,5,3,C.te);g.E(42,25,4,2.5,C.te);
  if(!b){g.R(24,42,2,5,'#ffa48c');g.R(38,42,2,5,'#ffa48c');g.eye(25,46,3.4);g.eye(39,46,3.4)}},
 aigrelou(g,b){for(let i=0;i<12;i++){const a=i/12*Math.PI*2;g.E(32+Math.cos(a)*21,27+Math.sin(a)*20,5.5,5.5,C.wh)}
  g.E(32,27,19,18,C.wh);g.P([[27,48],[32,63],[37,48]],C.gr);g.E(22,53,7,3,C.gr,.4);g.E(42,53,7,3,C.gr,-.4);
  g.E(32,31,12,11,C.te);if(!b){g.eye(27,30,3);g.eye(37,30,3);g.P([[30,34],[34,34],[32,38]],C.or)}else{g.R(28,28,3,2,'#74c9b2');g.R(34,32,3,2,'#74c9b2')}},
 limelune(g,b){const f=x=>b?64-x:x;g.E(f(34),56,25,5,C.vi);g.E(f(14),44,8,13,C.vi,b?-.15:.15);g.P([[f(9),35],[f(5),20],[f(12),34]],C.vi);g.P([[f(16),34],[f(20),20],[f(20),36]],C.vi);g.E(f(5),20,3,3,C.lu);g.E(f(20),20,3,3,C.lu);
  g.E(f(39),37,18,17,C.lu);g.E(f(40),38,12,11,C.vi);g.E(f(41),39,7,6.5,C.lu);if(!b){g.eye(f(10),42,3);g.eye(f(18),43,2.6)}},
 phalumine(g,b){g.E(14,24,13,14,C.rd,.4);g.E(50,24,13,14,C.rd,-.4);g.E(17,45,9,10,C.or,-.4);g.E(47,45,9,10,C.or,.4);g.E(13,23,6,6,C.or);g.E(51,23,6,6,C.or);g.E(13,23,2.5,2.5,C.ind);g.E(51,23,2.5,2.5,C.ind);
  g.E(32,40,7,17,C.cr);for(const y of[42,47,52])g.R(27,y,10,2,'#c9791c');g.E(32,28,10,7,C.wh);g.P([[27,18],[17,3],[30,15]],C.or);g.P([[37,18],[47,3],[34,15]],C.or);g.E(32,20,9,8,C.cr);if(!b){g.eye(28,20,3.3);g.eye(36,20,3.3)}}
};
const memo={};
const creature=(id,b=false,n=64)=>memo[id+b+n]??=pix(n,n,64,g=>ART[id](g,b));
const iconURL=id=>memo['u'+id]??=creature(id).toDataURL();

// Personnages 32x40. d : 0 bas, 1 haut, 2 gauche, 3 droite ; f : pas
function person(key,p,d,f){return memo[key+d+f]??=pix(32,40,32,g=>{const m=d===3,x=v=>m?32-v:v,st=f===1?2:0,s2=f===2?2:0;
 g.E(12,36-st,3,3,p.boot);g.E(20,36-s2,3,3,p.boot);g.R(9,28,14,7-Math.max(st,s2),p.pant);
 g.E(8,25+st,3,5,p.coat);g.E(24,25+s2,3,5,p.coat);g.E(16,25,8,8,p.coat);
 if(d===1)g.E(16,25,5,5,p.bag);else if(d===0){g.R(15,19,2,12,p.trim);}else g.E(x(23),24,3.5,5,p.bag);
 g.E(16,13,9,9,p.skin);
 if(d===1)g.E(16,12,10,10,p.hair);else{g.E(16,8,10,6,p.hair);if(d===0){g.R(6,8,3,8,p.hair[0]);g.R(23,8,3,8,p.hair[0]);g.R(12,13,2,4,'#1b1830');g.R(18,13,2,4,'#1b1830')}else{g.E(x(21),12,5,8,p.hair);g.R(m?20:10,13,2,4,'#1b1830')}}
 if(p.hat){g.E(16,6,10,5,p.hat);if(d!==1)g.R(m?14:6,9,d?12:20,2,p.hat[0])}
 g.E(16,20.5,6,2.5,p.scarf)})}
const SK=['#c98f68','#eebd92','#ffdcb8'],SK2=['#7d4e38','#a86f4e','#cf9670'];
const LOOK={hero:{boot:C.br,pant:'#2c3f63',coat:C.or,bag:C.br,trim:'#c9791c',skin:SK,hair:['#3b2a3a','#5e4152','#8a6272'],scarf:C.te},
 solveig:{boot:C.gy,pant:'#4d4a5b',coat:C.wh,bag:C.wh,trim:'#b9c4cf',skin:SK2,hair:['#8d8fa0','#c4c6d2','#f0f1f5'],scarf:C.co},
 pecheur:{boot:C.te,pant:'#1f6663',coat:C.bl,bag:C.br,trim:'#69c0d8',skin:SK,hair:C.br,hat:C.te,scarf:C.wh},
 petite:{boot:C.pk,pant:'#57407f',coat:C.pk,bag:C.or,trim:'#ffb3c0',skin:SK2,hair:['#241c2a','#3d2f45','#5f4c68'],scarf:C.or},
 timea:{boot:C.gy,pant:'#34306b',coat:C.rd,bag:C.ind,trim:'#f58a4e',skin:SK,hair:['#7d3420','#b45430','#e08850'],hat:C.ind,scarf:C.cr}};
