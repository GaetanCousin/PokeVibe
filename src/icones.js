// Petites icônes de l'interface, dessinées en pixels : une lettre par couleur (INK dans hud.js), x = teinte, point = vide
const UI={
 atk:['xx........xx','xxx......xxx','.xxx....xxx.','..xxx..xxx..','...xxxxxx...','....xxxx....','....xxxx....','.x.xxxxxx.x.','.xxxx..xxxx.','..xx....xx..','.xxxx..xxxx.','xx.x....x.xx'],
 bag:['...xxx...','..x...x..','.xxxxxxx.','.xxxxxxx.','xxx.x.xxx','xxxxxxxxx','xxxxxxxxx','.xxxxxxx.'],
 team:['..xx.xx..','..xx.xx..','xx.....xx','xx.xxx.xx','..xxxxx..','.xxxxxxx.','.xxxxxxx.','..xx.xx..'],
 run:['......xx..','......xx..','...xxxx...','..x.xxx.x.','.x..xxxx..','....xx....','...xxxx...','..xx..xx..','.xx....x..','x......xx.'],
 parler:['.xxxxxxxx.','xxxxxxxxxx','xx.xx.xx.x','xxxxxxxxxx','xxxxxxxxxx','.xxxxxxxx.','..xxx.....','..x.......'],
 lire:['xxxxxxxxxx','x........x','x.xxxxxx.x','x........x','x.xxxx...x','xxxxxxxxxx','....xx....','....xx....','....xx....'],
 main:['....xx......','...xwwx.....','...xwwx.....','...xwwx.....','...xwwxxx...','...xwwxwwxx.','.xxxwwxwwxwx','xwwxwwwwwwwx','xwwwwwwwwwwx','.xwwwwwwwwwx','..xwwwwwwwx.','...xxxxxxx..'],
 oeil:['..........','...xxxx...','.xx....xx.','x...xx...x','x..xxxx..x','x...xx...x','.xx....xx.','...xxxx...'],
 coeur:['.xx...xx.','xxxx.xxxx','xxxxxxxxx','xxxxxxxxx','.xxxxxxx.','..xxxxx..','...xxx...','....x....'],
 sprint:['......xx..','.xx..xxx..','....xxxx..','xxx.xxxxx.','...xxxxxxx','.xxxxxxxxx','xxxxxxxxxx','x.x.x.x.x.'],
 piece:[['..ooooo..','.oyyyyyo.','oyyyoyyyo','oyyoyyyyo','oyyoyyyyo','oyyyoyyyo','.oyyyyyo.','..ooooo..'],0],
 male:['....xxxxx','......xxx','.....xx.x','..xxxx..x','.xx..xx..','xx....xx.','xx....xx.','.xx..xx..','..xxxx...'],femelle:['..xxxx..','.xx..xx.','xx....xx','.xx..xx.','..xxxx..','...xx...','.xxxxxx.','...xx...','...xx...'],
 quete:[['....y....','....y....','....y....','...yyy...','yyyyyyyyy','...yyy...','....y....','....y....','....y....'],0],
 reglage:['...xxxx...','.x.xxxx.x.','xxxxxxxxxx','.xxx..xxx.','xxx....xxx','xxx....xxx','.xxx..xxx.','xxxxxxxxxx','.x.xxxx.x.','...xxxx...']};
