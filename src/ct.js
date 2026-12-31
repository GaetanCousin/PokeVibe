// CT et CS : des attaques à enseigner. Elles servent autant de fois qu'on veut
/* CT01 à CT50 et CS01 à CS05 : attaque et espèces compatibles dans MACHINES (src/donnees.js). Ici : d'où elles viennent.
   at : [zone, x, y] d'un trésor, ou : provenance, p : prix au grand magasin, need : badges, jet : jetons au Casino. CT51 à CT56 : bonus du jeu, to = types qui l'apprennent */
const CT_FROM={
 ct01:{p:3000,at:['mont2',3,20]},ct02:{p:2000,need:2},ct03:{at:['tour2',1,11]},ct04:{at:['r4',2,19]},ct05:{p:3000,at:['finale',3,4]},ct06:{ou:'Koga, arène de Parmanie'},ct07:{p:2000,need:2},ct08:{at:['oceane1',1,10]},ct09:{p:3000,at:['tour1',1,10]},ct10:{at:['repaire1',8,3]},
 ct11:{ou:'Ondine, arène d’Azuria'},ct12:{at:['mont1',3,16]},ct13:{p:9000,need:4},ct14:{at:['ruine',20,17]},ct15:{jet:3500},ct16:{at:['cote',8,9]},ct17:{p:3000,at:['finale',20,13]},ct18:{p:1000,need:2},ct19:{at:['r25',33,19]},ct20:{at:['r15',2,2]},
 ct21:{ou:'Erika, arène de Céladopole'},ct22:{at:['ruine',3,16]},ct23:{jet:1200},ct24:{ou:'Major Bob, arène de Carmin sur Mer'},ct25:{at:['centrale',20,21]},ct26:{at:['tour2',13,11]},ct27:{ou:'Giovanni, arène de Jadielle'},ct28:{at:['v3',2,23]},ct29:{at:['v4',31,29]},ct30:{at:['r9',2,18]},
 ct31:{at:['v4',2,29]},ct32:{p:1000,need:2},ct33:{p:1000,at:['centrale',3,4]},ct34:{ou:'Pierre, arène d’Argenta'},ct35:{at:['volcan',25,22]},ct36:{at:['tour3',13,11]},ct37:{p:2000,need:2},ct38:{ou:'Auguste, arène de Cramois’Île'},ct39:{at:['cote',8,25]},ct40:{at:['parc',27,2]},
 ct41:{at:['v6',33,25]},ct42:{at:['v1',25,2]},ct43:{at:['finale',3,16]},ct44:{at:['oceane2',1,7]},ct45:{at:['cap',7,3]},ct46:{ou:'Morgane, arène de Safrania'},ct47:{at:['finale',20,17]},ct48:{p:6000,need:3},ct49:{p:6000,need:3},ct50:{jet:1800},
 ct51:{k:'rock-tomb',to:'RSCDA',at:['r3',2,19]},ct52:{k:'brick-break',to:'CNRSE',at:['r9',23,19]},ct53:{k:'aerial-ace',to:'VBNC',at:['r6',6,25]},ct54:{k:'shadow-ball',to:'HYPNM',at:['r8',2,19]},ct55:{k:'will-o-wisp',to:'FH',at:['ruine',9,21]},ct56:{k:'flamethrower',to:'FDN',p:9000,need:4}};
