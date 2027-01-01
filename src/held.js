// Objets tenus : un par créature. Les effets sont lus pendant le combat. Noms, textes, prix et badges : data/mods_and_overrides_gen1.json
const HELD={
 baie:{once:1,art:['px',['....g....','...gg....','..xxxxx..','.xxwxxxx.','.xwxxxxx.','.xxxxxxx.','.xxxxxxx.','..xxxxx..','...xxx...'],'#d8483d']},
 prune:{once:1,art:['px',['....g....','...gg....','..xxxxx..','.xxwxxxx.','.xwxxxxx.','.xxxxxxx.','.xxxxxxx.','..xxxxx..','...xxx...'],'#5cb0c8']},
 bandeau:{big:1,art:['px',['.........','.xxxxxxx.','xxxxxxxxx','xwwwwwwwx','xxxxxxxxx','.xxxxxxx.','.......xx','......xx.','.....xx..'],'#d8483d']},
 plastron:{big:1,art:['px',['xx.....xx','xxxx.xxxx','xxxxxxxxx','xxwxxxwxx','xxxxxxxxx','.xxxxxxx.','.xxxxxxx.','..xxxxx..','...xxx...'],'#7b8798']},
 plume:{big:1,art:['px',['.......xx','.....xxxx','....xxxwx','...xxxwxx','..xxxwxx.','.xxxwxx..','.xxwxx...','.xwx.....','nn.......'],'#5cb0c8']},
 griffe2:{big:1,art:['px',['.x..x..x.','.x..x..x.','.xx.xx.xx','.xx.xx.xx','.xx.xx.xx','..xxxxxxx','..nnnnnn.','..nnnnnn.','...nnnn..'],'#e8e2d2']},
 pain:{art:['px',['.........','..xxxxx..','.xxxxxxx.','xxwxxwxxx','xwxxwxxwx','xxxxxxxxx','nxxxxxxxn','.nnnnnnn.','.........'],'#e0a21d']},
 grelot:{art:['px',['....n....','...nnn...','..xxxxx..','.xxwxxxx.','.xwxxxxx.','.xxxxxxx.','xxxxxxxxx','....k....','.........'],'#ffdc6a']},
 multiexp:{ico:{img:'items',sx:308,sy:160,sw:24,sh:24}},
 piece:{art:['px',['...xxx...','..xxxxx..','.xxwwwxx.','.xxwxxxx.','.xxwxxxx.','.xxwwwxx.','.xxxxxxx.','..xxxxx..','...xxx...'],'#e0a21d']},
 focus:{art:['px',['.........','xx.....xx','xxxx.xxxx','xxwxxxwxx','xxxxkxxxx','xxwxxxwxx','xxxx.xxxx','xx.....xx','.........'],'#c4508f']},
 braisel:{boost:'braise',big:1,art:['px',['....x....','...xx....','...xxx.x.','.x.xxxxx.','.xxxyxxx.','xxxyyyxxx','xxyyyyyxx','.xxyyyxx.','..xxxxx..'],'#ee6b62']},
 perle:{boost:'maree',big:1,art:['px',['...xxx...','..xxxxx..','.xxwwxxx.','.xwwxxxx.','.xwxxxxx.','.xxxxxxx.','.xxxxxxx.','..xxxxx..','...xxx...'],'#2f86b8']},
 graine:{boost:'seve',big:1,art:['px',['.....xx..','....xxx..','....xx...','....x....','..nnnnn..','.nnnnnnn.','.nnwnnnn.','..nnnnn..','...nnn...'],'#4f9a4a']},
 galet:{boost:'roche',art:['px',['.........','..xxxxx..','.xxwwxxx.','xxwwxxxxx','xxxxxxxxx','xxxxxxxxx','.xxxxxxk.','..kkkkk..','.........'],'#a08a72']},
 fiole:{boost:'poison',art:['px',['...nnn...','...www...','...w.w...','..ww.ww..','.wwxxxww.','.wxxxxxw.','.wxxwxxw.','.wxxxxxw.','..wwwww..'],'#8f4c9c']},
 miroir:{boost:'psy',art:['px',['..xxxxx..','.xwwwkwx.','.xwwkwwx.','.xwkwwwx.','.xwwkwwx.','..xxxxx..','....x....','....x....','...xxx...'],'#d0507a']},
 argile:{boost:'sol',art:['px',['..xxxxx..','...xxx...','..xxxxx..','.xxkxkxx.','.xkxkxkx.','.xxxxxxx.','.xwxxxxx.','..xxxxx..','...xxx...'],'#c08a4a']},
 ecaille:{art:['px',['....x....','..xxxxx..','.xxwwxxx.','.xwwxxxx.','.xwxxxxx.','.xxxxxxx.','..xxxxx..','...xxx...','....x....'],'#5a48c8']},
 noire:{art:['px',['...kkk...','..k...k..','.kkkkkkk.','..kxxxk..','..kxyxk..','..kxyxk..','..kxxxk..','.kkkkkkk.','.........'],'#8a52a8']},
 flamme:{art:['px',['....x....','...xx....','..xxxx...','..xxyxx..','.xxyyxxx.','.xyywyxx.','.xyywwyx.','.xxywyxx.','..xxxxx..'],'#f0862c']},
 pile:{boost:'foudre',big:1,art:['px',['...ggg...','..xxxxx..','..xxwxx..','..xwwxx..','..xxwwx..','..xxwxx..','..kkkkk..','..kkkkk..','..kkkkk..'],'#ffdc6a']}
};
for(const k in HELD)ITEM[k]={...Object.assign(HELD[k],BONUS.objets[k]),hold:1};
const HOLD_KEYS=Object.keys(HELD),holds=(c,k)=>c?.held===k&&!(HELD[k].once&&c.hp<=0);
// Multiplicateur de dégâts dû aux objets : a attaque, b défend
const heldPower=(a,b,m)=>(a.held==='bandeau'?1.1:1)*(HELD[a.held]?.boost===m.t?1.15:1)*(a.held==='noire'?1.25:a.held==='flamme'?1.1:1)*(b.held==='plastron'?.9:1)*(b.held==='ecaille'&&effect(m.t,b.id)>1?.75:1);
// Baies : mangées toutes seules dès qu'elles servent
async function nibble(s){const c=s.c,n=dex(c.id).n;if(c.hp<=0)return;
 if(c.held==='baie'&&c.hp<maxHp(c)*.34){c.held=null;c.hp=Math.min(maxHp(c),c.hp+Math.ceil(maxHp(c)*.3));cards();lowHp();son('soin',700,.12);await say(`${n} mange sa Baie Rouge et reprend des forces.`)}
 if(c.held==='prune'&&c.st){c.held=null;c.st=null;cards();lowHp();son('soin',700,.12);await say(`${n} mange sa Baie Claire et guérit.`)}}
