// Réglages : un interrupteur pour deux choix, une ligne avec un curseur pour trois, une liste d'interrupteurs au-delà
/* k : réglage dans S (data-k), m : valeur ou défi (data-m) */
const toggleRow=(k,t,on,d,m)=>`<button class="opt" role="switch" aria-checked="${!!on}" data-k="${k}"${m===undefined?'':` data-m="${m}"`}><span><b>${t}</b>${d?`<small>${d}</small>`:''}</span><i class="sw"></i></button>`;
// v : valeurs dans l'ordre de la ligne. def : valeur par défaut. d : explication sous la ligne
const SLIDERS={
 rand:{t:'Créatures sauvages',o:['Normal','Par zone','Partout'],v:[false,'zones',true],def:false,d:v=>v==='zones'?'Aléatoire par zone : chaque zone tire sa propre liste au début de la partie, et les 151 sont toutes quelque part. Les équipes des dresseurs changent aussi.':v?'Aléatoire partout : les 151 créatures peuvent apparaître n’importe où. Les équipes des dresseurs changent aussi.':'Chaque créature vit dans ses zones habituelles.'},
 orient:{t:'Orientation',o:['Portrait','Automatique','Paysage'],v:['port','auto','land'],def:'auto'},
 view:{t:'Vue de la carte',o:['Proche','Normale','Large'],v:[0,1,2],def:1}};
const slideAt=(k,st)=>{const s=SLIDERS[k];return Math.max(0,s.v.indexOf(st[k]??s.def))};
const slideRow=(k,st)=>{const s=SLIDERS[k],i=slideAt(k,st);return`<div class="opt line" data-line="${k}" style="--i:${i};--n:${s.o.length-1}"><b>${s.t}</b><div class="track"><i></i>${s.o.map((_,j)=>`<u style="--j:${j}"></u>`).join('')}<input type="range" min="0" max="${s.o.length-1}" step="1" value="${i}" aria-label="${s.t}" aria-valuetext="${s.o[i]}"></div><div class="marks">${s.o.map((n,j)=>`<button data-stop="${j}" aria-pressed="${i===j}" tabindex="-1">${n}</button>`).join('')}</div>${s.d?`<small>${s.d(s.v[i])}</small>`:''}</div>`};
// Déplace le curseur sans redessiner la page : le doigt ne lâche pas la ligne
function slideShow(row,i){const s=SLIDERS[row.dataset.line],r=row.querySelector('input');row.style.setProperty('--i',i);r.value=i;r.setAttribute('aria-valuetext',s.o[i]);row.querySelectorAll('[data-stop]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));if(s.d)row.querySelector('small').textContent=s.d(s.v[i])}
// box : conteneur, st : objet réglé (la partie, ou les choix d'une nouvelle partie), done : après chaque changement
function sliders(box,st,done){const put=(row,i)=>{const k=row.dataset.line,v=SLIDERS[k].v[i],o=st();slideShow(row,i);if((o[k]??SLIDERS[k].def)===v)return;o[k]=v;sfx('onglet');done?.(k,v)};
 box.addEventListener('input',e=>{const row=e.target.closest('[data-line]');if(row)slideShow(row,+e.target.value)});
 box.addEventListener('change',e=>{const row=e.target.closest('[data-line]');if(row)put(row,+e.target.value)});
 box.addEventListener('click',e=>{const b=e.target.closest('[data-stop]');if(!b)return;e.stopPropagation();put(b.closest('[data-line]'),+b.dataset.stop)},true)}
const applySlide=(k)=>{if(k==='orient')lockOrient();else if(k==='view')size();save()};
const SWITCHES={snd:['Son'],music:['Musique'],sky:['Jour, nuit et météo'],roam:['Créatures visibles','Elles se promènent dans les hautes herbes. Touche-les pour les combattre.'],quick:['Combats rapides','Animations raccourcies.'],shift:['Proposer de changer de créature','Après un K.O. adverse, contre un dresseur.'],fine:['Images détaillées','Pour les créatures.'],hud:['Infos à l’écran']};
const switches=(...l)=>l.map(k=>toggleRow(k,SWITCHES[k][0],S[k],SWITCHES[k][1])).join('');
const seasonRows=()=>`<details class="opt list"><summary><span><b>Saison</b><small id="seasonnow">${seasonText()}</small></span></summary>${SEASON_LIST.map((v,i)=>toggleRow('season',v==='auto'?'Calendrier du jeu':v==='date'?'Date du téléphone':v==='off'?'Décor d’origine':SEASONS[v],(S.season??'auto')===v,'',i)).join('')}</details>`;
const modeRows=st=>slideRow('rand',st)+toggleRow('mode','Nuzlocke',st.nuz,'K.O. définitif, une seule capture par zone, et la partie s’arrête si toute l’équipe tombe.','nuz');
// Un interrupteur touché. Renvoie vrai si c'en était un
function flip(b){const k=b.dataset.k;if(b.getAttribute('role')!=='switch')return false;if(seedLocked(k==='mode'?b.dataset.m:k))return true;sfx('onglet');
 if(k==='season'){S.season=SEASON_LIST[+b.dataset.m];b.parentNode.querySelectorAll('[role=switch]').forEach(x=>x.setAttribute('aria-checked',x===b));$('seasonnow').textContent=seasonText()}
 else{const key=k==='mode'?b.dataset.m:k;S[key]=!S[key];b.setAttribute('aria-checked',S[key])}
 save();return true}
