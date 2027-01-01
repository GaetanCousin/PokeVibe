// Écran d'accueil animé : l'illustration de chargement, mise en mouvement par la carte graphique. Sans elle (ou si l'appareil demande moins d'animations), l'image reste fixe.
// Carte « courant », deux moitiés. Première : sens du courant (rouge, vert) et braises (bleu). Seconde : les trois créatures (feu, eau, plante), pour les faire respirer
const ACCUEIL={on:false,gl:null,land:null,t0:0,last:0,e:0,x:0,z:0}; // e : montée des jets, x : explosion (passages.js), z : avance prise par le courant;
{const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}',
 FS=`precision highp float;varying vec2 v;uniform sampler2D I,M;uniform float t,land,e0,x0,z0;uniform vec2 cov,A,B,C,L,K,H,J,N,P;
vec3 one(vec2 p){return texture2D(M,land>.5?vec2(p.x,p.y*.5):vec2(p.x*.5,p.y)).rgb;}
vec3 two(vec2 p){return texture2D(M,land>.5?vec2(p.x,p.y*.5+.5):vec2(p.x*.5+.5,p.y)).rgb;}
// Jet d'attaque : lueur autour du segment a-b, parcourue d'ondes vers le choc
vec2 jet(vec2 p,vec2 a,vec2 b,vec2 R,float w){vec2 d=(b-a)*R,q=(p-a)*R;float k=clamp(dot(q,d)/dot(d,d),0.,1.),l=length(q-d*k);return vec2(exp(-l*l/(w*w)),exp(-l*l/(w*w*.12)))*(.78+.22*sin(k*38.-t*34.))*smoothstep(-.02,.24,k);}
float hash(float n){return fract(sin(n*91.7)*4375.5);}
void main(){vec2 p=vec2(v.x-.5,.5-v.y)*cov/(1.012+.008*sin(t*.21))+.5;float r=land>.5?2.1667:.46154,u=land>.5?.4615:1.;p=H+(p-H)*(1.-.1*e0*e0-.22*x0)+vec2(sin(t*91.),cos(t*77.))*vec2(1.,r)*.0035*u*e0*e0; // r : largeur/hauteur de l'image, u : largeur du dessin
 vec3 b=two(p);vec2 d=vec2(0.);
 float s=sin(t*1.5),k=clamp(abs(p.x-A.x)/(.3*u)-.25,0.,1.); // créature de feu : elle plane et bat des ailes
 d+=b.r*u*vec2(.002*sin(t*.75),(.007*s+.018*k*k*sin(t*1.5-.7)*smoothstep(A.y+.03,A.y-.05,p.y))*r);
 d+=b.g*(p-B)*vec2(.016,.012)*sin(t*1.15+1.);
 d+=b.b*(p-C)*vec2(.012,.022)*sin(t*1.3+2.4);
 p-=d;vec3 m=one(p);vec2 f=(m.rg-.502)*2.;f*=step(.02,length(f));f*=u*vec2(1.,r)*.055*(1.+e0*.8);
 float q=t*.62+z0+.25*sin(p.x*9.+p.y*7.),x=fract(q),y=fract(q+.5);
 vec3 c=mix(texture2D(I,p-f*(x-.5)).rgb,texture2D(I,p-f*(y-.5)).rgb,abs(2.*x-1.));
 float n=.5+.5*sin(t*7.+p.y*40.)*sin(t*4.3+p.x*31.);c+=c*m.b*(.2*n-.1);
 vec2 h=(p-(land>.5?vec2(.49,.475):vec2(.476,.446)))*vec2(r,1.);float g=dot(h,h);c+=vec3(1.,.93,.75)*exp(-g*(land>.5?55.:160.))*(.05+.06*sin(t*5.1)+.04*sin(t*11.7)); // choc des trois attaques
 float w=floor(t/5.5),z=fract(t/5.5)*5.5,e=z<.5&&hash(w)>.35?exp(-z*9.)+.6*exp(-abs(z-.16)*30.):0.;c+=vec3(.55,.65,1.)*e*.16*smoothstep(.55,.0,p.y); // éclair au loin
 vec2 o=abs(p-L)/K;if(max(o.x,o.y)<1.){float j=smoothstep(.55,.8,c.r)*smoothstep(.4,.6,c.g)*smoothstep(.55,.25,c.b),i=(p.x-L.x)/K.x+(p.y-L.y)/K.y*.25-(fract(t/6.)*7.-2.);c+=vec3(1.,.95,.75)*j*(.6*exp(-i*i*40.)+.05+.05*sin(t*2.));} // reflet qui passe sur les lettres du logo
 if(e0>0.){vec2 R=vec2(r,1.),v2=(p-H)*R;float W=(land>.5?.034:.019)*(.6+1.7*e0),l=length(v2),s2=land>.5?1.:.55,a2=atan(v2.y,v2.x+.00001);
  c*=1.-.45*e0*smoothstep(.05,.5,l/s2);vec2 j1=jet(p,J,H,R,W),j2=jet(p,N,H,R,W),j3=jet(p,P,H,R,W);
  c+=e0*1.25*(vec3(1.,.45,.1)*j1.x+vec3(.25,.65,1.)*j2.x+vec3(.35,1.,.25)*j3.x)+e0*e0*.8*vec3(1.)*(j1.y+j2.y+j3.y);
  float y2=pow(.5+.5*sin(a2*7.+t*2.1)*sin(a2*11.-t*3.3),4.);c+=vec3(1.,.96,.84)*y2*e0*e0*1.1*exp(-l/s2*2.6);
  c+=vec3(1.,.97,.88)*(exp(-l*l/(s2*s2)*mix(420.,60.,e0*e0))*(.5+.9*e0));
  float g2=(l/s2-x0*1.9)*9.;c+=x0*(1.-x0*.4)*vec3(1.,.98,.9)*1.5*exp(-g2*g2);c=mix(c,vec3(1.),x0>0.?smoothstep(.25,-.15,l/s2-x0*1.75):0.);}
 gl_FragColor=vec4(c,1.);}`,
 // Braises, gouttes et pollen : leur trajet se déduit du temps, rien n'est recalculé par le jeu
 PV=`attribute vec4 a;uniform float t,land,px;uniform vec2 cov;varying vec4 c;void main(){float l=fract(t*(.05+.07*a.z)+a.w),k=a.z*6.28;vec2 p;
 if(a.y<.45){p=vec2(a.x*.52,.62-l*.6);p.x+=.03*sin(k+t*1.1+l*7.);c=vec4(1.,.55+.3*a.z,.2,1.);}
 else if(a.y<.72){p=vec2(.56+a.x*.44,.2+l*.42+l*l*.1);c=vec4(.7,.92,1.,.75);}
 else{p=vec2(a.x+.05*sin(k+t*.6),.95-l*.4);c=vec4(.75,1.,.4,.8);}
 c.a*=sin(l*3.14)*(.6+.4*sin(t*5.+k*9.));vec2 q=(p-.5)/cov*2.;gl_Position=vec4(q.x,-q.y,0.,1.);gl_PointSize=px*(3.+7.*a.z*a.z);}`,
 PF='precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(smoothstep(1.,0.,d)*.5+smoothstep(.45,.1,d))*c.a;gl_FragColor=vec4(c.rgb*a,a);}';
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const N=70;
const build=gl=>{const prog=(v,f)=>{const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
  gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return new Proxy({p},{get:(o,k)=>k in o?o[k]:o[k]=gl.getUniformLocation(p,k)})};
 const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);return b};
 ACCUEIL.a=prog(VS,FS);ACCUEIL.b=prog(PV,PF);ACCUEIL.q=buf([-1,-1,1,-1,-1,1,1,1]);ACCUEIL.d=buf(Array.from({length:N*4},Math.random));gl.enableVertexAttribArray(0);ACCUEIL.tex=[0,1].map(()=>gl.createTexture())}