async function crumbs(s){const c=s.c;if(c.held!=='pain'&&c.held!=='flamme'||c.hp<=0||c.hp>=maxHp(c))return;c.hp=Math.min(maxHp(c),c.hp+Math.max(1,maxHp(c)>>4));cards();await say(`${c.held==='flamme'?`La Flamme du Phare réchauffe ${dex(c.id).n}.`:`${dex(c.id).n} grignote sa Miche Dorée.`}`,700)}

/* Donner, échanger ou reprendre un objet, depuis la fiche */
function setHeld(c,k){if(c.held)S.bag[c.held]++;c.held=null;if(k&&S.bag[k]>0){S.bag[k]--;c.held=k}save()}
function heldSheet(c,note){tuned=c;const own=HOLD_KEYS.filter(k=>S.bag[k]>0);detail('team',`<h3>Objet tenu par ${label(c)}</h3><p role="status">${note||(c.held?`Tient : ${ITEM[c.held].n}.`:'Ne tient rien.')}</p>${c.held?`<button data-k="hold" data-m="">Reprendre l’objet</button>`:''}<ul>${own.map(k=>`<li class="obj">${itemImg(k)}<span><b>${ITEM[k].n} ×${S.bag[k]}</b><small>${ITEM[k].d}</small></span><button data-k="hold" data-m="${k}">Donner</button></li>`).join('')}</ul>${own.length?'':'<p>Tu n’as aucun objet à donner. Les boutiques vendent des baies, le grand magasin de Céladopole a plus de choix, et certains habitants en offrent.</p>'}`)}
