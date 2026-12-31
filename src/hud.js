// Affichage permanent : lieu, heure et météo à gauche, équipe et bourse à droite, action possible sur le bouton d'action
// Petites icônes en pixels : une lettre par couleur, un point = vide
const INK={k:'#241f3a',w:'#fff3d9',y:'#ffdc6a',o:'#e08a3c',b:'#5cb0c8',B:'#2f86b8',g:'#a9b6c4',G:'#7b8798',r:'#ee6b62',n:'#8d6549'};
const pixIcon=(rows,tint)=>layer(rows[0].length,rows.length,x=>rows.forEach((l,j)=>[...l].forEach((c,i)=>{if(c!=='.'){x.fillStyle=c==='x'?tint:INK[c];x.fillRect(i,j,1,1)}}))).toDataURL();
const GLYPH={
 jour:['....y....','.y.....y.','...yyy...','..yyyyy..','y.yyyyy.y','..yyyyy..','...yyy...','.y.....y.','....y....'],
 nuit:['...www...','..www....','.www.....','.www.....','.www.....','.wwww...w','..wwwwww.','...wwww..','.........'],
 aube:['....y....','.y.....y.','...ooo...','..ooooo..','y.ooooo.y','rrrrrrrrr','.........','.rrrrrrr.','.........'],
 pluie:['...ggg...','.ggggggg.','ggggggggg','.GGGGGGG.','.........','.b..b..b.','b..b..b..','.b..b..b.','.........'],
 orage:['...ggg...','.GGGGGGG.','GGGGGGGGG','.GGGGGGG.','....yy...','...yy....','..yyyy...','...yy....','..y......'],
 neige:['...ggg...','.ggggggg.','ggggggggg','.........','.w..w..w.','.........','...w..w..','.w....w..','.........'],
 brume:['.........','.ggggggg.','.........','ggggggggg','.........','.ggggggg.','.........','ggggggggg','.........'],
 cendres:['...GGG...','.GGGGGGG.','GGGGGGGGG','.........','.G..o..G.','.........','.o.G..G..','...G.o...','.........'],
 toit:['....r....','...rrr...','..rrrrr..','.rrrrrrr.','rrrrrrrrr','.wwwwwww.','.wwnnnww.','.wwnnnww.','.wwnnnww.'],
 grotte:['...GGG...','..GGGGG..','.GGGGGGG.','.GGkkkGG.','GGkkkkkGG','GGkkkkkGG','GGkkkkkGG','GGkkkkkGG','.........']};