// Images de l'orientation en cours
const dress=async land=>{ACCUEIL.land=land;const k=land?'paysage':'portrait',l=await Promise.all([load(`icons/charge-${k}.jpg?v=${land?2:3}`),load(`icons/courant-${k}.png?v=2`)]);if(ACCUEIL.land!==land)return;const gl=ACCUEIL.gl;
 l.forEach((im,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,ACCUEIL.tex[i]);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);
  for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b)});ACCUEIL.ratio=l[0].width/l[0].height;ACCUEIL.on=true}
const cvs=$('homecv');
const frame=now=>{if($('title').hidden){ACCUEIL.on=false;ACCUEIL.gl?.getExtension('WEBGL_lose_context')?.loseContext();cvs.remove();return} // la partie est lancée : on rend la mémoire
 requestAnimationFrame(frame);if(!ACCUEIL.gl||document.hidden||now-ACCUEIL.last<15)return;ACCUEIL.z+=Math.min(.05,(now-ACCUEIL.last)/1000)*ACCUEIL.e*2.4;ACCUEIL.last=now;
 const gl=ACCUEIL.gl,W=cvs.offsetWidth,H=cvs.offsetHeight,land=W>H;if(!W)return;if(land!==ACCUEIL.land){ACCUEIL.on=false;cvs.classList.remove('on');dress(land).catch(()=>{});return}if(!ACCUEIL.on)return;
 const d=Math.min(devicePixelRatio||1,2),w=Math.round(W*d),h=Math.round(H*d);if(cvs.width!==w||cvs.height!==h){cvs.width=w;cvs.height=h}gl.viewport(0,0,w,h);
 const t=(now-ACCUEIL.t0)/1000,q=w/h/ACCUEIL.ratio,cov=q>1?[1,1/q]:[q,1],set=o=>{gl.useProgram(o.p);gl.uniform1f(o.t,t);gl.uniform1f(o.land,land?1:0);gl.uniform2f(o.cov,...cov)};
 gl.disable(gl.BLEND);set(ACCUEIL.a);gl.uniform1i(ACCUEIL.a.I,0);gl.uniform1i(ACCUEIL.a.M,1);gl.uniform1f(ACCUEIL.a.e0,ACCUEIL.e);gl.uniform1f(ACCUEIL.a.x0,ACCUEIL.x);gl.uniform1f(ACCUEIL.a.z0,ACCUEIL.z);for(const[k,v]of Object.entries(land?{A:[.285,.33],B:[.713,.582],C:[.387,.973],L:[.501,.134],K:[.15,.125],H:[.49,.478],J:[.348,.315],N:[.638,.497],P:[.39,.668]}:{A:[.255,.31],B:[.83,.585],C:[.33,.745],L:[.508,.158],K:[.33,.06],H:[.478,.438],J:[.362,.3],N:[.648,.4436],P:[.324,.556]}))gl.uniform2f(ACCUEIL.a[k],...v);
 gl.bindBuffer(gl.ARRAY_BUFFER,ACCUEIL.q);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);set(ACCUEIL.b);gl.uniform1f(ACCUEIL.b.px,d);gl.bindBuffer(gl.ARRAY_BUFFER,ACCUEIL.d);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.drawArrays(gl.POINTS,0,N);cvs.classList.add('on')}
const wake=()=>{ACCUEIL.on=false;ACCUEIL.land=null;try{ACCUEIL.gl=cvs.getContext('webgl',{alpha:false,antialias:false,depth:false});if(ACCUEIL.gl)build(ACCUEIL.gl)}catch(e){console.warn(e);ACCUEIL.gl=null}};
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){wake();if(ACCUEIL.gl){ACCUEIL.t0=performance.now();requestAnimationFrame(frame)}
 cvs.addEventListener('webglcontextlost',e=>{e.preventDefault();ACCUEIL.gl=null;cvs.classList.remove('on')});cvs.addEventListener('webglcontextrestored',wake)}}