// CS : f = drapeau de S.f. Leur pouvoir sur la carte marche dès qu'on les reçoit, sans les enseigner
const CS_LIST=[{k:'cut',f:'secateur',d:'Taille les arbustes qui barrent un passage.',ou:'Capitaine de L’Océane'},{k:'fly',f:'vol',d:'Depuis la carte, t’emmène dans une ville déjà visitée.',ou:'Route 16'},{k:'surf',f:'surf',d:'Avance vers l’eau pour partir en mer.',ou:'Gardienne du Parc Safari'},{k:'strength',f:'force',d:'Pousse les gros rochers des grottes.',ou:'Gardienne du Parc Safari'},{k:'flash',f:'flash',d:'Éclaire les grottes sombres.',ou:'Assistant du Prof. Chen, Route 2'}];
const NO_CT=[10,11,13,14,129,132]; // trop simples pour une CT bonus
const CT_KEYS=Object.keys(CT_FROM),CS_KEYS=CS_LIST.map((c,i)=>'cs0'+(i+1)),GYM_CT=['ct34','ct11','ct24','ct21','ct06','ct46','ct38','ct27'];
// Espèces compatibles : un bit par numéro
const fitMask=k=>BigInt('0x'+MACHINES[k][1]);
CT_KEYS.forEach((k,i)=>{const c=CT_FROM[k],q=c.k||MACHINES[k][0],m=MOVES[q],z=c.at&&ZONES[c.at[0]].name;ITEM[k]={n:`${k.toUpperCase()} · ${m.n}`,p:'CT',d:moveInfo(q),ct:q,to:c.to,fit:c.to?0n:fitMask(k),ou:[z,c.ou,c.p&&'Grand magasin de Céladopole',c.jet&&'Casino de Céladopole'].filter(Boolean).join(', ou '),jet:c.jet,big:1,need:c.need,art:['ct',TYPES[m.t][1],'#e8e2d2'],...c.p&&{price:c.p}}});
CS_KEYS.forEach((k,i)=>{const c=CS_LIST[i],m=MOVES[c.k];ITEM[k]={n:`${k.toUpperCase()} · ${m.n}`,p:'CS',d:c.d,ct:c.k,cs:c.f,fit:fitMask(k),ou:c.ou,big:1,art:['ct',TYPES[m.t][1],'#ffdc6a']}});
const hasCT=k=>ITEM[k].cs?!!S.f[ITEM[k].cs]:S.bag[k]>0;
const canLearn=(id,k)=>{const c=dex(id),m=ITEM[k];return m.to?!NO_CT.includes(c.id)&&(c.ts.some(t=>[...m.to].some(l=>TYPE_KEY[l]===t))||c.learn.some(e=>e[1]===m.ct)):!!(m.fit>>BigInt(c.id)&1n)};
const ctFits=(k,c)=>!c.dead&&canLearn(c.id,k)&&!c.mv.includes(ITEM[k].ct);
const ctNote=(k,c)=>c.mv.includes(ITEM[k].ct)?'La connaît déjà':canLearn(c.id,k)?'Compatible':'Incompatible';
// Rayon CT/CS du sac
function ctTab(row){const own=[...CS_KEYS,...CT_KEYS].filter(hasCT),miss=[...CS_KEYS,...CT_KEYS].filter(k=>!hasCT(k));
 return`<p class="tip">Une CT ou une CS sert autant de fois que tu veux. ${own.length} sur ${CT_KEYS.length+CS_KEYS.length} trouvées.</p>${own.length?`<ul>${own.map(row).join('')}</ul>`:'<p class="empty">Aucune pour l’instant. Les champions d’arène en offrent, et d’autres traînent sur les routes.</p>'}${miss.length?`<details class="opt list"><summary><span><b>Où trouver les autres</b><small>${miss.length} à découvrir</small></span></summary><ul class="where">${miss.map(k=>`<li><b>${ITEM[k].n}</b><small>${ITEM[k].ou}</small></li>`).join('')}</ul></details>`:''}`}
async function teach(i,k){const c=S.team[i],m=ITEM[k].ct,n=dex(c.id).n;if(!hasCT(k)||!ctFits(k,c))return;let note=`${n} apprend ${MOVES[m].n} !`;
 if(c.mv.length<4){c.mv.push(m);c.pp.push(c.left?.[m]??maxPP(c,m))}
 else{const j=await learnScene(c,m);if(j===null)return sheet('bag',`${n} garde ses attaques.`);note=`${n} oublie ${MOVES[c.mv[j]].n} et apprend ${MOVES[m].n} !`;swapMove(c,j,m)}
 son('attaque',780,.15);save();const y=$('body').scrollTop;sheet('bag',note);$('body').scrollTop=y}
