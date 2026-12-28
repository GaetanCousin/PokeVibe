// Carte originale : Port-Lanterne (sud) et le Sentier des Bruyères (nord). Tuiles 32x32 générées par code.
const T=32,MW=26,MH=48;
const rnd=(s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,((s^s>>>13)>>>0)/4294967296))(71);
const map=Array.from({length:MH},()=>Array(MW).fill('g'));
const rect=(x,y,w,h,c,only)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(map[j]?.[i]&&(!only||only.includes(map[j][i])))map[j][i]=c};
{ // mer et plage à l'est, anse au sud
 for(let y=0;y<MH;y++){const s=22+Math.round(Math.sin(y*.45)*1.2);rect(s-1,y,1,1,'s');rect(s,y,MW-s,1,'w')}
 rect(10,43,16,5,'w');rect(8,42,13,1,'s');rect(8,43,2,5,'s');
 // haies de pins, avec un passage chacune
 rect(0,0,2,MH,'t');rect(0,0,22,2,'t','gs');rect(2,27,18,1,'t','g');rect(2,15,10,1,'t','g');rect(10,16,1,6,'t','g');rect(13,6,8,1,'t','g');rect(2,46,6,2,'t');
 // chemin
 const pts=[[11,40],[11,24],[6,24],[6,18],[15,18],[15,10],[8,10],[8,2]];
 for(let i=1;i<pts.length;i++){let[x,y]=pts[i-1];const[a,b]=pts[i];for(;;){rect(x,y,2,2,'p');if(x===a&&y===b)break;x+=Math.sign(a-x);y+=Math.sign(b-y)}}
 rect(5,37,14,2,'p');
 // bruyères : zones de rencontre
 rect(4,20,6,3,'h','gp');rect(12,11,8,5,'h','gp');rect(3,7,8,2,'h','gp');rect(13,20,6,5,'h','g');rect(3,11,5,3,'h','g');rect(14,2,6,3,'h','g');
 for(let i=0;i<70;i++){const x=2+rnd()*19|0,y=2+rnd()*43|0;if(map[y][x]==='g')map[y][x]=rnd()<.7?'f':'k'}
 rect(12,43,2,4,'d'); // ponton
}
const BUILD=[{k:'lab',x:15,y:30,w:4,h:4,door:[17,33]},{k:'house',x:4,y:30,w:4,h:3,c:0,door:[6,32]},{k:'house',x:4,y:39,w:4,h:3,c:1,door:[6,41]},{k:'house',x:15,y:39,w:4,h:3,c:2,door:[17,41]}];
for(const b of BUILD)rect(b.x,b.y,b.w,b.h,'g');
const NPC=[
 {k:'solveig',x:16,y:35,d:0,n:'Solveig'},{k:'pecheur',x:12,y:45,d:3,n:'Goulven'},{k:'petite',x:9,y:35,d:3,n:'Naïg'},{k:'timea',x:8,y:4,d:0,n:'Timéa'}];
const THING=[{k:'sign',x:10,y:30,t:'PORT-LANTERNE. Au nord, le Sentier des Bruyères.'},{k:'sign',x:14,y:9,t:'Cale du Nord droit devant. La gardienne met chaque passant à l’épreuve.'},
 {k:'chest',id:'c1',x:18,y:21,it:'baume',q:2},{k:'chest',id:'c2',x:3,y:12,it:'lanterne',q:4},{k:'chest',id:'c3',x:19,y:3,it:'baume',q:3}];
const walk=c=>'gfhpsd'.includes(c);
function blocked(x,y){return x<0||y<0||x>=MW||y>=MH||!walk(map[y][x])||BUILD.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)||NPC.some(n=>n.x===x&&n.y===y)||THING.some(n=>n.x===x&&n.y===y)}

const layer=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));return c};
const bg=layer(MW*T,MH*T,x=>{
 const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a|0,b|0,w,h)};
 const get=(i,j)=>map[j]?.[i]??'t';
 for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const X=i*T,Y=j*T,c=map[j][i];
  R('#8dbb78',X,Y,T,T);for(let n=0;n<16;n++)R(n%2?'#7fae6e':'#a1ca86',X+rnd()*30,Y+rnd()*30,2,n%3?2:4);
  if(c==='f'){for(let n=0;n<4;n++){const a=X+4+rnd()*22,b=Y+4+rnd()*20,q=['#fff3c4','#f7a6b4','#ffffff'][n%3];R('#5f9458',a+1,b+4,2,5);R(q,a-1,b,6,4);R(q,a+1,b-2,2,8);R('#e6a62e',a+1,b+1,2,2)}}
  if(c==='s'||c==='w'||c==='d'){R('#ecd9a6',X,Y,T,T);for(let n=0;n<14;n++)R(n%2?'#dcc48b':'#f8ebc4',X+rnd()*30,Y+rnd()*30,2,2)}
  if(c==='p'||c==='h'&&false){R('#d9b98b',X,Y,T,T);for(let n=0;n<12;n++)R(n%2?'#c7a374':'#e9cfa4',X+rnd()*28,Y+rnd()*29,n%3?2:4,2);
   for(const[a,b]of[[0,-1],[0,1],[-1,0],[1,0]])if('gfkt'.includes(get(i+a,j+b)))for(let n=0;n<8;n++){const d=2+rnd()*4|0;a?R('#8dbb78',a<0?X:X+T-d,Y+n*4,d,4):R('#8dbb78',X+n*4,b<0?Y:Y+T-d,4,d)}}
  if(c==='h'){R('#6f9a68',X,Y,T,T)}
  if(c==='k'){R('#5f8f5c',X+4,Y+24,24,5);R('#5b6070',X+5,Y+10,22,16);R('#8b929f',X+7,Y+8,17,14);R('#b7bec6',X+9,Y+9,9,5)}
 }});