// Sac à dos et chaussure de course, en couleurs
const PAINT={o:'#241f3a',r:'#d8483d',d:'#a8332b',l:'#f58a78',y:'#f2c14e',c:'#fff3d9',w:'#ffffff',b:'#3f7fd0',n:'#2c5fa6',g:'#f2994a',s:'#7fa39c',k:'#b4c0cf',K:'#6d7b92',p:'#9a5fd0',P:'#6b3aa0',v:'#d3a8f4',t:'#f6c9a0',e:'#58b86c',B:'#8fd0f5'},GEAR={
 sac:['......oooo......','.....o....o.....','....oooooooo....','...orrrrrrrro...','..orllrrrrrrdo..','..orlrrrrrrrdo..','..orrrrrrrrrdo..','..oooooyyooooo..','.orrrrryyrrrrdo.','ooroooooooooodoo','orocccccccccoodo','orocrrrrrrrcoodo','orocrrrrrrdcoodo','ooroccccccccodoo','..odddddddddddo.','...ooooooooooo..'],
 course:['......ooo.........','sss..obbbo..oo....','.....obbbbooboo...','.....obwbbbbwbo...','.ssss.owwbbwwbbo..','.....obbwwwwbbbbo.','.....obbbwwbbbbnbo','sss..onbbbbbbbnnno','.....owwwwwwwwwwwo','..ss.oggogggogggoo','......oo.ooo.ooo..'],
 atk:['ww........ww','wkk......kkw','.wkk....kkw.','..wkk..kkw..','...wkkkkw...','....wkkw....','....kkww....','.y.kkwwkk.y.','.yykw..wkyy.','..yy....yy..','.ddyy..yydd.','dd.y....y.dd'],
 run:['......rrr...','......ttt...','......tt....','...lrrr.....','..rrrrrrr.t.','.tt.rrr..tt.','....rrr.....','....bbbb....','...bbb.bb...','.bbb....bb..','ww.......bb.','w........www'],
 quete:['.....y.....','.....y.....','....yyy....','....ywy....','..yyywyyy..','yyywwwwwyyy','..yyywyyy..','....ywy....','....yyy....','.....y.....','.....y.....'],
 charme:['.....cccc.....','....c....c....','.....c..c.....','......cc......','......rr......','.....rrrr.....','.....rwgg.....','.gggggwggggggg','..yyywwyyyyy..','...yywyyyyy...','....eeeeee....','...eeeeeeee...','...bbbb.bbbb..','..ppp.....ppp.'],
 fiole:['.....gggg.....','.....gddg.....','....kkkkkk....','.....kwwK.....','.....kwwK.....','....kwwwwK....','...kvvvvvvK...','..kpvpppppPK..','..kvppppppPK..','..kpppvpppPK..','..kppppppPPK..','...kppppPPK...','....KKKKKK....'],
 plastron:['.kkk......kkk.','kwkkk....kkkkK','kwkkkk..kkkkKK','kkwkkkkkkkkkKK','.kwkkkkkkkkKK.','.kkwkkyykkkKK.','.kkkkkyykkkKK.','..kkkkkkkkKK..','..kKKkkkkKKK..','..kkkKKKKkKK..','...kkkkkkKK...','...yyyyyyyy...'],
 pc:['.cccccccccccc.','.cbbbbbbbbbbc.','.cbBBbbbbbbbc.','.cbBbbbbbbbbc.','.cbbbbbwwbbbc.','.cbbwwwwbbbbc.','.cbbbbbbbbbbc.','.cccccccccecc.','.....KKKK.....','...kkkkkkkk...','..............','.cwcwcwcwcwcc.','ccwcwwwwwcwccc','kkkkkkkkkkkkkk']};
// Ces dessins reçoivent leur contour sombre à la volée
for(const k of['atk','run','quete','charme','fiole','plastron','pc']){const g=GEAR[k],w=g[0].length,at=(i,j)=>(g[j]?.[i]??'.')!=='.';GEAR[k]=Array.from({length:g.length+2},(_,j)=>Array.from({length:w+2},(_,i)=>at(i-1,j-1)?g[j-1][i-1]:at(i-2,j-1)||at(i,j-1)||at(i-1,j-2)||at(i-1,j)?'o':'.').join(''))}
const gearImg=k=>`<img class="it" alt="" src="${gearURL(k)}">`;
const gearURL=k=>uiCache['g'+k]??=layer(GEAR[k][0].length,GEAR[k].length,x=>GEAR[k].forEach((l,j)=>[...l].forEach((c,i)=>{if(PAINT[c]){x.fillStyle=PAINT[c];x.fillRect(i,j,1,1)}}))).toDataURL();
const uiCache={},uiURL=(k,c='#1E5B53')=>uiCache[k+c]??=pixIcon(UI[k][1]===0?UI[k][0]:UI[k],c),uiIcon=k=>{const u=k==='bag'?gearURL('sac'):k==='team'?sacURL('balle'):GEAR[k]?gearURL(k):'';return`<img class="ui${u?' icc':''}" alt="" src="${u||uiURL(k)}">`};
// Icône de chaque type, 9 x 9
const TYPEPIX={
 normal:['..xxxxx..','.xx...xx.','xx.....xx','x.......x','x.......x','x.......x','xx.....xx','.xx...xx.','..xxxxx..'],
 braise:['....x....','...xx....','...xxx.x.','.x.xxxxx.','.xxxxxxx.','xxxx.xxxx','xxx...xxx','.xx...xx.','..xxxxx..'],
 maree:['....x....','...xxx...','...xxx...','..xxxxx..','.xxxxxxx.','.xx.xxxx.','.xx.xxxx.','.xxxxxxx.','..xxxxx..'],
 seve:['......xxx','...xxxxxx','..xxxx.xx','.xxxx.xxx','.xxx.xxxx','xxx.xxxx.','xx.xxxx..','.xxxxx...','x........'],
 foudre:['....xxxx.','...xxxx..','..xxxx...','.xxxxxxx.','....xxx..','...xxx...','..xxx....','..xx.....','.x.......'],
 glace:['....x....','.x..x..x.','..x.x.x..','...xxx...','xxxxxxxxx','...xxx...','..x.x.x..','.x..x..x.','....x....'],
 combat:['...xxxx..','..xxxxxx.','xx.xxxxxx','xxx.xxxxx','xxxxxxxxx','.xxxxxxx.','..xxxxx..','.........','..xxxxx..'],
 poison:['..xxxxx..','.xxxxxxx.','xx..x..xx','xx..x..xx','xxxx.xxxx','.xxxxxxx.','..x.x.x..','..xxxxx..','.........'],
 sol:['.........','....x....','...xxx...','..xxxxx..','.xx.xxxx.','xxxxxx.xx','.........','xxxxxxxxx','.........'],
 vent:['.xxxxx...','......x..','xxxxxx...','.........','xxxxxxxx.','........x','.xxxx..x.','.....xx..','.xxxx....'],
 psy:['..xxxxx..','.x.....x.','x..xxx..x','x.x...x.x','x.x.x.x.x','x.x.xx..x','x..x...x.','.x..xxx..','..x......'],
 insecte:['.x.....x.','..x...x..','...xxx...','x.xxxxx.x','.xx.x.xx.','..xxxxx..','xxx.x.xxx','..xxxxx..','.x.xxx.x.'],
 roche:['...xxx...','..xxxxx..','.xx.xxxx.','.x.xxxxx.','xxxxxxxxx','xxxxx.xxx','xxxx.xxxx','.xxxxxxx.','.........'],
 spectre:['..xxxxx..','.xxxxxxx.','xx..x..xx','xx..x..xx','xxxxxxxxx','xxxxxxxxx','xxxxxxxxx','xx.xxx.xx','x...x...x'],
 dragon:['x.......x','xx.....xx','xxx.x.xxx','xxxxxxxxx','.xx.x.xx.','..xxxxx..','..xxxxx..','...x.x...','....x....'],
 tenebres:['..xxxx...','.xxx.....','xxx......','xxx......','xxx.....x','xxxx...xx','.xxxxxxx.','..xxxxx..','.........'],
 acier:['.........','xxxxxxxx.','xxxxxxxxx','..xxxxxx.','...xxx...','...xxx...','..xxxxx..','.xxxxxxx.','.xxxxxxx.'],
 brume:['....x....','....x....','...xxx...','xxxxxxxxx','.xxxxxxx.','..xxxxx..','..xxxxx..','.xxx.xxx.','.x.....x.']};
