const registry = new Map();
const baseUrl = import.meta.env?.BASE_URL ?? "/";

export function defineSprite(key, file, tint) {
  registry.set(key, {
    url: `${baseUrl}sprites/${file}`,
    tint,
    compressed: file.endsWith(".svgz"),
    image: null
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`failed to load sprite: ${src}`));
    img.src = src;
  });
}

async function decompressGzip(buffer) {
  if (typeof DecompressionStream !== "function") {
    throw new Error("DecompressionStream unavailable");
  }
  const stream = new Blob([buffer]).stream().pipeThrough(new DecompressionStream("gzip"));
  return await new Response(stream).text();
}

async function loadTinted(entry) {
  if (!entry.tint && !entry.compressed) {
    entry.src = entry.url;
    return loadImage(entry.url);
  }
  try {
    const res = await fetch(entry.url);
    if (!res.ok) throw new Error(String(res.status));
    let text;
    if (entry.compressed) {
      text = await decompressGzip(await res.arrayBuffer());
    } else {
      text = await res.text();
    }
    if (entry.tint) text = text.replaceAll("currentColor", entry.tint);
    const blob = new Blob([text], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    entry.src = url;
    return await loadImage(url);
  } catch {
    return loadImage(entry.url);
  }
}

export async function loadSprites() {
  const results = await Promise.allSettled(
    [...registry.entries()].map(async ([key, entry]) => {
      entry.image = await loadTinted(entry);
    })
  );
  for (const result of results) {
    if (result.status === "rejected") console.warn(result.reason);
  }
}

export function getSprite(key) {
  return registry.get(key)?.image ?? null;
}

export function getSpriteSrc(key) {
  return registry.get(key)?.src ?? null;
}

export function drawSprite(ctx, key, x, y, width, height, options = {}) {
  const image = getSprite(key);
  if (!image) return;
  const { flip = false, alpha = 1 } = options;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(image, -width / 2, -height / 2, width, height);
  ctx.restore();
}