const TABS={team:['Équipe',['..xx.xx..','..xx.xx..','xx.....xx','xx.xxx.xx','..xxxxx..','.xxxxxxx.','.xxxxxxx.','..xx.xx..']],bag:['Objets',['...xxx...','..x...x..','.xxxxxxx.','.xxxxxxx.','xxx.x.xxx','xxxxxxxxx','xxxxxxxxx','.xxxxxxx.']],dex:['Pokédex',['.xxxxxxx.','.x.....x.','.x.xxx.x.','.x.....x.','.x.xxx.x.','.x.....x.','.xxxxxxx.','.xxxxxxx.']],badges:['Badges',['...xxx...','..xxxxx..','.xxx.xxx.','.xx...xx.','.xxx.xxx.','..xxxxx..','...xxx...','....x....']],opt:['Options',['.xx......','xxxxxxxxx','.xx......','......xx.','xxxxxxxxx','......xx.','..xx.....','xxxxxxxxx']]};
const glyphURL={},glyph=k=>glyphURL[k]??=pixIcon(GLYPH[k]);
const hpTone=p=>p>.5?'#3f9f62':p>.22?'#e0a21d':'#d8483d';
// Jauge de l'équipe : une barre par place, remplie selon les PV
const pips=()=>Array.from({length:6},(_,i)=>{const c=S.team[i];if(!c)return'<i class="none"></i>';const p=Math.max(0,c.hp)/maxHp(c);return p?`<i class="${c.st?'ill':''}"><u style="height:${Math.max(12,p*100)}%;background:${hpTone(p)}"></u></i>`:'<i class="ko"></i>'}).join('');
// Ce que fera le bouton d'action face à la case devant le joueur : [verbe, cible, icône]
function aimInfo(){const[a,b]=DIR[S.d],x=S.x+a,y=S.y+b,o=thingAt(x,y),n=NPC.find(n=>n.x===x&&n.y===y)||o?.over&&NPC.find(n=>n.y===y+b&&Math.abs(n.x-x)<2);
 if(n){const foe=n.tr&&!S.f[n.tr]||n.gym!==undefined&&(!S.badges.includes(n.gym)||canRematch(n.gym))||n.act==='etage'&&!S.tw?.ok||n.l4!==undefined,who=n.k==='bete'?dex(n.sp).n:n.n||'';return foe?['Défier',who,'atk']:n.k==='bete'?['Caresser',who,'coeur']:n.shop?['Acheter',who,'piece']:n.quest&&questMark(n)==='?'?['Rendre',who,'quete']:n.k==='soin'?['Soigner',who,'coeur']:['Parler',who,'parler']}
 if(o)return o.k==='starter'?S.f.start?['Regarder','','oeil']:['Choisir',dex(starterIds()[o.i]).n,'main']:o.k==='sign'?['Lire','Panneau','lire']:o.slot?['Jouer','Machine à sous','main']:o.safari?['Entrer','Parc Safari','main']:o.k==='fossil'?['Prendre',FOSSILS[o.fos].n,'main']:o.k==='barrier'?['Lire','Barrière','lire']:o.rest?['Dormir','Lit','coeur']:o.k==='chest'?['Ramasser','Objet','main']:o.k==='cut'?['Tailler','Arbuste','main']:o.k==='boss'?o.sleep?['Réveiller',dex(o.sp).n,'main']:['Défier',dex(o.sp).n,'atk']:o.t?['Regarder','','oeil']:null;
 if(BUILD.some(b=>b.door[0]===x&&b.door[1]===y))return['Entrer','Porte','main'];return map[y]?.[x]==='w'&&WILD[S.z]?.water?['Pêcher','','main']:null}
const aimText=()=>aimInfo()?.[0]||'';
const clockHM=()=>{const h=hourOf();return`${String(Math.floor(h)).padStart(2,'0')}:${String(Math.floor(h%1*60)).padStart(2,'0')}`};
let hudKey='',hudToast=0,aimKey=null;
function aimTick(){const i=mode==='world'&&S?aimInfo():mode==='talk'?['Suite','','parler']:null,k=i?.join('|')??'';if(k!==aimKey){aimKey=k;$('aim').textContent=i?.[0]||'';$('aimw').textContent=i?.[1]||'';$('aimi').src=uiURL(i?.[2]||'main');$('a').classList.toggle('ready',!!i);$('a').setAttribute('aria-label',i?i.slice(0,2).join(' ').trim():'Agir')}
 if(S){if(!shifted)run=!!S.sprint;const on=!!S.sprint,b=$('b');if(b.getAttribute('aria-pressed')!==String(on))b.setAttribute('aria-pressed',on)}}