// bruyère : dessinée devant les pieds
const HEATH=[0,1,2].map(v=>layer(T,T+4,x=>{for(let r=0;r<3;r++)for(let n=0;n<6;n++){const a=n*5.4+(r%2?2:0),b=4+r*9+((n*7+v*5)%4);x.fillStyle='#3f6f52';x.fillRect(a+2|0,b+4,2,11);x.fillStyle=['#7c4f9c','#93619f','#6c4590'][(n+r+v)%3];x.fillRect(a|0,b,5,7);x.fillStyle='#c793cf';x.fillRect(a+1|0,b,2,3)}}));
const PINE=[0,1].map(v=>pix(40,60,40,g=>{const p=v?['#1f4d47','#2f6f5b','#57a07a']:['#214a50','#30696a','#5a9a90'];g.R(17,44,6,14,'#6b4a3a');g.R(17,44,2,14,'#8d6549');g.P([[20,20],[38,50],[2,50]],p);g.P([[20,11],[35,37],[5,37]],p);g.P([[20,1],[31,24],[9,24]],p)}));
const WATER=[0,1,2,3].map(f=>layer(T,T,x=>{x.fillStyle='#3f93b4';x.fillRect(0,0,T,T);for(let n=0;n<5;n++){const a=(n*13+f*3)%26,b=n*6+2;x.fillStyle=n%2?'#5cb0c8':'#327fa3';x.fillRect(a,b,8,2);x.fillRect(a+3,b+2,6,1)}if(f<2){x.fillStyle='#d8f3ee';x.fillRect(18-f*4,14,5,1)}}));
const HOUSE=[['#3d4f6b','#546b8a','#7390ab'],['#8c3f3b','#b85a4c','#dc8266'],['#3d6b64','#558f80','#7cb59d']].map(r=>layer(128,128,x=>{
 const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};R('#4a4456',6,66,116,62);R('#f3ecdd',8,66,112,60);R('#d5cbb8',8,66,112,7);R('#9c98a4',8,114,112,12);for(let i=0;i<9;i++)R('#7f7b89',10+i*13,119,8,2);
 for(let i=0;i<13;i++){const y=14+i*4.2|0,w=88+i*2.8|0;R('#2a2c40',63-w/2|0,y,w+4,5);R(r[i%3===2?0:1],65-w/2|0,y,w,4);for(let n=0;n<w/12-1;n++)R(r[2],68-w/2+n*12+(i%2)*5|0,y,4,1)}
 R('#6d6876',92,2,14,20);R('#8f8a98',94,2,5,18);
 for(const a of[18,88]){R('#4a4456',a,80,24,24);R('#8fd0d8',a+2,82,20,20);R('#d9f4ee',a+4,84,6,8);R('#4a4456',a+11,82,2,20);R(r[1],a-2,104,28,4);for(let n=0;n<4;n++)R('#ee6b62',a+n*7,101,4,4)}
 R('#4a4456',66,84,24,42);R(r[1],68,86,20,40);R(r[2],70,88,7,16);R('#f0ac2c',83,106,3,3)}));
const LAB=layer(128,208,x=>{const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)};
 R('#3a3650',4,146,120,62);R('#e8e3d6',6,148,116,58);R('#ee6b62',6,148,116,8);R('#c2bcae',6,194,116,12); // atelier
 for(let i=0;i<30;i++){const w=52-i*.55|0,y=150-i*4;R('#3a3650',36-w/2|0,y,w+4,4);R(i%10<5?'#f6f1e6':'#e0604f',38-w/2|0,y,w,4);R(i%10<5?'#cfc8b8':'#b0433d',38+w/4|0,y,w/4|0,4)}
 R('#3a3650',14,28,48,6);R('#6b6880',16,24,44,4);R('#3a3650',22,8,32,18);R('#ffe58a',24,10,28,14);R('#fffbe0',32,12,10,10);R('#3a3650',18,4,40,5);R('#e0604f',26,0,24,5);R('#5a8f9c',33,66,9,13);R('#5a8f9c',33,106,9,13);
 R('#3a3650',94,164,22,20);R('#8fd0d8',96,166,18,16);R('#d9f4ee',98,168,5,8);R('#3a3650',66,168,24,38);R('#35948a',68,170,20,36);R('#74c9b2',70,172,7,14);R('#f0ac2c',83,188,3,3)});
const SIGN=pix(32,32,32,g=>{g.R(14,18,4,12,'#6b4a3a');g.R(5,7,22,13,'#b18a66');g.R(5,7,22,2,'#d8b48c');g.R(8,11,16,2,'#5d4334');g.R(8,15,11,2,'#5d4334')});
const CHEST=[0,1].map(o=>pix(32,32,32,g=>{g.R(5,14,22,14,'#86634a');g.R(5,14,22,3,o?'#33262a':'#b18a66');if(o)g.R(5,7,22,6,'#b18a66');else g.R(14,16,4,5,'#f0ac2c');g.R(5,24,22,2,'#5d4334')}));
