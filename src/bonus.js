// Écrit par outils/donnees.py à partir de data/mods_and_overrides_gen1.json. Ne pas modifier à la main
// ct : voir CT_FROM (ct.js). objets : textes, prix, badges. lots : [espèce, niveau, jetons] en plus au Casino
const BONUS={
 ct:{"ct51":{"k":"rock-tomb","to":"RSCDA","at":["r3",2,19]},"ct52":{"k":"brick-break","to":"CNRSE","at":["r9",23,19]},"ct53":{"k":"aerial-ace","to":"VBNC","at":["r6",6,25]},"ct54":{"k":"shadow-ball","to":"HYPNM","at":["r8",2,19]},"ct55":{"k":"will-o-wisp","to":"FH","at":["ruine",9,21]},"ct56":{"k":"flamethrower","to":"FDN","p":9000,"need":4}},
 objets:{
  baie:{"n":"Baie Rouge","p":"Baies Rouges","d":"Rend 30 % des PV quand ils sont bas. Se mange une seule fois.","price":150},
  prune:{"n":"Baie Claire","p":"Baies Claires","d":"Guérit un statut dès qu’il apparaît. Se mange une seule fois.","price":200},
  bandeau:{"n":"Bandeau Rouge","p":"Bandeaux Rouges","d":"Dégâts infligés +10 %.","price":4000,"need":2},
  plastron:{"n":"Plastron","p":"Plastrons","d":"Dégâts reçus −10 %.","price":4000,"need":2},
  plume:{"n":"Plume Vive","p":"Plumes Vives","d":"Vitesse +15 %.","price":3500,"need":2},
  griffe2:{"n":"Griffe Fine","p":"Griffes Fines","d":"Coups critiques bien plus fréquents.","price":4500,"need":4},
  pain:{"n":"Miche Dorée","p":"Miches Dorées","d":"Rend un peu de PV à chaque tour."},
  grelot:{"n":"Grelot","p":"Grelots","d":"Expérience gagnée +30 %."},
  multiexp:{"n":"Multi Exp","p":"Multi Exp","d":"Son porteur reçoit 50 % de l’expérience en plus, sans se battre. À partager s’il y a deux porteurs."},
  piece:{"n":"Pièce Fétiche","p":"Pièces Fétiches","d":"Coins gagnés en combat +50 %, si la créature est dans l’équipe."},
  focus:{"n":"Ruban Tenace","p":"Rubans Tenaces","d":"À pleins PV, survit une fois par combat à un coup fatal."},
  braisel:{"n":"Braise Éternelle","p":"Braises Éternelles","d":"Attaques Feu +15 %.","price":3000,"need":3},
  perle:{"n":"Perle des Marées","p":"Perles des Marées","d":"Attaques Eau +15 %.","price":3000,"need":3},
  graine:{"n":"Graine Ancienne","p":"Graines Anciennes","d":"Attaques Plante +15 %.","price":3000,"need":3},
  galet:{"n":"Galet Lisse","p":"Galets Lisses","d":"Attaques Roche +15 %."},
  fiole:{"n":"Fiole Violette","p":"Fioles Violettes","d":"Attaques Poison +15 %."},
  miroir:{"n":"Miroir Fêlé","p":"Miroirs Fêlés","d":"Attaques Psy +15 %."},
  argile:{"n":"Argile Cuite","p":"Argiles Cuites","d":"Attaques Sol +15 %."},
  ecaille:{"n":"Écaille Lustrée","p":"Écailles Lustrées","d":"Réduit d’un quart les coups très efficaces."},
  noire:{"n":"Lanterne Noire","p":"Lanternes Noires","d":"Dégâts infligés +25 %, mais chaque coup porté coûte un peu de PV."},
  flamme:{"n":"Flamme du Phare","p":"Flammes du Phare","d":"Dégâts infligés +10 %, et rend un peu de PV à chaque tour."},
  pile:{"n":"Pile Usée","p":"Piles Usées","d":"Attaques Électrik +15 %.","price":3000,"need":3},
  vitdfs:{"n":"Zinc","p":"Zincs","d":"+10 EV en Défense Spéciale, jusqu’à 100.","price":2500}},
 lots:[[30,17,1000],[33,17,1000],[127,20,2000]]
};
