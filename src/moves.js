/* Attaques. n nom, t type, c catégorie (p physique, s spéciale, x statut), p puissance, a précision (0 : ne rate jamais), u PP. Effets :
   up / dn : hausse chez le lanceur / baisse chez la cible (statistique et crans) ; st : statut ; se : [chance en %, effet] ; f : effet à part (voir coups.js)
   hits : nombre de coups ; crit : critiques fréquents ; drain, recoil (part des dégâts), crash (blesse si raté), trap (étreinte), ramp (2 ou 3 tours), rage, boom (K.O. du lanceur)
   ch : se prépare un tour (semi : hors d'atteinte pendant ce temps) ; tired : repos après ; fix : dégâts fixes ; pr : priorité ; pow : poudre, sans effet sur la Plante ; kg : puissance selon le poids adverse (p : estimation hors combat) */
const MOVES={
 // Attaques qu'on n'apprend que par CT
 'bide':{n:"Patience",t:'normal',c:'p',p:0,a:0,u:10,f:"bide",pr:1},
 'mimic':{n:"Copie",t:'normal',c:'x',p:0,a:0,u:10,f:"mimic"},
 'fissure':{n:"Abîme",t:'sol',c:'p',p:0,a:30,u:5,fix:"ohko"},
 'razor-wind':{n:"Coupe-Vent",t:'normal',c:'s',p:80,a:100,u:10,crit:1,ch:"fait tourbillonner le vent"},
 'egg-bomb':{n:"Bombe Œuf",t:'normal',c:'p',p:100,a:75,u:10},
 'soft-boiled':{n:"E-Coque",t:'normal',c:'x',p:0,a:0,u:5,f:"heal"},
 'psywave':{n:"Vague Psy",t:'psy',c:'s',p:0,a:100,u:15,fix:"psy"},
 'vine-whip':{n:"Fouet Lianes",t:'seve',c:'p',p:45,a:100,u:25},
 'tackle':{n:"Charge",t:'normal',c:'p',p:40,a:100,u:35},
 'growl':{n:"Rugissement",t:'normal',c:'x',p:0,a:100,u:40,dn:"atk1"},
 'leech-seed':{n:"Vampigraine",t:'seve',c:'x',p:0,a:90,u:10,f:"leech"},
 'growth':{n:"Croissance",t:'normal',c:'x',p:0,a:0,u:20,up:"atk1 spa1"},
 'razor-leaf':{n:"Tranch’Herbe",t:'seve',c:'p',p:55,a:95,u:25,crit:1},
 'solar-beam':{n:"Lance-Soleil",t:'seve',c:'s',p:120,a:100,u:10,ch:"absorbe la lumière"},
 'poison-powder':{n:"Poudre Toxik",t:'poison',c:'x',p:0,a:75,u:35,st:"psn",pow:1},
 'sleep-powder':{n:"Poudre Dodo",t:'seve',c:'x',p:0,a:75,u:15,st:"slp",pow:1},
 'scratch':{n:"Griffe",t:'normal',c:'p',p:40,a:100,u:35},
 'leer':{n:"Groz’Yeux",t:'normal',c:'x',p:0,a:100,u:30,dn:"def1"},
 'ember':{n:"Flammèche",t:'braise',c:'s',p:40,a:100,u:25,se:[10, "brn"]},
 'flamethrower':{n:"Lance-Flammes",t:'braise',c:'s',p:90,a:100,u:15,se:[10, "brn"]},
 'fire-spin':{n:"Danse Flammes",t:'braise',c:'s',p:35,a:85,u:15,trap:1},
 'rage':{n:"Frénésie",t:'normal',c:'p',p:20,a:100,u:20,rage:1},
 'slash':{n:"Tranche",t:'normal',c:'p',p:70,a:100,u:20,crit:1},
 'tail-whip':{n:"Mimi-Queue",t:'normal',c:'x',p:0,a:100,u:30,dn:"def1"},
 'bite':{n:"Morsure",t:'tenebres',c:'p',p:60,a:100,u:25,se:[30, "fl"]},
 'water-gun':{n:"Pistolet à O",t:'maree',c:'s',p:40,a:100,u:25},
 'hydro-pump':{n:"Hydrocanon",t:'maree',c:'s',p:110,a:80,u:5},
 'withdraw':{n:"Repli",t:'maree',c:'x',p:0,a:0,u:40,up:"def1"},
 'skull-bash':{n:"Coud’Krâne",t:'normal',c:'p',p:130,a:100,u:10,ch:"baisse la tête",chdef:1},
 'bubble':{n:"Écume",t:'maree',c:'s',p:40,a:100,u:30,se:[10, "spe1"]},
 'string-shot':{n:"Sécrétion",t:'insecte',c:'x',p:0,a:95,u:40,dn:"spe2"},
 'harden':{n:"Armure",t:'normal',c:'x',p:0,a:0,u:30,up:"def1"},
 'whirlwind':{n:"Cyclone",t:'normal',c:'x',p:0,a:0,u:20,f:"roar",pr:-6},
 'supersonic':{n:"Ultrason",t:'normal',c:'x',p:0,a:55,u:20,st:"cnf"},
 'psybeam':{n:"Rafale Psy",t:'psy',c:'s',p:65,a:100,u:20,se:[10, "cnf"]},
 'stun-spore':{n:"Para-Spore",t:'seve',c:'x',p:0,a:75,u:30,st:"par",pow:1},
 'confusion':{n:"Choc Mental",t:'psy',c:'s',p:50,a:100,u:25,se:[10, "cnf"]},
 'poison-sting':{n:"Dard-Venin",t:'poison',c:'p',p:15,a:100,u:35,se:[30, "psn"]},
 'fury-attack':{n:"Furie",t:'normal',c:'p',p:15,a:85,u:20,hits:[2, 5]},
 'twineedle':{n:"Double Dard",t:'insecte',c:'p',p:25,a:100,u:20,se:[20, "psn"],hits:[2, 2]},
 'pin-missile':{n:"Dard-Nuée",t:'insecte',c:'p',p:25,a:95,u:20,hits:[2, 5]},
 'agility':{n:"Hâte",t:'psy',c:'x',p:0,a:0,u:30,up:"spe2"},
 'focus-energy':{n:"Puissance",t:'normal',c:'x',p:0,a:0,u:30,f:"focus"},
 'gust':{n:"Tornade",t:'vent',c:'s',p:40,a:100,u:35},
 'wing-attack':{n:"Cru-Ailes",t:'vent',c:'p',p:60,a:100,u:35},
 'sand-attack':{n:"Jet de Sable",t:'sol',c:'x',p:0,a:100,u:15,dn:"acc1"},
 'quick-attack':{n:"Vive-Attaque",t:'normal',c:'p',p:40,a:100,u:30,pr:1},
 'mirror-move':{n:"Mimique",t:'vent',c:'x',p:0,a:0,u:20,f:"mirror"},
 'hyper-fang':{n:"Croc de Mort",t:'normal',c:'p',p:80,a:90,u:15,se:[10, "fl"]},
 'super-fang':{n:"Croc Fatal",t:'normal',c:'p',p:0,a:90,u:10,fix:"half"},
 'peck':{n:"Picpic",t:'vent',c:'p',p:35,a:100,u:35},
 'drill-peck':{n:"Bec Vrille",t:'vent',c:'p',p:80,a:100,u:20},
 'wrap':{n:"Ligotage",t:'normal',c:'p',p:15,a:90,u:20,trap:1},
 'acid':{n:"Acide",t:'poison',c:'s',p:40,a:100,u:30,se:[10, "spd1"]},
 'screech':{n:"Grincement",t:'normal',c:'x',p:0,a:85,u:40,dn:"def2"},
 'glare':{n:"Regard Médusant",t:'normal',c:'x',p:0,a:100,u:30,st:"par"},
 'thunder-shock':{n:"Éclair",t:'foudre',c:'s',p:40,a:100,u:30,se:[10, "par"]},
 'thunder-wave':{n:"Cage Éclair",t:'foudre',c:'x',p:0,a:90,u:20,st:"par"},
 'thunder':{n:"Fatal-Foudre",t:'foudre',c:'s',p:110,a:70,u:10,se:[30, "par"]},
 'swift':{n:"Météores",t:'normal',c:'s',p:60,a:0,u:20},
 'fury-swipes':{n:"Combo-Griffe",t:'normal',c:'p',p:18,a:80,u:15,hits:[2, 5]},
 'double-kick':{n:"Double Pied",t:'combat',c:'p',p:30,a:100,u:30,hits:[2, 2]},
 'body-slam':{n:"Plaquage",t:'normal',c:'p',p:85,a:100,u:15,se:[30, "par"]},
 'horn-attack':{n:"Koud’Korne",t:'normal',c:'p',p:65,a:100,u:25},
 'horn-drill':{n:"Empal’Korne",t:'normal',c:'p',p:0,a:30,u:5,fix:"ohko"},
 'thrash':{n:"Mania",t:'normal',c:'p',p:120,a:100,u:10,ramp:1},
 'pound':{n:"Écras’Face",t:'normal',c:'p',p:40,a:100,u:35},
 'double-slap':{n:"Torgnoles",t:'normal',c:'p',p:15,a:85,u:10,hits:[2, 5]},
 'sing':{n:"Berceuse",t:'normal',c:'x',p:0,a:55,u:15,st:"slp"},
 'minimize':{n:"Lilliput",t:'normal',c:'x',p:0,a:0,u:10,up:"eva2"},
 'defense-curl':{n:"Boul’Armure",t:'normal',c:'x',p:0,a:0,u:40,up:"def1"},
 'light-screen':{n:"Mur Lumière",t:'psy',c:'x',p:0,a:0,u:30,f:"ls"},
 'metronome':{n:"Métronome",t:'normal',c:'x',p:0,a:0,u:10,f:"metro"},
 'roar':{n:"Hurlement",t:'normal',c:'x',p:0,a:0,u:20,f:"roar",pr:-6},
 'confuse-ray':{n:"Onde Folie",t:'spectre',c:'x',p:0,a:100,u:10,st:"cnf"},
 'double-edge':{n:"Damoclès",t:'normal',c:'p',p:120,a:100,u:15,recoil:3},
 'disable':{n:"Entrave",t:'normal',c:'x',p:0,a:100,u:20,f:"disable"},
 'rest':{n:"Repos",t:'psy',c:'x',p:0,a:0,u:5,f:"rest"},
 'haze':{n:"Buée Noire",t:'glace',c:'x',p:0,a:0,u:30,f:"haze"},
 'leech-life':{n:"Vampirisme",t:'insecte',c:'p',p:80,a:100,u:10,drain:1},
 'absorb':{n:"Vole-Vie",t:'seve',c:'s',p:20,a:100,u:25,drain:1},
 'petal-dance':{n:"Danse Fleurs",t:'seve',c:'s',p:120,a:100,u:10,ramp:1},
 'spore':{n:"Spore",t:'seve',c:'x',p:0,a:100,u:15,st:"slp",pow:1},
 'psychic':{n:"Psyko",t:'psy',c:'s',p:90,a:100,u:10,se:[10, "spd1"]},
 'earthquake':{n:"Séisme",t:'sol',c:'p',p:100,a:100,u:10},
 'dig':{n:"Tunnel",t:'sol',c:'p',p:80,a:100,u:10,ch:"creuse un trou",semi:1},
 'pay-day':{n:"Jackpot",t:'normal',c:'p',p:40,a:100,u:20,pay:1},
 'karate-chop':{n:"Poing Karaté",t:'combat',c:'p',p:50,a:100,u:25,crit:1},
 'seismic-toss':{n:"Frappe Atlas",t:'combat',c:'p',p:0,a:100,u:20,fix:"lvl"},
 'take-down':{n:"Bélier",t:'normal',c:'p',p:90,a:85,u:20,recoil:4},
 'hypnosis':{n:"Hypnose",t:'psy',c:'x',p:0,a:60,u:20,st:"slp"},
 'amnesia':{n:"Amnésie",t:'psy',c:'x',p:0,a:0,u:20,up:"spd2"},
 'teleport':{n:"Téléport",t:'psy',c:'x',p:0,a:0,u:20,f:"flee",pr:-6},
 'recover':{n:"Soin",t:'normal',c:'x',p:0,a:0,u:5,f:"heal"},
 'reflect':{n:"Protection",t:'psy',c:'x',p:0,a:0,u:20,f:"rf"},
 'submission':{n:"Sacrifice",t:'combat',c:'p',p:80,a:80,u:20,recoil:4},
 'low-kick':{n:"Balayage",t:'combat',c:'p',p:60,a:100,u:20,kg:1},
 'slam':{n:"Souplesse",t:'normal',c:'p',p:80,a:75,u:20},
 'barrier':{n:"Bouclier",t:'psy',c:'x',p:0,a:0,u:20,up:"def2"},
 'constrict':{n:"Constriction",t:'normal',c:'p',p:10,a:100,u:35,se:[10, "spe1"]},
 'rock-throw':{n:"Jet-Pierres",t:'roche',c:'p',p:50,a:90,u:15},
 'self-destruct':{n:"Destruction",t:'normal',c:'p',p:200,a:100,u:5,boom:1},
 'explosion':{n:"Explosion",t:'normal',c:'p',p:250,a:100,u:5,boom:1},
 'stomp':{n:"Écrasement",t:'normal',c:'p',p:65,a:100,u:20,se:[30, "fl"]},
 'headbutt':{n:"Coup d’Boule",t:'normal',c:'p',p:70,a:100,u:15,se:[30, "fl"]},
 'sonic-boom':{n:"Sonic Boom",t:'normal',c:'s',p:0,a:90,u:20,fix:20},
 'swords-dance':{n:"Danse Lames",t:'normal',c:'x',p:0,a:0,u:20,up:"atk2"},
 'tri-attack':{n:"Triplattaque",t:'normal',c:'s',p:80,a:100,u:10,se:[20, "tri"]},
 'ice-beam':{n:"Laser Glace",t:'glace',c:'s',p:90,a:100,u:10,se:[10, "frz"]},
 'aurora-beam':{n:"Onde Boréale",t:'glace',c:'s',p:65,a:100,u:20,se:[10, "atk1"]},
 'sludge':{n:"Détritus",t:'poison',c:'s',p:65,a:100,u:20,se:[30, "psn"]},
 'poison-gas':{n:"Gaz Toxik",t:'poison',c:'x',p:0,a:90,u:40,st:"psn"},
 'acid-armor':{n:"Acidarmure",t:'poison',c:'x',p:0,a:0,u:20,up:"def2"},
 'clamp':{n:"Claquoir",t:'maree',c:'p',p:35,a:85,u:15,trap:1},
 'spike-cannon':{n:"Picanon",t:'normal',c:'p',p:20,a:100,u:15,hits:[2, 5]},
 'night-shade':{n:"Ombre Nocturne",t:'spectre',c:'s',p:0,a:100,u:15,fix:"lvl"},
 'lick':{n:"Léchouille",t:'spectre',c:'p',p:30,a:100,u:30,se:[30, "par"]},
 'dream-eater':{n:"Dévorêve",t:'psy',c:'s',p:100,a:100,u:15,drain:1,asleep:1},
 'bind':{n:"Étreinte",t:'normal',c:'p',p:15,a:85,u:20,trap:1},
 'meditate':{n:"Yoga",t:'psy',c:'x',p:0,a:0,u:40,up:"atk1"},
 'vice-grip':{n:"Force Poigne",t:'normal',c:'p',p:55,a:100,u:30},
 'guillotine':{n:"Guillotine",t:'normal',c:'p',p:0,a:30,u:5,fix:"ohko"},
 'crabhammer':{n:"Pince-Masse",t:'maree',c:'p',p:100,a:90,u:10,crit:1},
 'barrage':{n:"Pilonnage",t:'normal',c:'p',p:15,a:85,u:20,hits:[2, 5]},
 'bone-club':{n:"Massd’Os",t:'sol',c:'p',p:65,a:85,u:20,se:[10, "fl"]},
 'bonemerang':{n:"Osmerang",t:'sol',c:'p',p:50,a:90,u:10,hits:[2, 2]},
 'mega-kick':{n:"Ultimawashi",t:'normal',c:'p',p:120,a:75,u:5},
 'jump-kick':{n:"Pied Sauté",t:'combat',c:'p',p:100,a:95,u:10,crash:1},
 'rolling-kick':{n:"Mawashi Geri",t:'combat',c:'p',p:60,a:85,u:15,se:[30, "fl"]},
 'high-jump-kick':{n:"Pied Voltige",t:'combat',c:'p',p:130,a:90,u:10,crash:1},
 'comet-punch':{n:"Poing Comète",t:'normal',c:'p',p:18,a:85,u:15,hits:[2, 5]},
 'mega-punch':{n:"Ultimapoing",t:'normal',c:'p',p:80,a:85,u:20},
 'fire-punch':{n:"Poing Feu",t:'braise',c:'p',p:75,a:100,u:15,se:[10, "brn"]},
 'ice-punch':{n:"Poing Glace",t:'glace',c:'p',p:75,a:100,u:15,se:[10, "frz"]},
 'thunder-punch':{n:"Poing Éclair",t:'foudre',c:'p',p:75,a:100,u:15,se:[10, "par"]},
 'counter':{n:"Riposte",t:'combat',c:'p',p:0,a:100,u:20,f:"counter",pr:-5},
 'smokescreen':{n:"Brouillard",t:'normal',c:'x',p:0,a:100,u:20,dn:"acc1"},
 'smog':{n:"Purédpois",t:'poison',c:'s',p:30,a:70,u:20,se:[40, "psn"]},
 'dizzy-punch':{n:"Uppercut",t:'normal',c:'p',p:70,a:100,u:10,se:[20, "cnf"]},
 'waterfall':{n:"Cascade",t:'maree',c:'p',p:80,a:100,u:15,se:[20, "fl"]},
 'substitute':{n:"Clonage",t:'normal',c:'x',p:0,a:0,u:10,f:"sub"},
 'double-team':{n:"Reflet",t:'normal',c:'x',p:0,a:0,u:15,up:"eva1"},
 'blizzard':{n:"Blizzard",t:'glace',c:'s',p:110,a:70,u:5,se:[10, "frz"]},
 'lovely-kiss':{n:"Grobisou",t:'normal',c:'x',p:0,a:75,u:10,st:"slp"},
 'splash':{n:"Trempette",t:'normal',c:'x',p:0,a:0,u:40,f:"splash"},
 'hyper-beam':{n:"Ultralaser",t:'normal',c:'s',p:150,a:90,u:5,tired:1},
 'dragon-rage':{n:"Draco-Rage",t:'dragon',c:'s',p:0,a:100,u:10,fix:40},
 'mist':{n:"Brume",t:'glace',c:'x',p:0,a:0,u:30,f:"mist"},
 'transform':{n:"Morphing",t:'normal',c:'x',p:0,a:0,u:10,f:"form"},
 'sharpen':{n:"Affûtage",t:'normal',c:'x',p:0,a:0,u:30,up:"atk1"},
 'conversion':{n:"Conversion",t:'normal',c:'x',p:0,a:0,u:30,f:"conv"},
 'sky-attack':{n:"Piqué",t:'vent',c:'p',p:140,a:90,u:5,crit:1,se:[30, "fl"],ch:"s’entoure d’une vive lumière"},
 'thunderbolt':{n:"Tonnerre",t:'foudre',c:'s',p:90,a:100,u:15,se:[10, "par"]},
 'toxic':{n:"Toxik",t:'poison',c:'x',p:0,a:90,u:10,st:"tox"},
 'fire-blast':{n:"Déflagration",t:'braise',c:'s',p:110,a:85,u:5,se:[10, "brn"]},
 'mega-drain':{n:"Méga-Sangsue",t:'seve',c:'s',p:40,a:100,u:15,drain:1},
 'bubble-beam':{n:"Bulles d’O",t:'maree',c:'s',p:65,a:100,u:20,se:[10, "spe1"]},
 'rock-slide':{n:"Éboulement",t:'roche',c:'p',p:75,a:90,u:10,se:[30, "fl"]},
 'rock-tomb':{n:"Tomberoche",t:'roche',c:'p',p:60,a:95,u:15,se:[100, "spe1"]},
 'surf':{n:"Surf",t:'maree',c:'s',p:90,a:100,u:15},
 'fly':{n:"Vol",t:'vent',c:'p',p:90,a:95,u:15,ch:"s’envole très haut",semi:1},
 'cut':{n:"Coupe",t:'normal',c:'p',p:50,a:95,u:30},
 'strength':{n:"Force",t:'normal',c:'p',p:80,a:100,u:15},
 'flash':{n:"Flash",t:'normal',c:'x',p:0,a:100,u:20,dn:"acc1"},
 'brick-break':{n:"Casse-Brique",t:'combat',c:'p',p:75,a:100,u:15},
 'aerial-ace':{n:"Aéropique",t:'vent',c:'p',p:60,a:0,u:20},
 'shadow-ball':{n:"Ball’Ombre",t:'spectre',c:'s',p:80,a:100,u:15,se:[20, "spd1"]},
 'will-o-wisp':{n:"Feu Follet",t:'braise',c:'x',p:0,a:85,u:15,st:"brn"}
};
// Attaque et Défense Spéciales de chaque espèce, puis attaques apprises (le nombre est le niveau), dans l'ordre des numéros
const SPECIAL='65/65 80/80 100/100 60/50 80/65 109/85 50/64 65/80 85/105 20/20 25/25 90/80 20/20 25/25 45/80 35/35 50/50 70/70 25/35 50/70 31/31 61/61 40/54 65/79 50/50 90/80 20/30 45/55 40/40 55/55 75/85 40/40 55/55 85/75 60/65 95/90 50/65 81/100 45/25 85/50 30/40 65/75 75/65 85/75 110/90 45/55 60/80 40/55 90/75 35/45 50/70 40/40 65/65 65/50 95/80 35/45 60/70 70/50 100/80 40/40 50/50 70/90 105/55 120/70 135/95 35/35 50/60 65/85 70/30 85/45 100/70 50/100 80/120 30/30 45/45 55/65 65/65 80/80 40/40 100/80 95/55 120/70 58/62 35/35 60/60 45/70 70/95 40/50 65/100 45/25 85/45 100/35 115/55 130/75 30/45 43/90 73/115 25/25 50/50 55/55 80/80 60/45 125/75 40/50 50/80 35/110 35/110 60/75 60/45 85/70 30/30 45/45 35/105 100/40 40/80 70/25 95/45 35/50 65/80 70/55 100/85 100/120 55/80 115/95 95/85 100/85 55/70 40/70 15/20 60/100 85/95 48/48 45/65 110/95 110/95 95/110 85/75 90/55 115/70 55/45 65/70 60/75 65/110 95/125 125/90 125/85 50/50 70/70 100/100 154/90 100/100'.split(' ').map(s=>s.split('/').map(Number));
const LEARN=`tackle1 growl1 leech-seed7 vine-whip13 poison-powder20 razor-leaf27 growth34 sleep-powder41 solar-beam48
tackle1 growl1 leech-seed1 vine-whip13 poison-powder22 razor-leaf30 growth38 sleep-powder46 solar-beam54
tackle1 growl1 leech-seed1 vine-whip1 poison-powder22 razor-leaf30 growth43 sleep-powder55 solar-beam65
scratch1 growl1 ember9 leer15 rage22 slash30 flamethrower38 fire-spin46
scratch1 growl1 ember1 leer15 rage24 slash33 flamethrower42 fire-spin56
scratch1 growl1 ember1 leer1 rage24 slash36 flamethrower46 fire-spin55
tackle1 tail-whip1 bubble8 water-gun15 bite22 withdraw28 skull-bash35 hydro-pump42
tackle1 tail-whip1 bubble1 water-gun15 bite24 withdraw31 skull-bash39 hydro-pump47
tackle1 tail-whip1 bubble1 water-gun1 bite24 withdraw31 skull-bash42 hydro-pump52
tackle1 string-shot1
harden1
confusion1 poison-powder15 stun-spore16 sleep-powder17 supersonic21 whirlwind26 psybeam32
poison-sting1 string-shot1
harden1
fury-attack1 focus-energy16 twineedle20 rage25 pin-missile30 agility35
gust1 sand-attack5 quick-attack12 whirlwind19 wing-attack28 agility36 mirror-move44
gust1 sand-attack1 quick-attack12 whirlwind21 wing-attack31 agility40 mirror-move49
gust1 sand-attack1 quick-attack1 whirlwind21 wing-attack31 agility44 mirror-move54
tackle1 tail-whip1 quick-attack7 hyper-fang14 focus-energy23 super-fang34
tackle1 tail-whip1 quick-attack1 hyper-fang14 focus-energy27 super-fang41
peck1 growl1 leer9 fury-attack15 mirror-move22 drill-peck29 agility36
peck1 growl1 leer1 fury-attack15 mirror-move25 drill-peck34 agility43
wrap1 leer1 poison-sting10 bite17 glare24 screech31 acid38
wrap1 leer1 poison-sting1 bite17 glare27 screech36 acid47
thunder-shock1 growl1 thunder-wave9 quick-attack16 swift26 agility33 thunder43
thunder-shock1 growl1 thunder-wave1
scratch1 sand-attack10 slash17 poison-sting24 swift31 fury-swipes38
scratch1 sand-attack1 slash17 poison-sting27 swift36 fury-swipes47
growl1 tackle1 scratch8 poison-sting14 tail-whip21 bite29 fury-swipes36 double-kick43
growl1 tackle1 scratch1 poison-sting14 tail-whip23 bite32 fury-swipes41 double-kick50
tackle1 scratch1 tail-whip1 body-slam1 poison-sting14
leer1 tackle1 horn-attack8 poison-sting14 focus-energy21 fury-attack29 horn-drill36 double-kick43
leer1 tackle1 horn-attack1 poison-sting14 focus-energy23 fury-attack32 horn-drill41 double-kick50
tackle1 horn-attack1 poison-sting1 thrash1
pound1 growl1 sing13 double-slap18 minimize24 metronome31 defense-curl39 light-screen48
sing1 double-slap1 minimize1 metronome1
ember1 tail-whip1 quick-attack16 roar21 confuse-ray28 flamethrower35 fire-spin42
ember1 tail-whip1 quick-attack1 roar1
sing1 pound9 disable14 defense-curl19 double-slap24 rest29 body-slam34 double-edge39
sing1 disable1 defense-curl1 double-slap1
leech-life1 supersonic10 bite15 confuse-ray21 wing-attack28 haze36
leech-life1 screech1 bite1 supersonic10 confuse-ray21 wing-attack32 haze43
absorb1 poison-powder15 stun-spore17 sleep-powder19 acid24 petal-dance33 solar-beam46
absorb1 poison-powder1 stun-spore1 sleep-powder19 acid28 petal-dance38 solar-beam52
acid1 petal-dance1 poison-powder15 stun-spore17 sleep-powder19
scratch1 stun-spore13 leech-life20 spore27 slash34 growth41
scratch1 stun-spore1 leech-life1 spore30 slash39 growth48
tackle1 disable1 poison-powder24 leech-life27 stun-spore30 psybeam35 sleep-powder38 psychic43
tackle1 disable1 poison-powder1 leech-life1 stun-spore30 psybeam38 sleep-powder43 psychic50
scratch1 growl15 dig19 sand-attack24 slash31 earthquake40
scratch1 growl1 dig1 sand-attack24 slash35 earthquake47
scratch1 growl1 bite12 pay-day17 screech24 fury-swipes33 slash44
scratch1 growl1 bite1 screech1 pay-day17 fury-swipes37 slash51
scratch1 tail-whip28 disable31 confusion36 fury-swipes43 hydro-pump52
scratch1 tail-whip1 disable1 confusion39 fury-swipes48 hydro-pump59
scratch1 leer1 karate-chop15 fury-swipes21 focus-energy27 seismic-toss33 thrash39
scratch1 leer1 karate-chop1 fury-swipes1 focus-energy27 seismic-toss37 thrash46
bite1 roar1 ember18 leer23 take-down30 agility39 flamethrower50
roar1 ember1 leer1 take-down1
bubble1 hypnosis16 water-gun19 double-slap25 body-slam31 amnesia38 hydro-pump45
bubble1 hypnosis1 water-gun1 double-slap26 body-slam33 amnesia41 hydro-pump49
hypnosis1 water-gun1 double-slap1 body-slam1
teleport1
teleport1 confusion1 disable1 psybeam27 recover31 psychic38 reflect42
teleport1 confusion1 disable1 psybeam27 recover31 psychic38 reflect42
karate-chop1 low-kick20 leer25 focus-energy32 seismic-toss39 submission46
karate-chop1 low-kick1 leer1 focus-energy36 seismic-toss44 submission52
karate-chop1 low-kick1 leer1 focus-energy36 seismic-toss44 submission52
vine-whip1 growth1 wrap13 poison-powder15 sleep-powder18 stun-spore21 acid26 razor-leaf33 slam42
vine-whip1 growth1 wrap1 poison-powder15 sleep-powder18 stun-spore23 acid29 razor-leaf38 slam49
stun-spore1 acid1 razor-leaf1 wrap13 poison-powder15 sleep-powder18
acid1 supersonic7 wrap13 poison-sting18 water-gun22 constrict27 barrier33 screech40 hydro-pump48
acid1 supersonic1 wrap1 poison-sting18 water-gun22 constrict27 barrier35 screech43 hydro-pump50
tackle1 defense-curl11 rock-throw16 self-destruct21 harden26 earthquake31 explosion36
tackle1 defense-curl1 rock-throw16 self-destruct21 harden29 earthquake36 explosion43
tackle1 defense-curl1 rock-throw16 self-destruct21 harden29 earthquake36 explosion43
ember1 tail-whip30 stomp32 growl35 fire-spin39 take-down43 agility48
ember1 tail-whip1 stomp1 growl1 fire-spin39 take-down47 agility55
confusion1 disable18 headbutt22 growl27 water-gun33 amnesia40 psychic48
confusion1 disable1 headbutt1 growl27 water-gun33 withdraw37 amnesia44 psychic55
tackle1 sonic-boom21 thunder-shock25 supersonic29 thunder-wave35 swift41 screech47
tackle1 sonic-boom1 thunder-shock1 supersonic29 thunder-wave38 swift46 screech54
peck1 sand-attack1 leer7 fury-attack15 swords-dance23 agility31 slash39
peck1 growl20 fury-attack24 drill-peck30 rage36 tri-attack40 agility44
peck1 growl1 fury-attack1 drill-peck30 rage39 tri-attack45 agility51
headbutt1 growl30 aurora-beam35 rest40 take-down45 ice-beam50
headbutt1 growl1 aurora-beam1 rest44 take-down50 ice-beam56
pound1 disable1 poison-gas30 minimize33 sludge37 harden42 screech48 acid-armor55
pound1 disable1 poison-gas1 minimize33 sludge37 harden45 screech53 acid-armor60
tackle1 withdraw1 supersonic18 clamp23 aurora-beam30 leer39 ice-beam50
withdraw1 supersonic1 clamp1 aurora-beam1 spike-cannon50
lick1 confuse-ray1 night-shade1 hypnosis27 dream-eater35
lick1 confuse-ray1 night-shade1 hypnosis29 dream-eater38
lick1 confuse-ray1 night-shade1 hypnosis29 dream-eater38
tackle1 screech1 bind15 rock-throw19 rage25 slam33 harden43
pound1 hypnosis1 disable12 confusion17 headbutt24 poison-gas29 psychic32 meditate37
pound1 hypnosis1 disable1 confusion1 headbutt24 poison-gas33 psychic37 meditate43
bubble1 leer1 vice-grip20 guillotine25 stomp30 crabhammer35 harden40
bubble1 leer1 vice-grip1 guillotine25 stomp34 crabhammer42 harden49
tackle1 screech1 sonic-boom17 self-destruct22 light-screen29 swift36 explosion43
tackle1 screech1 sonic-boom1 self-destruct22 light-screen29 swift40 explosion50
barrage1 hypnosis1 reflect25 leech-seed28 stun-spore32 poison-powder37 solar-beam42 sleep-powder48
barrage1 hypnosis1 stomp28
bone-club1 growl1 leer25 focus-energy31 thrash38 bonemerang43 rage46
bone-club1 growl1 leer1 focus-energy1 thrash41 bonemerang48 rage55
double-kick1 meditate1 rolling-kick33 jump-kick38 focus-energy43 high-jump-kick48 mega-kick53
comet-punch1 agility1 fire-punch33 ice-punch38 thunder-punch43 mega-punch48 counter53
wrap1 supersonic1 stomp7 disable15 defense-curl23 slam31 screech39
tackle1 smog1 sludge32 smokescreen37 self-destruct40 haze45 explosion48
tackle1 smog1 sludge1 smokescreen39 self-destruct43 haze49 explosion53
horn-attack1 stomp30 tail-whip35 fury-attack40 horn-drill45 leer50 take-down55
horn-attack1 stomp1 tail-whip1 fury-attack1 horn-drill48 leer55 take-down64
pound1 double-slap1 sing24 growl30 minimize38 defense-curl44 light-screen48 double-edge54
constrict1 bind1 absorb29 poison-powder32 stun-spore36 sleep-powder39 slam45 growth49
comet-punch1 rage1 bite26 tail-whip31 mega-punch36 leer41 dizzy-punch46
bubble1 smokescreen19 leer24 water-gun30 agility37 hydro-pump45
bubble1 smokescreen1 leer24 water-gun30 agility41 hydro-pump52
peck1 tail-whip1 supersonic19 horn-attack24 fury-attack30 waterfall37 horn-drill45 agility54
peck1 tail-whip1 supersonic1 horn-attack24 fury-attack30 waterfall39 horn-drill48 agility54
tackle1 water-gun17 harden22 recover27 swift32 minimize37 light-screen42 hydro-pump47
tackle1 water-gun1 harden1
confusion1 barrier1 light-screen23 double-slap31 meditate39 substitute47
quick-attack1 leer17 focus-energy20 double-team24 slash29 swords-dance35 agility42
pound1 lovely-kiss1 lick18 double-slap23 ice-punch31 body-slam39 thrash47 blizzard58
quick-attack1 leer1 thunder-shock34 screech37 thunder-punch42 light-screen49 thunder54
ember1 leer36 confuse-ray39 fire-punch43 smokescreen48 smog52 flamethrower55
vice-grip1 seismic-toss25 guillotine30 focus-energy36 harden43 slash49 swords-dance54
tackle1 stomp21 tail-whip28 leer35 rage44 take-down51
splash1 tackle15
bite1 dragon-rage1 leer1 hydro-pump1 hyper-beam52
water-gun1 growl1 sing16 mist20 body-slam25 confuse-ray31 ice-beam38 hydro-pump46
transform1
tackle1 sand-attack1 quick-attack27 tail-whip31 bite37 take-down45
tackle1 sand-attack1 quick-attack1 water-gun1 tail-whip37 bite40 acid-armor42 haze44 mist48 hydro-pump54
tackle1 sand-attack1 quick-attack1 thunder-shock1 tail-whip37 thunder-wave40 double-kick42 agility44 pin-missile48 thunder54
tackle1 sand-attack1 quick-attack1 ember1 tail-whip37 bite40 leer42 fire-spin44 rage48 flamethrower54
tackle1 sharpen1 conversion1 psybeam23 recover28 agility35 tri-attack42
water-gun1 withdraw1 horn-attack34 leer39 spike-cannon46 hydro-pump53
water-gun1 withdraw1 horn-attack1 leer39 spike-cannon44 hydro-pump49
scratch1 harden1 absorb34 slash39 leer44 hydro-pump49
scratch1 harden1 absorb1 slash39 leer46 hydro-pump53
wing-attack1 agility1 supersonic33 bite38 take-down45 hyper-beam54
headbutt1 amnesia1 rest1 body-slam35 harden41 double-edge48 hyper-beam56
peck1 ice-beam1 blizzard51 agility55 mist60
thunder-shock1 drill-peck1 thunder51 agility55 light-screen60
peck1 fire-spin1 leer51 agility55 sky-attack60
wrap1 leer1 thunder-wave10 agility20 slam30 dragon-rage40 hyper-beam50
wrap1 leer1 thunder-wave1 agility20 slam35 dragon-rage45 hyper-beam55
wrap1 leer1 thunder-wave1 agility1 slam35 dragon-rage45 hyper-beam60
confusion1 disable1 swift1 psychic1 barrier63 recover70 mist75 amnesia81
pound1 transform10 mega-punch20 metronome30 psychic40`.split('\n').map(l=>l.split(' ').map(e=>{const m=e.match(/^(.+?)(\d+)$/);return[+m[2],m[1]]}));
