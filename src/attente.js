// Attente : une Ball qui tourne sur elle-même, partout où l'interface charge quelque chose
const ballWait=(t='Chargement…',cls='')=>`<div class="wait ${cls}" role="status">${sacURL('balle')?`<img alt="" src="${sacURL('balle')}">`:'<i></i>'}<span>${t}</span></div>`;
// Appelle fn quand la planche k est prête ou introuvable
const whenSheet=(k,fn)=>{wantSheet(k);const go=()=>SHEET[k]||SHEET_ERR[k]?fn():setTimeout(go,80);go()};
// Laisse la Ball s'afficher avant un calcul qui bloque l'écran un instant
const afterPaint=fn=>requestAnimationFrame(()=>setTimeout(fn,30));
