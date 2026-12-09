const registry = new Map();
const baseUrl = import.meta.env?.BASE_URL ?? "/";

export function defineSprite(key, file, tint) {
  registry.set(key, { url: `${baseUrl}sprites/${file}`, tint, image: null });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`failed to load sprite: ${src}`));
    img.src = src;
  });
}

async function loadTinted(entry) {
  if (!entry.tint) return loadImage(entry.url);
  try {
    const res = await fetch(entry.url);
    if (!res.ok) throw new Error(String(res.status));
    const text = await res.text();
    const tinted = text.replaceAll("currentColor", entry.tint);
    const blob = new Blob([tinted], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    try {
      return await loadImage(url);
    } finally {
      URL.revokeObjectURL(url);
    }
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