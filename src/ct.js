// CT et CS : des attaques à enseigner. Elles servent autant de fois qu'on veut
/* k : attaque, to : types qui peuvent l'apprendre (lettres de TYPE_KEY, * = presque tous), où : d'où elle vient, p : prix au grand magasin, need : badges, jet : jetons au Casino */
const CT_LIST=[
 {k:'tombero',to:'RSCDA',ou:'Pierre, arène d’Argenta'},{k:'vibraqua',to:'WID',ou:'Ondine, arène d’Azuria'},{k:'eclat',to:'EYMAH',ou:'Major Bob, arène de Carmin sur Mer'},{k:'gigasang',to:'GB',ou:'Erika, arène de Céladopole'},
 {k:'bombe',to:'PH',ou:'Koga, arène de Parmanie'},{k:'psyko',to:'YMH',ou:'Morgane, arène de Safrania'},{k:'deflag',to:'FD',ou:'Auguste, arène de Cramois’Île'},{k:'seisme',to:'SRCD',ou:'Giovanni, arène de Jadielle'},
 {k:'dard2',to:'BPVG',ou:'Forêt de Jade'},{k:'meteores',to:'*',ou:'Route 3'},{k:'toxine',to:'*',ou:'Mont Sélénite, 2e étage'},{k:'fige',to:'EYMAN',ou:'Route 25'},{k:'casse',to:'CNRSE',ou:'Route 9'},{k:'tunnel',to:'SRPCN',ou:'Grotte, Route 10'},
 {k:'aeropik',to:'VBNC',ou:'Route 6'},{k:'acier',to:'ACRSE',ou:'Route 11'},{k:'griffombre',to:'HNPKS',ou:'Route 8'},{k:'machoire',to:'KNPWDF',ou:'Route 15'},{k:'follet',to:'FHD',ou:'Manoir Pokémon'},{k:'blizzard',to:'IWM',ou:'Îles Écume'},{k:'ciel',to:'EYV',ou:'Centrale'},{k:'colere',to:'D',ou:'Route Victoire'},
 {k:'essor',to:'*',p:3000,need:2},{k:'eboulis',to:'RSCNA',p:5000,need:3},{k:'brasier',to:'FDN',p:8000,need:4},{k:'glacial',to:'IWNMP',p:8000,need:4},{k:'solaire',to:'GFNB',p:8000,need:4},
 {k:'lunaire',to:'MYN',jet:1200},{k:'serre',to:'DFC',jet:1800},{k:'laser',to:'*',jet:3500}];
// CS : f = drapeau de S.f. Leur pouvoir sur la carte marche dès qu'on les reçoit, sans les enseigner
const CS_LIST=[{k:'coupe',f:'secateur',to:'GBNCSVK',d:'Taille les arbustes qui barrent un passage.',ou:'Capitaine de L’Océane'},{k:'vol',f:'vol',to:'V',d:'Depuis la carte, t’emmène dans une ville déjà visitée.',ou:'Route 16'},{k:'surf',f:'surf',to:'WID',d:'Avance vers l’eau pour partir en mer.',ou:'Gardienne du Parc Safari'},{k:'force',f:'force',to:'CRSNADFKW',d:'Pousse les gros rochers des grottes.',ou:'Gardienne du Parc Safari'},{k:'flash',f:'flash',to:'EYMNAVG',d:'Éclaire les grottes sombres.',ou:'Assistant du Prof. Chen, Route 2'}];
const NO_CT=[10,11,13,14,129,132]; // trop simples pour une CT
const CT_KEYS=CT_LIST.map((c,i)=>'ct'+String(i+1).padStart(2,'0')),CS_KEYS=CS_LIST.map((c,i)=>'cs0'+(i+1));
CT_KEYS.forEach((k,i)=>{const c=CT_LIST[i],m=MOVES[c.k];ITEM[k]={n:`${k.toUpperCase()} · ${m.n}`,p:'CT',d:moveInfo(c.k),ct:c.k,to:c.to,ou:c.ou||(c.p?'Grand magasin de Céladopole':'Casino de Céladopole'),jet:c.jet,big:1,need:c.need,art:['ct',TYPES[m.t][1],'#e8e2d2'],...c.p&&{price:c.p}}});
CS_KEYS.forEach((k,i)=>{const c=CS_LIST[i],m=MOVES[c.k];ITEM[k]={n:`${k.toUpperCase()} · ${m.n}`,p:'CS',d:c.d,ct:c.k,cs:c.f,to:c.to,ou:c.ou,big:1,art:['ct',TYPES[m.t][1],'#ffdc6a']}});
const hasCT=k=>ITEM[k].cs?!!S.f[ITEM[k].cs]:S.bag[k]>0;
const canLearn=(id,k)=>{const c=dex(id),m=ITEM[k];return!NO_CT.includes(c.id)&&(m.to==='*'||c.ts.some(t=>[...m.to].some(l=>TYPE_KEY[l]===t))||c.learn.some(e=>e[1]===m.ct))};
const ctFits=(k,c)=>!c.dead&&canLearn(c.id,k)&&!c.mv.includes(ITEM[k].ct);
const ctNote=(k,c)=>c.mv.includes(ITEM[k].ct)?'La connaît déjà':canLearn(c.id,k)?'Compatible':'Incompatible';
// Rayon CT/CS du sac
function ctTab(row){const own=[...CS_KEYS,...CT_KEYS].filter(hasCT),miss=[...CS_KEYS,...CT_KEYS].filter(k=>!hasCT(k));
 return`<p class="tip">Une CT ou une CS sert autant de fois que tu veux. ${own.length} sur ${CT_KEYS.length+CS_KEYS.length} trouvées.</p>${own.length?`<ul>${own.map(row).join('')}</ul>`:'<p class="empty">Aucune pour l’instant. Les champions d’arène en offrent, et d’autres traînent sur les routes.</p>'}${miss.length?`<details class="opt list"><summary><span><b>Où trouver les autres</b><small>${miss.length} à découvrir</small></span></summary><ul class="where">${miss.map(k=>`<li><b>${ITEM[k].n}</b><small>${ITEM[k].ou}</small></li>`).join('')}</ul></details>`:''}`}
