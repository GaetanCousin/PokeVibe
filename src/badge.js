// Badge gagné : il surgit au premier plan, tourne sur lui-même, brille, puis s'efface. Un appui passe la scène
const badgeShow=i=>new Promise(done=>{son('badge',880,.3);if(window.FAST)return done();
 const g=GYMS[i],el=$('badgefx'),url=badgeURL(i),calm=still(),was=mode,k=Math.sqrt(boost());mode='talk';talk=null;held=null;
 // Plusieurs tranches empilées donnent son épaisseur au badge
 const face=url?[-3,-2,-1,0,1,2,3].map(z=>`<img alt="" src="${url}" style="transform:translateZ(${z*2}px)${Math.abs(z)<3?';filter:brightness(.45)':''}">`).join(''):medal(g,true);
 el.innerHTML=`<i class="rays"></i><i class="flash"></i><div class="coin">${face}</div>${calm?'':Array.from({length:14},(_,n)=>`<i class="spark" style="--a:${n*25.7}deg;--r:${90+n*37%70}px;--w:${.5+n%5*.13}s"></i>`).join('')}<p role="status">Badge ${g.b}</p>`;
 el.style.setProperty('--tone',g.c);el.style.setProperty('--k',1/k);el.classList.toggle('calm',calm);el.hidden=false;
 const t0=performance.now(),end=()=>{clearTimeout(w);el.onclick=null;removeEventListener('keydown',skip,true);el.hidden=true;el.innerHTML='';mode=was;done()},skip=e=>{e.preventDefault?.();e.stopPropagation?.();if(performance.now()-t0>500)end()},w=setTimeout(end,(calm?1800:4600)/k);
 el.onclick=skip;addEventListener('keydown',skip,true)});
