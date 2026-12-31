"""Transforme les fichiers de data/ en scripts du jeu. À relancer après toute modification de data/ :
   python3 outils/donnees.py
Écrit src/donnees.js (rencontres de base, compatibilités des CT, équipes, échanges, boutiques) et src/rencontres-perso.js (ajouts : nuit, météo)."""
import collections, json, pathlib
RACINE = pathlib.Path(__file__).resolve().parent.parent
lire = lambda f: json.loads((RACINE / 'data' / f).read_text(encoding='utf-8'))
compact = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
# Zone du jeu : zones du fichier réunies. Plusieurs étages : moyenne
ZONES = {'r1': ['route-1-area'], 'r2': ['route-2-south'], 'r22': ['route-22-'], 'foret': ['viridian-forest'], 'r3': ['route-3-area'], 'mont1': ['mt-moon-1f'], 'mont2': ['mt-moon-b'],
 'r4': ['route-4-area'], 'v3': ['cerulean-city-area'], 'cap': ['route-24'], 'r25': ['route-25'], 'r5': ['route-5-'], 'r6': ['route-6-'], 'v5': ['vermilion-city-area'], 'r11': ['route-11'], 'taupe': ['digletts'],
 'r9': ['route-9-'], 'r10': ['route-10-'], 'tunnel': ['rock-tunnel'], 'centrale': ['power-plant'], 'r8': ['route-8-'], 'r7': ['route-7-'], 'v6': ['celadon-city-area'], 'tourpk2': ['pokemon-tower-3', 'pokemon-tower-4'],
 'tourpk3': ['pokemon-tower-5', 'pokemon-tower-6', 'pokemon-tower-7'], 'r16': ['route-16'], 'piste': ['route-17'], 'r18': ['route-18'], 'cote': ['route-12'], 'r13': ['route-13'], 'r14': ['route-14'], 'r15': ['route-15'],
 'v7': ['fuchsia-city-area'], 'parc': ['safari'], 'ch19': ['route-19'], 'chenal': ['route-20'], 'grottes': ['seafoam'], 'volcan': ['cinnabar-island-area'], 'ruine': ['mansion-'], 'ch21': ['route-21'], 'village': ['pallet-town-area'],
 'finale': ['victory-road'], 'secrete': ['cerulean-cave']}
EAU = {'village', 'v3', 'cap', 'cote', 'v6', 'piste', 'v5', 'v7', 'parc', 'ch19', 'chenal', 'volcan', 'ch21'}  # zones de la carte où l'on peut pêcher
METHODES = {'walk': 'land', 'surf': 'water', 'old-rod': 'old', 'good-rod': 'good', 'super-rod': 'super'}
rencontres = lire('encounters_gen1.json')
base = {}
for zone, motifs in ZONES.items():
    aires = collections.defaultdict(set); part = collections.defaultdict(lambda: collections.defaultdict(float)); niv = collections.defaultdict(dict)
    for espece, lieux in rencontres.items():
        for lieu in lieux:
            if not any(m in lieu['location_area'] for m in motifs): continue
            for q in lieu['encounters']:
                t = METHODES.get(q['method'])
                if not t or t in ('water', 'old', 'good', 'super') and zone not in EAU: continue
                aires[t].add((lieu['location_area'], lieu['version'])); part[t][espece] += q['chance']
                lo, hi = niv[t].get(espece, (100, 0)); niv[t][espece] = (min(lo, q['min_level']), max(hi, q['max_level']))
    for t in part:
        base.setdefault(zone, {})[t] = sorted(([int(e), *niv[t][e], round(p / len(aires[t]), 2)] for e, p in part[t].items()), key=lambda x: -x[3])
