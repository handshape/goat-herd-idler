# Goat Herd Idler

An idle game about a goatherd, a hill, and the slow accumulation of everything.
The goats earn coins while you do nothing, the city panics about things nobody
can control, and every alarming headline distills a little Zen into the
goatherd's tea — which, if you're lucky, leads to ascension.

## Running

```sh
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
npm run preview  # serve the production build
npm run sprites  # re-copy lucide icons into public/sprites
```

Deployment is automatic: pushes to `main` build and publish to GitHub Pages
via `.github/workflows/deploy.yml`.

## How the game works

**Coins and goats.** Every goat produces coins. Upgrades multiply income, and
city news raises Panic, which adds up to +100% income (capped at 50).

**News bubbles.** Every 3–6 seconds a headline bubble spawns over the city,
granting +1 Panic and Zen (`1 + Zen Garden level`). Bubbles are the only
source of Zen.

**Coin upgrades** (shop on the right):

| Upgrade | Effect | Unlock |
| --- | --- | --- |
| Buy Goat | +1 goat (cap 30) | — |
| Clover Snacks | +50% coins per goat / level | — |
| Comfy Beds | goats act 20% more often / level | — |
| Pasture Radio | goats act 30% more often / level | 8 goats |
| Wildflower Meadow | +0.5 base coins per goat / level | 50 Zen earned |
| Reinforced Fences | 20% fewer goats lost while away / level | 15 goats |
| Golden Whistle | +10% global income / level | — |
| Silver Bells | +10% global income / level | 250 Zen earned |

**Zen upgrades** (Serenity panel):

| Upgrade | Effect | Unlock |
| --- | --- | --- |
| Lotus Cushion | +5% global income / level | — |
| Zen Garden | +1 Zen per bubble / level | — |
| Morning Mantra | +20% global income / level | 65 Zen earned |

**Goatherd forms.** The goatherd advances through four forms based on
*cumulative* Zen earned (spending Zen never devolves them). Thresholds are
calibrated to the ~13.3 Zen/minute bubble rate:

| Form | Zen earned | ~Time |
| --- | --- | --- |
| Goatherd | 0 | start |
| Meditating | 65 | ~5 min |
| Elevated | 265 | ~20 min |
| Ascended | 800 | ~60 min |

**City disasters.** Roughly once every 10 minutes (6–14 min jitter), one of ten
visual events strikes the skyline: window fires, building and city blackouts,
rooftop smoke, power surges, explosions, fire alarms, wiring flicker, and
electrical sparks. Purely cosmetic — they don't affect the economy.

**Offline progress.** While away, the herd earns at half rate (capped at 8
hours) and some goats may wander off; Reinforced Fences reduce the losses.

**Saving.** Progress autosaves to `localStorage` every 10 seconds (and on tab
hide/close). The intro modal appears on first start and after a reset.

## Project layout

```
index.html            page shell: #play (canvas + HUD) left, #shop-root right
src/
  main.js             boot, sprite registration, game loop wiring
  loop.js             requestAnimationFrame loop
  state.js            game state, economy math, save/load, unlock gating
  scene.js            scene composition, props, garbage, coin pops
  style.css           custom styles + DaisyUI import + goatherd theme
  data/               upgrades, headlines, fates definitions
  entities/           city (skyline + disasters), goats, herder (forms), bubbles
  render/             canvas sprite loader (svg + svgz), drawing helpers
  ui/                 HUD/shop rendering, intro modal
  vendor/             vendored DaisyUI 5.8.3 (MIT, see LICENSE)
public/sprites/       SVG/SVGZ art served as-is
scripts/              copy-sprites.mjs (lucide icon refresh)
```

## Sprites and svgz

Art lives in `public/sprites`. Large files use `.svgz` (gzip-compressed SVG):
browsers can't render those directly, so the sprite loader fetches them and
decompresses at runtime with `DecompressionStream`, then applies tints by
replacing `currentColor`. To edit a compressed sprite:

```sh
gunzip -k public/sprites/goatherd.svgz   # recover the .svg source
```

Custom art (goatherd forms, tree, goat) is committed directly; the small
lucide icons can be refreshed with `npm run sprites`.

## UI and styling

The interface is plain CSS (`src/style.css`) — no framework. DaisyUI 5.8.3 is
vendored under `src/vendor/` and imported once; it currently styles the intro
modal via a custom `[data-theme="goatherd"]` palette (dark purple bases, warm
gold primary) that matches the game.