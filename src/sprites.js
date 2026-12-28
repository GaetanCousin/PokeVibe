const spriteCache = {};

const SPRITE_HOST = "https://" + "githubusercontent.com";
const SPRITE_PATH = "/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/";

function drawPokemonSprite(ctx, id, isBack, x, y, size) {
  const num = (typeof dex === "function" && dex(id)) ? dex(id).num : (Number(id) || 25);
  const folder = isBack ? "animated/back" : "animated";
  const url = `${SPRITE_HOST}${SPRITE_PATH}${folder}/${num}.gif`;

  if (!spriteCache[url]) {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = url;
    spriteCache[url] = img;
  }

  const img = spriteCache[url];
  if (img.complete && img.naturalWidth > 0) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, x, y, size, size);
  }
}