machines = lire('machines_gen1.json')
masque = lambda code: format(sum(1 << int(k) for k, l in machines['by_pokemon'].items() if any(x['code'] == code for x in l)), 'x')
equipe = lambda l: [[p['pokemon_id'], p['level']] + ([p['moves']] if p['moves'] else []) for p in l]
dresseurs = lire('trainers_gen1.json'); dons = lire('gifts_and_trades_gen1.json')
STARTER = {'charmander': 4, 'squirtle': 7, 'bulbasaur': 1}
# Boutiques : noms du fichier → clés du jeu (fx.js, objets.js)
CLES = {'poke-ball': 'lanterne', 'great-ball': 'superb', 'ultra-ball': 'hyperb', 'potion': 'baume', 'super-potion': 'superp', 'hyper-potion': 'hyperp', 'max-potion': 'potionmax', 'full-restore': 'guerison', 'revive': 'rappel', 'antidote': 'antidote', 'paralyze-heal': 'antipara',
 'burn-heal': 'antibrule', 'awakening': 'reveil', 'ice-healer': 'antigel', 'full-heal': 'soin', 'escape-rope': 'corde', 'repel': 'repousse', 'super-repel': 'repousse2', 'max-repel': 'repousse3', 'poke-doll': 'poupee', 'fire-stone': 'pfeu', 'thunder-stone': 'pfoudre', 'water-stone': 'peau', 'leaf-stone': 'pplante',
 'x-accuracy': 'pluspre', 'guard-spec': 'garde', 'dire-hit': 'muscle', 'x-attack': 'plusatk', 'x-defense': 'plusdef', 'x-speed': 'plusvit', 'x-special': 'plusspe', 'ether': 'huile', 'elixir': 'elixir'}
VILLES = {'viridian_city': 'v1', 'pewter_city': 'v2', 'cerulean_city': 'v3', 'vermilion_city': 'v5', 'lavender_town': 'lav', 'celadon_city_dept_store': 'v6', 'saffron_city': 'v4', 'fuchsia_city': 'v7', 'cinnabar_island': 'volcan', 'indigo_plateau': 'plateau'}
boutiques = {}
for ville, b in lire('shops_kanto.json')['shops'].items():
    rayons = [b.get('items', [])] + [l for k, l in b.get('floors', {}).items() if not k.endswith('machines')]
    boutiques[VILLES[ville]] = [b['badges_required'], [CLES[o] for l in rayons for o in l]]
(RACINE / 'src/donnees.js').write_text('// Écrit par outils/donnees.py à partir de data/. Ne pas modifier à la main\n'
 + '// Rencontres : [espèce, niveau min, niveau max, chance en %]. land marche, water surf, old / good / super les trois cannes\nconst ENC_BASE={\n' + ',\n'.join(f' {z}:{compact(t)}' for z, t in base.items()) + '\n};\n'
 + '// CT et CS : [attaque, espèces compatibles (un bit par numéro, en hexadécimal)]\nconst MACHINES={\n' + ',\n'.join(f" {c.lower()}:['{m}','{masque(c)}']" for c, m in machines['catalog'].items()) + '\n};\n'
 + '// Équipes officielles : [espèce, niveau, attaques]\nconst TEAMS={\n' + ',\n'.join(f" '{k}':{compact(equipe(v['team']))}" for k, v in dresseurs.items() if 'team' in v) + '\n};\n'
 + '// Blue, selon son starter\nconst BLUE={\n' + ',\n'.join(f" '{k}':{{{','.join(f'{STARTER[s]}:{compact(equipe(t))}' for s, t in v.items())}}}" for k, v in dresseurs['blue']['battles'].items()) + '\n};\n'
 + '// Boutiques : [badges requis, objets]\nconst SHOPS=' + compact(boutiques) + ';\n'
 + 'const TRADES=' + compact([[t['give_id'], t['receive_id'], t['location']] for t in dons['trades']]) + ';\n', encoding='utf-8')
perso = lire('encounters_custom.json')
(RACINE / 'src/rencontres-perso.js').write_text('// Écrit par outils/donnees.py à partir de data/encounters_custom.json. Bonus du jeu, ajoutés aux rencontres de base : vider la liste les retire\n'
 + '// [zone, milieu, espèce, condition, chance]. Condition : j jour, n nuit, p pluie ou orage, o orage, s neige, b brume\nconst ENC_PERSO=[\n' + ',\n'.join(' ' + compact([p['zone'], p['milieu'], p['pokemon_id'], p['condition'], p['chance']]) for p in perso['rencontres']) + '\n];\n', encoding='utf-8')
print(len(base), 'zones,', sum(len(t) for z in base.values() for t in z.values()), 'entrées de base,', len(perso['rencontres']), 'ajouts')
