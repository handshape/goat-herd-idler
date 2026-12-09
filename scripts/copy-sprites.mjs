import { copyFile, mkdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const iconsDir = join(root, "node_modules", "lucide-static", "icons");
const outDir = join(root, "public", "sprites");

const ICONS = [
  "tree-deciduous",
  "cup-soda",
  "mountain",
  "fence",
  "wheat",
  "trash-2",
  "banana",
  "keyboard",
  "pizza"
];

await mkdir(outDir, { recursive: true });

let copied = 0;
for (const icon of ICONS) {
  const src = join(iconsDir, `${icon}.svg`);
  try {
    await readFile(src);
    await copyFile(src, join(outDir, `${icon}.svg`));
    copied += 1;
  } catch {
    console.error(`missing icon: ${icon}`);
  }
}

console.log(`copied ${copied}/${ICONS.length} sprites to public/sprites`);