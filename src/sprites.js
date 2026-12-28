const spriteCache = {};

const HOST = "https://" + "raw." + "githubusercontent.com";
const PATH = "/PokeAPI/sprites/master/sprites/pokemon";

function getNum(id) {
  return (typeof dex === "function" && dex(id)) ? dex(id).num : (Number(id) || 25);
}

// Utilisé par battle.js pour les icônes dans le menu Équipe
function iconURL(id) {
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