const typeIcon=t=>TYPEPIX[t]?`<img class="tico" alt="" src="${uiCache['t'+t]??=pixIcon(TYPEPIX[t],TYPES[t][1])}">`:'';
/* Genre : déduit des valeurs individuelles, qui ne changent jamais. Rien n'est ajouté à la sauvegarde */
const NOSEX=[81,82,100,101,120,121,132,137,144,145,146,150,151],GIRLS=[29,30,31,113,115,124],BOYS=[32,33,34,106,107,128];
const sexOf=c=>NOSEX.includes(c.id)?'':GIRLS.includes(c.id)?'f':BOYS.includes(c.id)?'m':((c.ivs||[]).reduce((a,v,i)=>a+v*(i*2+3),0)+(+c.nature||0))%2?'m':'f';
const sexTag=c=>{const s=sexOf(c);return s?`<i class="sex ${s}" role="img" aria-label="${s==='m'?'mâle':'femelle'}"><img alt="" src="${uiURL(s==='m'?'male':'femelle',s==='m'?'#2F78C2':'#C8487E')}"></i>`:''};
// Icônes en couleur du sac : [colonne, largeur, hauteur] dans la première rangée de la planche « icosac », cases de 48 px
const SACPIC={balle:[0,22,22],sac:[1,22,22],dex:[2,43,44],carte:[3,21,17],journal:[4,22,22],cle:[5,19,20],pc:[6,22,20]};
const picCache={},cutPic=(x,y,w,h)=>picCache[x+'.'+y]??=layer(w,h,c=>c.drawImage(SHEET.icosac,x,y,w,h,0,0,w,h)).toDataURL();
const sacURL=k=>{const p=SACPIC[k];return SHEET.icosac&&p?cutPic(p[0]*48+(48-p[1]>>1),48-p[2]>>1,p[1],p[2]):''};
const sacImg=k=>GEAR[k]&&k!=='sac'?gearImg(k):sacURL(k)?`<img class="it" alt="" src="${sacURL(k)}">`:'';
// Onglets, boutons de combat et bouton Sac : posés dès que la planche est chargée, sinon les icônes simples restent
let sacDone=false;function sacIcons(){if(sacDone||!SHEET.icosac)return;sacDone=true;for(const[t,u]of[['team',sacURL('balle')],['bag',gearURL('sac')],['dex',sacURL('dex')],['badges',badgeURL(2)]]){const i=document.querySelector(`nav [data-t=${t}] img`);i.src=u;i.classList.add('icc')}
 const b=$('bagb').querySelector('img');b.src=gearURL('sac');b.classList.add('icc');$('hudo').src=sacURL('balle')}

// Icônes des objets rares, sur la planche « items » : numéro dans la rangée des objets clés (cases de 24 px, une tous les 25 px)
const KEYPIC={radar:4,canne1:23,canne2:24,canne3:25,bon:12,velo:13,dome:6,nautile:5,ambre:7,passe:10,scope:16,flute:20,cleasc:15,cles:22,cartem:19,jetons:17},keyPics={};
const keyImg=k=>{const n=KEYPIC[k];if(GEAR[k])return gearImg(k);if(n===undefined||!SHEET.items)return sacImg('cle');keyPics[k]??=cut({img:'items',sx:8+25*n,sy:337,sw:24,sh:24}).toDataURL();return`<img class="it" alt="" src="${keyPics[k]}">`};