// Champion battu : sa CT. Les parties commencées avant les CT la reçoivent au chargement
const gymCT=i=>{S.bag[GYM_CT[i]]=1;return`Tu reçois la ${ITEM[GYM_CT[i]].n} !`};
/* Vol : villes visitées dans S.vis, atterrissage devant le Centre de soins */
const seenTowns=s=>{const v=s.vis??={village:1},add=z=>{const t=ZONES[z]&&(ZONES[z].kind==='town'?z:null);if(t)v[t]=1};s.badges.forEach(i=>add(GYMS[i].town));if(s.badges.length){add('v1');add('v2')}add(s.z);if(s.heal)add(spotOf(s.heal.z));if(s.f.flute)add('lav');if(s.f.ligue)add('plateau')};
const landing=z=>{const b=ZONES[z].build?.find(b=>b.soin);return b?{z,x:b.door[0],y:b.door[1]+1,d:0}:{z,x:18,y:17,d:0}};
const canFly=z=>S.f.vol&&ZONES[z].kind==='town'&&S.vis?.[z]&&S.z!==z&&outdoor(S.z)&&S.z!=='parc'&&!S.saf;
// Vol : l'oiseau emporte le héros, puis le dépose. FLYING : { t : début, down : atterrissage }
let FLYING=null;
const birdPic=()=>{const m=OISEAU[S.hero];return m&&inSheet(m)?cut({...m,clear:'#ff7f27'}):null};
function drawBird(px,py){const im=birdPic();if(!im)return;const u=Math.min(1,(performance.now()-FLYING.t)/650),k=FLYING.down?1-u:u,e=k*k;cx.imageSmoothingEnabled=false;cx.fillStyle=`rgba(30,40,50,${.25*(1-k)})`;cx.beginPath();cx.ellipse(px+16,py+28,16*(1-k*.5),5,0,0,7);cx.fill();cx.save();cx.translate(px+16,py-16-e*420);if(FLYING.down)cx.scale(-1,1);cx.drawImage(im,-64-e*60,-64+Math.sin(performance.now()/70)*3,128,128);cx.restore()}
async function fly(z){if(!canFly(z))return;closeMenu();if(!sfx('fuite'))beep(700,.2);const show=!still()&&!window.FAST&&birdPic()&&openAir();mode='talk';held=null;if(show){FLYING={t:performance.now()};await sleep(650)}travel({...landing(z),mute:1});if(show){FLYING={t:performance.now(),down:1};await sleep(650)}FLYING=null;mode='world'}
for(const k of CT_KEYS)if(CT_FROM[k].at){const[z,x,y]=CT_FROM[k].at;(ZONES[z].thing??=[]).push(chest('w'+k,x,y,k,1))}
// Objets rares : bonbons, PP, soins de statut
for(const[z,x,y,it,q]of[['foret',4,24,'antidote',2],['foret',25,27,'antipara',2],['mont1',20,17,'bonbon',1],['mont2',20,17,'corde',1],['r11',2,2,'huile',1],['tunnel',20,21,'elixir',1],['r8',3,19,'reveil',2],['tourpk1',1,3,'corde',1],['tourpk2',1,5,'bonbon',1],['repaire2',13,7,'bonbon',1],['r13',23,6,'ppplus',1],['r14',19,2,'elixir',1],['centrale',3,21,'bonbon',1],['grottes',3,21,'huilemax',1],['ruine',4,6,'bonbon',1],['ch21',4,8,'ppplus',1],['finale',3,21,'elixirmax',1],['finale',20,20,'bonbon',1],['secrete',3,4,'ppplus',1],['secrete',20,17,'potionmax',2],['tour1',13,10,'guerison',1]])if(ZONES[z])ZONES[z].thing=[...(ZONES[z].thing||[]),chest(`o${z}${x}`,x,y,it,q)];
// Pierres Lune au Mont Sélénite
ZONES.mont1.thing.push(chest('wlune1',4,20,'plune',1));ZONES.mont2.thing.push(chest('wlune2',3,4,'plune',1));
