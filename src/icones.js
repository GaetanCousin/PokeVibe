// Petites icônes de l'interface, dessinées en pixels : une lettre par couleur (INK dans hud.js), x = teinte, point = vide
const UI={
 atk:['xx........xx','xxx......xxx','.xxx....xxx.','..xxx..xxx..','...xxxxxx...','....xxxx....','....xxxx....','.x.xxxxxx.x.','.xxxx..xxxx.','..xx....xx..','.xxxx..xxxx.','xx.x....x.xx'],
 bag:['...xxx...','..x...x..','.xxxxxxx.','.xxxxxxx.','xxx.x.xxx','xxxxxxxxx','xxxxxxxxx','.xxxxxxx.'],
 team:['..xx.xx..','..xx.xx..','xx.....xx','xx.xxx.xx','..xxxxx..','.xxxxxxx.','.xxxxxxx.','..xx.xx..'],
 run:['......xx..','......xx..','...xxxx...','..x.xxx.x.','.x..xxxx..','....xx....','...xxxx...','..xx..xx..','.xx....x..','x......xx.'],
 parler:['.xxxxxxxx.','xxxxxxxxxx','xx.xx.xx.x','xxxxxxxxxx','xxxxxxxxxx','.xxxxxxxx.','..xxx.....','..x.......'],
 lire:['xxxxxxxxxx','x........x','x.xxxxxx.x','x........x','x.xxxx...x','xxxxxxxxxx','....xx....','....xx....','....xx....'],
 main:['...xx.....','...xx.....','...xxxx...','...xxxxxx.','xx.xxxxxxx','xxxxxxxxxx','.xxxxxxxxx','..xxxxxxx.','...xxxxxx.'],
 oeil:['..........','...xxxx...','.xx....xx.','x...xx...x','x..xxxx..x','x...xx...x','.xx....xx.','...xxxx...'],
 coeur:['.xx...xx.','xxxx.xxxx','xxxxxxxxx','xxxxxxxxx','.xxxxxxx.','..xxxxx..','...xxx...','....x....'],
 sprint:['......xx..','.xx..xxx..','....xxxx..','xxx.xxxxx.','...xxxxxxx','.xxxxxxxxx','xxxxxxxxxx','x.x.x.x.x.'],
 piece:[['..ooooo..','.oyyyyyo.','oyyyoyyyo','oyyoyyyyo','oyyoyyyyo','oyyyoyyyo','.oyyyyyo.','..ooooo..'],0],
 male:['....xxxxx','......xxx','.....xx.x','..xxxx..x','.xx..xx..','xx....xx.','xx....xx.','.xx..xx..','..xxxx...'],femelle:['..xxxx..','.xx..xx.','xx....xx','.xx..xx.','..xxxx..','...xx...','.xxxxxx.','...xx...','...xx...'],
 quete:[['....y....','....y....','....y....','...yyy...','yyyyyyyyy','...yyy...','....y....','....y....','....y....'],0],
 reglage:['...xxxx...','.x.xxxx.x.','xxxxxxxxxx','.xxx..xxx.','xxx....xxx','xxx....xxx','.xxx..xxx.','xxxxxxxxxx','.x.xxxx.x.','...xxxx...']};
