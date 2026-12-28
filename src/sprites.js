const spriteCache = {};

function drawPokemonSprite(ctx, id, isBack, x, y, size) {
  const folder = isBack ? "animated/back" : "animated";
  const url = `https://githubusercontent.com{folder}/${id}.gif`;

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
