// Affichage permanent : lieu, heure et météo à gauche, équipe et bourse à droite, action possible sous le bouton A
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
const TABS={team:['Équipe',['..xx.xx..','..xx.xx..','xx.....xx','xx.xxx.xx','..xxxxx..','.xxxxxxx.','.xxxxxxx.','..xx.xx..']],bag:['Sac',['...xxx...','..x...x..','.xxxxxxx.','.xxxxxxx.','xxx.x.xxx','xxxxxxxxx','xxxxxxxxx','.xxxxxxx.']],dex:['Carnet',['.xxxxxxx.','.x.....x.','.x.xxx.x.','.x.....x.','.x.xxx.x.','.x.....x.','.xxxxxxx.','.xxxxxxx.']],badges:['Badges',['...xxx...','..xxxxx..','.xxx.xxx.','.xx...xx.','.xxx.xxx.','..xxxxx..','...xxx...','....x....']],opt:['Options',['.xx......','xxxxxxxxx','.xx......','......xx.','xxxxxxxxx','......xx.','..xx.....','xxxxxxxxx']]};
const glyphURL={},glyph=k=>glyphURL[k]??=pixIcon(GLYPH[k]);
const hpTone=p=>p>.5?'#3f9f62':p>.22?'#e0a21d':'#d8483d';
// Jauge de l'équipe : une barre par place, remplie selon les PV
const pips=()=>Array.from({length:6},(_,i)=>{const c=S.team[i];if(!c)return'<i class="none"></i>';const p=Math.max(0,c.hp)/maxHp(c);return p?`<i class="${c.st?'ill':''}"><u style="height:${Math.max(12,p*100)}%;background:${hpTone(p)}"></u></i>`:'<i class="ko"></i>'}).join('');
// Ce que fera le bouton A face à la case devant le joueur
function aimText(){const[a,b]=DIR[S.d],x=S.x+a,y=S.y+b,o=thingAt(x,y),n=NPC.find(n=>n.x===x&&n.y===y)||o?.over&&NPC.find(n=>n.y===y+b&&Math.abs(n.x-x)<2);if(n)return n.tr&&!S.f[n.tr]||n.gym!==undefined&&(!S.badges.includes(n.gym)||canRematch(n.gym))||n.act==='etage'&&!S.tw?.ok||n.l4!==undefined?'Défier':n.k==='bete'?'Caresser':n.shop?'Acheter':n.quest&&questMark(n)==='?'?'Rendre':n.k==='soin'?'Soigner':'Parler';
 if(o)return o.k==='starter'?S.f.start?'Regarder':'Choisir':o.k==='sign'||o.k==='barrier'?'Lire':o.rest?'Dormir':o.k==='chest'?'Prendre':o.k==='cut'?'Tailler':o.k==='boss'?o.sleep?'Réveiller':'Défier':o.t?'Regarder':'';
 if(BUILD.some(b=>b.door[0]===x&&b.door[1]===y))return'Entrer';return map[y]?.[x]==='w'&&WILD[S.z]?.water?'Pêcher':''}
let hudKey='',hudToast=0;
function hudTick(){const on=S&&S.hud!==false&&(mode==='world'||mode==='talk')&&!B&&!document.body.classList.contains('fight');$('hud').hidden=!on;$('aim').textContent=mode==='world'&&S?aimText():mode==='talk'?'Suite':'';$('a').classList.toggle('ready',!!$('aim').textContent);if(!on)return;
 const w=openAir()&&S.sky!==false?weatherOf(ZONE.id):null,ph=phase(),ic=ZONE.kind==='cave'?'grotte':!openAir()?'toit':w!=='clair'&&w?w:ph==='Nuit'?'nuit':ph==='Jour'?'jour':'aube',cap=S.nuz&&WILD[S.z]?S.zones[S.z]?' · capture faite':' · capture possible':'';
 const key=[ZONE.id,clockText(),ic,cap,seasonAt(),S.money,goal().t,S.team.map(c=>[c.hp,maxHp(c),c.st])].join();if(key!==hudKey){hudKey=key;$('hudi').src=glyph(ic);$('hudn').textContent=ZONE.name;$('hudc').textContent=clockText()+(!cap&&seasonAt()>=0?' · '+SEASONS[seasonAt()]:'')+(w&&w!=='clair'?' · '+WEATHER[w]:'')+cap;$('hudp').innerHTML=pips();$('hudm').textContent=coins(S.money);$('hudg').textContent=goal().t}
 if(toast!==hudToast){hudToast=toast;const z=$('hudz');z.classList.remove('new');void z.offsetWidth;z.classList.add('new')}}
setInterval(()=>{if(S){hudTick();if(document.body.classList.contains('turbo')!==!!S.turbo)turboView()}},120);
$('hudg').onclick=()=>{$('hudg').blur();if(mode!=='world'||mv)return;const z=goal().z;menu('bag');mapSheet();if(z&&ZONES[z]?.g)spot(z)};
// Raccourcis : le lieu ouvre la Carte Région, l'équipe ouvre l'onglet Équipe
$('hudz').onclick=()=>{$('hudz').blur();if(mode!=='world'||mv)return;menu('bag');mapSheet()};
$('hudt').onclick=()=>{$('hudt').blur();menu('team')};
// Onglets du menu : icône et nom
document.querySelectorAll('nav [data-t]').forEach(b=>{const[n,g]=TABS[b.dataset.t];b.innerHTML=`<img alt="" src="${pixIcon(g,'#241f3a')}">${n}`;b.removeAttribute('style')});
// En combat : ce que le ciel change
const FIELD={pluie:['Pluie','Eau ↑ · Feu ↓'],orage:['Orage','Eau, Électrik ↑ · Feu ↓'],neige:['Neige','Glace ↑'],cendres:['Cendres','Feu ↑ · Plante ↓'],brume:['Brume','Précision ↓']};
function skyChip(){const f=$('field'),s=B?.sky,w=s&&FIELD[s.w],n=s?.night;f.hidden=!w&&!n;if(f.hidden)return;f.innerHTML=`<img alt="" src="${glyph(w?s.w:'nuit')}"><span><b>${[w?.[0],n&&'Nuit'].filter(Boolean).join(', ')}</b><small>${[w?.[1],n&&'Spectre, Ténèbres ↑'].filter(Boolean).join(' · ')}</small></span>`}