const uiCache={},uiURL=(k,c='#1E5B53')=>uiCache[k+c]??=pixIcon(UI[k][1]===0?UI[k][0]:UI[k],c),uiIcon=k=>`<img class="ui" alt="" src="${uiURL(k)}">`;
// Icône de chaque type, 9 x 9
const TYPEPIX={
 normal:['..xxxxx..','.xx...xx.','xx.....xx','x.......x','x.......x','x.......x','xx.....xx','.xx...xx.','..xxxxx..'],
 braise:['....x....','...xx....','...xxx.x.','.x.xxxxx.','.xxxxxxx.','xxxx.xxxx','xxx...xxx','.xx...xx.','..xxxxx..'],
 maree:['....x....','...xxx...','...xxx...','..xxxxx..','.xxxxxxx.','.xx.xxxx.','.xx.xxxx.','.xxxxxxx.','..xxxxx..'],
 seve:['......xxx','...xxxxxx','..xxxx.xx','.xxxx.xxx','.xxx.xxxx','xxx.xxxx.','xx.xxxx..','.xxxxx...','x........'],
 foudre:['....xxxx.','...xxxx..','..xxxx...','.xxxxxxx.','....xxx..','...xxx...','..xxx....','..xx.....','.x.......'],
 glace:['....x....','.x..x..x.','..x.x.x..','...xxx...','xxxxxxxxx','...xxx...','..x.x.x..','.x..x..x.','....x....'],
 combat:['.x.x.x.x.','xxxxxxxxx','xxxxxxxxx','x.x.x.xxx','xxxxxxxxx','xxxx....x','xxxxxxxxx','.xxxxxxx.','..xxxxx..'],
 poison:['..xxxxx..','.xxxxxxx.','xx..x..xx','xx..x..xx','xxxx.xxxx','.xxxxxxx.','..x.x.x..','..xxxxx..','.........'],
 sol:['.........','....x....','...xxx...','..xxxxx..','.xx.xxxx.','xxxxxx.xx','.........','xxxxxxxxx','.........'],
 vent:['.xxxxx...','......x..','xxxxxx...','.........','xxxxxxxx.','........x','.xxxx..x.','.....xx..','.xxxx....'],
 psy:['..xxxxx..','.x.....x.','x..xxx..x','x.x...x.x','x.x.x.x.x','x.x.xx..x','x..x...x.','.x..xxx..','..x......'],
 insecte:['.x.....x.','..x...x..','...xxx...','x.xxxxx.x','.xx.x.xx.','..xxxxx..','xxx.x.xxx','..xxxxx..','.x.xxx.x.'],
 roche:['...xxx...','..xxxxx..','.xx.xxxx.','.x.xxxxx.','xxxxxxxxx','xxxxx.xxx','xxxx.xxxx','.xxxxxxx.','.........'],
 spectre:['..xxxxx..','.xxxxxxx.','xx..x..xx','xx..x..xx','xxxxxxxxx','xxxxxxxxx','xxxxxxxxx','xx.xxx.xx','x...x...x'],
 dragon:['x.......x','xx.....xx','xxx.x.xxx','xxxxxxxxx','.xx.x.xx.','..xxxxx..','..xxxxx..','...x.x...','....x....'],
 tenebres:['..xxxx...','.xxx.....','xxx......','xxx......','xxx.....x','xxxx...xx','.xxxxxxx.','..xxxxx..','.........'],
 acier:['..xxxxx..','.xxxxxxx.','xxx...xxx','xx.....xx','xx..x..xx','xx.....xx','xxx...xxx','.xxxxxxx.','..xxxxx..'],
 brume:['....x....','....x....','.x.xxx.x.','..xxxxx..','xxxxxxxxx','..xxxxx..','.x.xxx.x.','....x....','....x....']};
const typeIcon=t=>TYPEPIX[t]?`<img class="tico" alt="" src="${uiCache['t'+t]??=pixIcon(TYPEPIX[t],TYPES[t][1])}">`:'';
/* Genre : déduit des valeurs individuelles, qui ne changent jamais. Rien n'est ajouté à la sauvegarde */
const NOSEX=[81,82,100,101,120,121,132,137,144,145,146,150,151],GIRLS=[29,30,31,113,115,124],BOYS=[32,33,34,106,107,128];
const sexOf=c=>NOSEX.includes(c.id)?'':GIRLS.includes(c.id)?'f':BOYS.includes(c.id)?'m':((c.ivs||[]).reduce((a,v,i)=>a+v*(i*2+3),0)+(+c.nature||0))%2?'m':'f';
const sexTag=c=>{const s=sexOf(c);return s?`<i class="sex ${s}" role="img" aria-label="${s==='m'?'mâle':'femelle'}"><img alt="" src="${uiURL(s==='m'?'male':'femelle',s==='m'?'#2F78C2':'#C8487E')}"></i>`:''};
