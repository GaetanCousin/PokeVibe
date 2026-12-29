/* Images des créatures. Source principale : la planche locale (découpe dans MONSTERS, tilesetConfig.js).
   Si elle est introuvable ou bloquée, on revient aux images en ligne ci-dessous. */
const monsterCache = {};

// kind : 'dex', 'bag', 'front' ou 'back'. Renvoie un canvas détouré, ou null si la planche n'est pas prête.
function monster(id, kind, shiny) {
  const src = SHEET[MONSTERS.img], n = dex(id).id, k = MONSTERS[kind];
  if (!src || !(n >= 1 && n <= MONSTERS.count)) return null;
  const key = n + kind + (shiny && k.shiny ? 'S' : '');
  return monsterCache[key] ??= layer(k.s, k.s, x => {
    const s = k.s, sx = MONSTERS.x + (n - 1) % MONSTERS.cols * MONSTERS.w + k.dx + (shiny && k.shiny || 0);
    const sy = MONSTERS.y + Math.floor((n - 1) / MONSTERS.cols) * MONSTERS.h + k.dy;
    const data = src.getContext('2d').getImageData(sx, sy, s, s), p = new Uint32Array(data.data.buffer);
    // Un trait de séparation peut déborder sur la première colonne d'une icône
    if (s === 32 && p[0] !== p[1]) for (let i = 1; i < s; i++) { if (p[i * s] !== p[0]) break; if (i === s - 1) for (let j = 0; j < s; j++) p[j * s] = p[1]; }
    // Couleur de fond = la plus fréquente sur le bord de la case
    const count = new Map(); let bg = p[0], best = 0;
    for (let i = 0; i < s; i++) for (const q of [i, (s - 1) * s + i, i * s, i * s + s - 1]) {
      const c = (count.get(p[q]) || 0) + 1; count.set(p[q], c); if (c > best) { best = c; bg = p[q]; }
    }
    if (s === 32) { // icônes : le blanc sert aussi aux yeux et aux ventres, on n'efface que ce qui touche le bord
      const todo = [];
      for (let i = 0; i < s; i++) todo.push(i, (s - 1) * s + i, i * s, i * s + s - 1);
      while (todo.length) {
        const q = todo.pop(); if (p[q] !== bg) continue; p[q] = 0;
        const c = q % s; if (c) todo.push(q - 1); if (c < s - 1) todo.push(q + 1); if (q >= s) todo.push(q - s); if (q < s * (s - 1)) todo.push(q + s);
      }
    } else for (let q = 0; q < p.length; q++) if (p[q] === bg) p[q] = 0;
    // En combat, les pieds touchent le bas de l'image
    let low = p.length - 1; if (s === 64) while (low > 0 && !p[low]) low--;
    x.putImageData(data, 0, s - 1 - Math.floor(low / s));
  });
}

// Grande image de combat, 96 px : cases de 96 x 103, 8 par ligne. Les espèces de DOUBLE ont deux cases, la seconde est le mâle
const DOUBLE = [3, 12, 19, 20, 25, 26, 41, 42, 44, 45, 64, 65, 84, 85, 97, 111, 112, 118, 119, 123, 129, 130], grandCache = {};
function grand(id, back, shiny) {
  const n = dex(id).id, name = (back ? 'back' : 'front') + (shiny ? 'S' : ''), src = n >= 1 && n <= 151 && wantSheet(name);
  if (!src) return null;
  return grandCache[name + n] ??= layer(96, 96, x => {
    const k = n - 1 + DOUBLE.filter(d => d <= n).length, d = src.getContext('2d').getImageData(k % 8 * 96, Math.floor(k / 8) * 103, 96, 96), p = new Uint32Array(d.data.buffer), bg = p[0];
    for (let q = 0; q < p.length; q++) if (p[q] === bg) p[q] = 0;
    let low = p.length - 1; while (low > 0 && !p[low]) low--;
    x.putImageData(d, 0, 95 - Math.floor(low / 96)); // les pieds touchent le bas
  });
}
// Côté d'affichage d'une créature quand la place est prévue pour une image de 64 px
const spread = (im, z, H) => im.width === 96 && !im.src ? H >= 300 ? 192 : 96 : z; // H : hauteur du canvas de combat

// Adresse utilisable dans une balise img. kind : 'dex' (carnet) ou 'bag' (équipe)
const iconData = {};
function iconURL(id, kind = 'bag') {
  const c = monster(id, kind);
  return c ? iconData[kind + dex(id).id] ??= c.toDataURL() : remoteIcon(id);
}

const spriteCache = {};

const HOST = "https://" + "raw." + "githubusercontent.com";
const PATH = "/PokeAPI/sprites/master/sprites/pokemon";

function getNum(id) {
  return (typeof dex === "function" && dex(id)) ? dex(id).num : (Number(id) || 25);
}

// Utilisé par battle.js pour les icônes dans le menu Équipe
function remoteIcon(id) {
  const num = getNum(id);
  return `${HOST}${PATH}/versions/generation-viii/icons/${num}.png`;
}

// Utilisé par battle.js (et main.js/map.js) pour obtenir l'objet Image
function creature(id, isBack) {
  const num = getNum(id);
  const folder = isBack ? "animated/back" : "animated";
  const url = `${HOST}${PATH}/versions/generation-v/black-white/${folder}/${num}.gif`;

  if (!spriteCache[url]) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    // Si le GIF animé n'existe pas, bascule automatiquement sur le PNG fixe
    img.onerror = () => {
      const staticFolder = isBack ? "back/" : "";
      img.src = `${HOST}${PATH}/versions/generation-v/black-white/${staticFolder}${num}.png`;
    };
    img.src = url;
    spriteCache[url] = img;
  }

  return spriteCache[url];
}