function hudTick(){aimTick();sacIcons();const on=S&&S.hud!==false&&(mode==='world'||mode==='talk')&&!B&&!document.body.classList.contains('fight');$('hud').hidden=!on;if(!on)return;
 const w=openAir()&&S.sky!==false?weatherOf(ZONE.id):null,ph=phase(),ic=ZONE.kind==='cave'?'grotte':!openAir()?'toit':w!=='clair'&&w?w:ph==='Nuit'?'nuit':ph==='Jour'?'jour':'aube',cap=S.nuz&&WILD[S.z]?S.zones[S.z]?' · capture faite':' · capture possible':'';
 const key=[ZONE.id,clockHM(),dialKey(),ic,cap,S.fold,S.money,goal().t,S.team.map(c=>[c.hp,maxHp(c),c.st])].join();if(key!==hudKey){hudKey=key;$('hudi').src=glyph(ic);$('hudn').textContent=ZONE.name.split(' · ')[0];$('hudn').className=$('hudn').textContent.length>13?'long':'';$('hudc').textContent=clockHM();$('huds').innerHTML=seasonDial();$('hudp').innerHTML=pips();$('hudm').textContent=S.money.toLocaleString('fr-FR');$('hudgt').textContent='Objectif : '+goal().t+cap;$('hud').classList.toggle('fold',!!S.fold);$('hudg').setAttribute('aria-expanded',!S.fold)}
 if(toast!==hudToast){hudToast=toast;const z=$('hudz');z.classList.remove('new');void z.offsetWidth;z.classList.add('new')}}
setInterval(()=>{if(S){hudTick();if(turboView.at!==S.turbo)turboView()}},120);
// Objectif : un appui le replie en pastille, un autre le rouvre
$('hudg').onclick=()=>{$('hudg').blur();S.fold=!S.fold;sfx('onglet');hudTick()};
$('menu').innerHTML=`<img alt="" src="${uiURL('reglage','#FFFDF7')}">`;$('hudo').src=uiURL('piece');$('hudq').src=uiURL('quete');$('b').querySelector('img').src=uiURL('sprint');$('bagb').querySelector('img').src=uiURL('bag');$('gear').innerHTML=`<img alt="" src="${uiURL('reglage')}">`;
// Réglages accessibles pendant un combat
const BOPT=[['snd','Son',['coupé','activé']],['music','Musique',['coupée','activée']],['quick','Combats',['normaux','rapides']],['shift','Changer après un K.O.',['non proposé','proposé']]];
function battleOpts(){$('bopt').innerHTML=BOPT.map(([k,n,v])=>`<button data-k="${k}" aria-pressed="${!!S[k]}">${n} : ${v[+!!S[k]]}</button>`).join('')+`<button data-k="orient">Orientation : ${ORIENTS[S.orient||'auto']}</button>`}
$('gear').onclick=()=>{const o=$('bopt');o.hidden=!o.hidden;$('gear').setAttribute('aria-expanded',!o.hidden);sfx('onglet');if(!o.hidden)battleOpts()};
$('bopt').onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(!k)return;if(k==='orient')nextOrient();else S[k]=!S[k];sfx('onglet');save();battleOpts()};
// Raccourcis : le lieu ouvre la Carte Région, l'équipe ouvre l'onglet Équipe
$('hudz').onclick=()=>{$('hudz').blur();if(mode!=='world'||mv)return;bagTab='cles';menu('bag');mapSheet()};
$('hudt').onclick=()=>{$('hudt').blur();menu('team')};
// Onglets du menu : icône et nom
document.querySelectorAll('nav [data-t]').forEach(b=>{const[n,g]=TABS[b.dataset.t];b.innerHTML=`<img alt="" src="${pixIcon(g,'#1E5B53')}">${n}`;b.removeAttribute('style')});
// En combat : ce que le ciel change
const FIELD={pluie:['Pluie','Eau ↑ · Feu ↓'],orage:['Orage','Eau, Électrik ↑ · Feu ↓'],neige:['Neige','Glace ↑'],cendres:['Cendres','Feu ↑ · Plante ↓'],brume:['Brume','Précision ↓']};
function skyChip(){const f=$('field'),s=B?.sky,w=s&&FIELD[s.w],n=s?.night;f.hidden=!w&&!n;if(f.hidden)return;f.innerHTML=`<img alt="" src="${glyph(w?s.w:'nuit')}"><span><b>${[w?.[0],n&&'Nuit'].filter(Boolean).join(', ')}</b><small>${[w?.[1],n&&'Spectre, Ténèbres ↑'].filter(Boolean).join(' · ')}</small></span>`}
