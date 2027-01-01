// Les huit badges, calculés pixel par pixel : chaque forme dit ce qui est dedans et quel ton prendre (0 clair, 1 moyen, 2 sombre, 3 à 5 : cœur)
/* x et y vont de -1 à 1. Tons : [clair, moyen, sombre, cœur clair, cœur moyen, cœur sombre], puis le bord */
const BADGE_N=40,sector=(x,y,n,t=0)=>Math.floor((Math.atan2(y,x)+t+Math.PI*2)/(Math.PI*2)*n)%n,lit=(x,y)=>{const v=-x*.6-y*.8;return v>.28?0:v>-.34?1:2};
const BADGE_ART=[
 {c:['#dfe3ea','#aab2c0','#7c8698','#f4f6fa','#c6ccd8','#959eb0'],e:'#4d566a',in:(x,y)=>Math.max(Math.abs(x),Math.abs(y))<.86&&Math.abs(x)+Math.abs(y)<1.22,at:(x,y)=>lit(x,y)+(Math.max(Math.abs(x),Math.abs(y))<.5&&Math.abs(x)+Math.abs(y)<.71?3:0)},
 {c:['#a9e4ff','#4fb2ee','#2a7fc8','#ffffff','#d8f4ff','#2a7fc8'],e:'#1b4f8c',in:(x,y)=>y>.25?x*x+(y-.25)**2<.4:y>-.92&&Math.abs(x)<.632*((y+.92)/1.17)**1.25,at:(x,y)=>(x+.26)**2+(y-.18)**2<.022?3:x*x+(y-.25)**2>.27&&x+y>.45?2:x<-.08&&y<.45?0:1},
 {c:['#ffe98a','#f9c02c','#d98a14','#ffc27a','#f2863a','#c95a1e'],e:'#8a4a10',in:(x,y)=>{const a=Math.atan2(y,x)/(Math.PI/4),f=Math.abs(a-Math.round(a))*2;return Math.hypot(x,y)<.94-.36*f},at:(x,y)=>Math.hypot(x,y)<.4?3+lit(x/.4,y/.4):lit(x,y)},
 {c:['#ff8f8f','#ffb765','#ffe476','#fff6c8','#f7cf4a','#c98e1c'],e:'#4b4a78',in:(x,y)=>Math.hypot(x,y)<.62+.3*Math.abs(Math.cos(Math.atan2(y,x)*3+Math.PI/2)),at:(x,y)=>Math.hypot(x,y)<.28?3+lit(x/.28,y/.28):'#'+['ff8a8a','ffb562','ffe26a','86d98a','74c2f2','b794ec'][sector(x,y,6)]},
 {c:['#ffc0d8','#f2709e','#c23f74','#ffffff','#ffc0d8','#c23f74'],e:'#7c1f48',in:(x,y)=>{const a=Math.abs(x),Y=y+.12;return Y<0?(a-.43)**2+(Y+.16)**2<.2||a<.5&&Y>-.16:a+Y*.98<.9},at:(x,y)=>(x+.45)**2+(y+.36)**2<.022?3:lit(x,y*.8)},
 {c:['#ffe9a0','#e6b93c','#b07f1c','#f4d3ff','#b96ad8','#7c3aa6'],e:'#6b4710',in:(x,y)=>Math.hypot(x,y)<.9,at:(x,y)=>{const r=Math.hypot(x,y);return r<.24?0:r<.56?3+lit(x/.56,y/.56):lit(x,y)}},
 {c:['#ff9a6a','#ec4f35','#b52a2a','#fff3b0','#ffcf4a','#f79a2c'],e:'#6e1620',in:(x,y)=>flame(x,y,1),at:(x,y)=>flame(x*1.9,(y-.36)*1.75,1)?flame(x*3.6,(y-.55)*3.2,1)?3:4:x<-.12?0:x>.3?2:1},
 {c:['#a8e08a','#5cb45e','#35803f','#e4f7c8','#e4f7c8','#e4f7c8'],e:'#1f4f2c',in:(x,y)=>{const a=(x-y)*.707,b=(x+y)*.707;return Math.abs(b)<.56*(1-((a+.05)/1.02)**2)&&Math.abs(a+.05)<1.02||a<-.8&&a>-1.14&&Math.abs(b)<.07},at:(x,y)=>{const a=(x-y)*.707,b=(x+y)*.707;return Math.abs(b)<.045&&a<.72?3:Math.abs((a-Math.abs(b)*.8+2)%.36-.18)<.045&&a<.66&&a>-.72?b<0?0:2:b<0?0:1}}];
function flame(x,y){if(y<-.92||y>.9)return false;if(y>.22)return x*x/.45+(y-.22)**2/.46<1;const u=(y+.92)/1.14,m=.2*Math.sin(u*3.1)*(1-u);return x>m-.67*u**1.15&&x<m+.67*u**.95||x>-.67&&x<-.2&&y>-.5+Math.abs(x+.54)*(x<-.54?1.6:1.3)}
const badgePics=[],badgePic=i=>badgePics[i]??=BADGE_ART[i]&&layer(BADGE_N,BADGE_N,c=>{const b=BADGE_ART[i],N=BADGE_N,q=v=>(v+.5)/N*2.1-1.05,on=(a,d)=>a>=0&&d>=0&&a<N&&d<N&&b.in(q(a),q(d)),p=(f,a,d)=>{c.fillStyle=f;c.fillRect(a,d,1,1)};
 for(let d=0;d<N;d++)for(let a=0;a<N;a++){const near=[[1,0],[-1,0],[0,1],[0,-1]];if(!on(a,d)){if(near.some(([u,v])=>on(a+u,d+v)))p('#241f3a',a,d);continue}
  if(near.some(([u,v])=>!on(a+u,d+v)))p(b.e,a,d);else{const t=b.at(q(a),q(d));p(typeof t==='string'?t:b.c[t],a,d)}}});
const badgeURL=i=>badgePic(i)?.toDataURL()||'';