async function teach(i,k){const c=S.team[i],m=ITEM[k].ct,n=dex(c.id).n;if(!hasCT(k)||!ctFits(k,c))return;let note=`${n} apprend ${MOVES[m].n} !`;
 if(c.mv.length<4){c.mv.push(m);c.pp.push(c.left?.[m]??MOVES[m].u)}
 else{const j=await learnScene(c,m);if(j===null)return sheet('bag',`${n} garde ses attaques.`);note=`${n} oublie ${MOVES[c.mv[j]].n} et apprend ${MOVES[m].n} !`;swapMove(c,j,m)}
 son('attaque',780,.15);save();const y=$('body').scrollTop;sheet('bag',note);$('body').scrollTop=y}
// Champion battu : sa CT. Les parties commencées avant les CT la reçoivent au chargement
const gymCT=i=>{S.bag[CT_KEYS[i]]=1;return`Tu reçois la ${ITEM[CT_KEYS[i]].n} !`};
/* Vol : villes visitées dans S.vis, atterrissage devant le Centre de soins */
const seenTowns=s=>{const v=s.vis??={village:1},add=z=>{const t=ZONES[z]&&(ZONES[z].kind==='town'?z:null);if(t)v[t]=1};s.badges.forEach(i=>add(GYMS[i].town));if(s.badges.length){add('v1');add('v2')}add(s.z);if(s.heal)add(spotOf(s.heal.z));if(s.f.flute)add('lav');if(s.f.ligue)add('plateau')};
const landing=z=>{const b=ZONES[z].build?.find(b=>b.soin);return b?{z,x:b.door[0],y:b.door[1]+1,d:0}:{z,x:18,y:17,d:0}};
const canFly=z=>S.f.vol&&ZONES[z].kind==='town'&&S.vis?.[z]&&S.z!==z&&outdoor(S.z)&&S.z!=='parc'&&!S.saf;
function fly(z){if(!canFly(z))return;closeMenu();if(!sfx('fuite'))beep(700,.2);travel({...landing(z),mute:1})}
for(const[z,id,x,y]of[['foret','ct09',4,24],['r3','ct10',2,19],['mont2','ct11',3,20],['r25','ct12',33,19],['r9','ct13',2,18],['tunnel','ct14',20,21],['r6','ct15',6,25],['r11','ct16',2,2],['r8','ct17',2,19],['r15','ct18',2,2],['ruine','ct19',20,17],['grottes','ct20',3,21],['centrale','ct21',20,21],['finale','ct22',3,4]])(ZONES[z].thing??=[]).push(chest('w'+id,x,y,id,1));
// Pierres Lune au Mont Sélénite
ZONES.mont1.thing.push(chest('wlune1',4,20,'plune',1));ZONES.mont2.thing.push(chest('wlune2',3,4,'plune',1));
