import { createCity } from "./entities/city.js";
import { createBubbleSystem } from "./entities/bubbles.js";
import { createGoat, updateGoat, drawGoat } from "./entities/goat.js";
import { createHerder, updateHerder, drawHerder } from "./entities/herder.js";
import { drawSprite } from "./render/sprites.js";
import { herdSize } from "./state.js";
import { HEADLINES } from "./data/headlines.js";
import { christmas } from "./theme.js";

export const WIDTH = 1280;
export const HEIGHT = 720;
const HORIZON = 432;

const DAY_LENGTH_SECONDS = 240;
const START_PHASE = 0.68; // golden hour, so the first sunset arrives quickly

// Sky gradient keyframes across the day (phase 0..1, midnight at 0).
const SKY_KEYS = [
  { t: 0.0, top: [18, 20, 52], mid: [30, 32, 72], bottom: [46, 42, 92] },
  { t: 0.2, top: [255, 183, 120], mid: [255, 205, 150], bottom: [255, 226, 180] },
  { t: 0.3, top: [120, 180, 235], mid: [170, 210, 245], bottom: [210, 235, 250] },
  { t: 0.5, top: [90, 160, 230], mid: [150, 200, 240], bottom: [200, 230, 250] },
  { t: 0.7, top: [255, 243, 214], mid: [255, 217, 142], bottom: [255, 184, 119] },
  { t: 0.8, top: [255, 150, 100], mid: [230, 110, 110], bottom: [150, 80, 120] },
  { t: 0.88, top: [40, 36, 80], mid: [50, 44, 96], bottom: [70, 56, 110] },
  { t: 1.0, top: [18, 20, 52], mid: [30, 32, 72], bottom: [46, 42, 92] }
];

const HILL_DAY = [
  [124, 181, 107],
  [143, 200, 120]
];
const HILL_NIGHT = [
  [32, 60, 56],
  [40, 72, 62]
];

// Snow-covered variants used during the Christmas season.
const HILL_DAY_XMAS = [
  [222, 230, 240],
  [238, 244, 250]
];
const HILL_NIGHT_XMAS = [
  [128, 140, 162],
  [148, 160, 182]
];

const SNOW_FLAKES = 110;

function rgb([r, g, b]) {
  return `rgb(${r}, ${g}, ${b})`;
}

function mixRgb(a, b, k) {
  return a.map((v, i) => Math.round(v + (b[i] - v) * k));
}

function skyColorsAt(t) {
  let a = SKY_KEYS[0];
  let b = SKY_KEYS[SKY_KEYS.length - 1];
  for (let i = 0; i < SKY_KEYS.length - 1; i++) {
    if (t >= SKY_KEYS[i].t && t <= SKY_KEYS[i + 1].t) {
      a = SKY_KEYS[i];
      b = SKY_KEYS[i + 1];
      break;
    }
  }
  const k = b.t === a.t ? 0 : (t - a.t) / (b.t - a.t);
  return {
    top: mixRgb(a.top, b.top, k),
    mid: mixRgb(a.mid, b.mid, k),
    bottom: mixRgb(a.bottom, b.bottom, k)
  };
}

// 0 in full day, 1 in full night, smooth ramps at dusk and dawn.
function nightAmountAt(t) {
  if (t >= 0.85 || t < 0.12) return 1;
  if (t >= 0.72) return (t - 0.72) / 0.13;
  if (t >= 0.12) return 1 - (t - 0.12) / 0.13;
  return 0;
}

const BOUNDS = { xMin: 60, xMax: 1220, yMin: 470, yMax: 700 };

const PROPS = [
  { sprite: "rock", x: 420, y: 612, w: 66, h: 52 },
  { sprite: "fence", x: 790, y: 566, w: 76, h: 46 },
  { sprite: "hay", x: 1050, y: 646, w: 58, h: 58 },
  { sprite: "bin", x: 590, y: 672, w: 42, h: 62 }
];

const GARBAGE = [
  { sprite: "banana", x: 300, y: 648 },
  { sprite: "can", x: 700, y: 616 },
  { sprite: "keyboard", x: 920, y: 684 },
  { sprite: "pizza", x: 1140, y: 600 }
];

export function createScene(state) {
  const city = createCity(HORIZON, WIDTH);
  const bubbles = createBubbleSystem(HEADLINES);
  const herder = createHerder(200, 596);
  const props = PROPS.map((p) => ({ ...p, occupied: false }));
  const garbage = GARBAGE.map((g) => ({
    ...g,
    scale: 1,
    eaten: false,
    respawn: 0,
    claimed: false
  }));
  const goats = [];
  const coinPops = [];
  let coinPopTimer = 1;
  let nextGoatId = 0;
  let dayPhase = START_PHASE;
  let skyClock = 0;
  const stars = [];
  for (let i = 0; i < 70; i++) {
    stars.push({
      x: Math.random() * WIDTH,
      y: Math.random() * (HORIZON - 70),
      r: 0.6 + Math.random() * 1.2,
      phase: Math.random() * Math.PI * 2
    });
  }
  const snow = christmas
    ? Array.from({ length: SNOW_FLAKES }, () => ({
        x: Math.random() * WIDTH,
        y: Math.random() * HEIGHT,
        r: 0.8 + Math.random() * 1.8,
        speed: 18 + Math.random() * 34,
        drift: Math.random() * Math.PI * 2,
        driftSpeed: 0.5 + Math.random() * 1.2
      }))
    : null;

  function syncGoats() {
    const target = herdSize(state);
    while (goats.length < target) {
      goats.push(createGoat(nextGoatId++, BOUNDS));
    }
    while (goats.length > target) {
      const goat = goats.pop();
      if (goat.prop) goat.prop.occupied = false;
      if (goat.eatTarget) goat.eatTarget.claimed = false;
    }
  }

  function update(dt) {
    const actionFreq =
      1 + 0.2 * state.upgradeLevels.beds + 0.3 * state.upgradeLevels.radio;
    syncGoats();
    dayPhase = (dayPhase + dt / DAY_LENGTH_SECONDS) % 1;
    skyClock += dt;
    city.update(dt, nightAmountAt(dayPhase));
    bubbles.update(dt, city, state);
    updateHerder(herder, dt, state.zenEarned);

    for (const item of garbage) {
      if (!item.eaten) continue;
      item.respawn -= dt;
      if (item.respawn <= 0) {
        item.eaten = false;
        item.claimed = false;
        item.scale = 1;
        item.x = BOUNDS.xMin + 40 + Math.random() * (BOUNDS.xMax - BOUNDS.xMin - 80);
        item.y = BOUNDS.yMin + 20 + Math.random() * (BOUNDS.yMax - BOUNDS.yMin - 40);
      }
    }

    const world = { bounds: BOUNDS, props, garbage, actionFreq, maxHopX: WIDTH * 0.15 };
    for (const goat of goats) updateGoat(goat, dt, world);

    coinPopTimer -= dt;
    if (coinPopTimer <= 0) {
      coinPopTimer = 0.8 + Math.random() * 1.6;
      if (goats.length > 0) {
        const goat = goats[Math.floor(Math.random() * goats.length)];
        coinPops.push({
          x: goat.x + (Math.random() - 0.5) * 30,
          y: goat.y - 30,
          age: 0
        });
      }
    }
    for (let i = coinPops.length - 1; i >= 0; i--) {
      coinPops[i].age += dt;
      if (coinPops[i].age > 1) coinPops.splice(i, 1);
    }

    if (snow) {
      for (const flake of snow) {
        flake.y += flake.speed * dt;
        flake.drift += flake.driftSpeed * dt;
        flake.x += Math.sin(flake.drift) * 14 * dt;
        if (flake.y > HEIGHT + 4) {
          flake.y = -4;
          flake.x = Math.random() * WIDTH;
        }
        if (flake.x < -4) flake.x = WIDTH + 4;
        if (flake.x > WIDTH + 4) flake.x = -4;
      }
    }
  }

  function drawSky(ctx, night) {
    const c = skyColorsAt(dayPhase);
    const grad = ctx.createLinearGradient(0, 0, 0, HORIZON + 40);
    grad.addColorStop(0, rgb(c.top));
    grad.addColorStop(0.6, rgb(c.mid));
    grad.addColorStop(1, rgb(c.bottom));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HORIZON + 40);
  }

  function drawStars(ctx, night) {
    if (night <= 0.02) return;
    ctx.save();
    ctx.fillStyle = "#ffffff";
    for (const s of stars) {
      const twinkle = 0.55 + 0.45 * Math.sin(skyClock * 1.8 + s.phase);
      ctx.globalAlpha = night * twinkle * 0.9;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function celestialPosition(p) {
    return {
      x: -60 + (WIDTH + 120) * p,
      y: HORIZON - 30 - Math.sin(p * Math.PI) * (HORIZON - 130)
    };
  }

  function drawGlow(ctx, x, y, radius, inner, outer) {
    const glow = ctx.createRadialGradient(x, y, radius * 0.15, x, y, radius);
    glow.addColorStop(0, inner);
    glow.addColorStop(1, outer);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCelestial(ctx) {
    const sunP = (dayPhase - 0.22) / 0.56;
    if (sunP >= 0 && sunP <= 1) {
      const { x, y } = celestialPosition(sunP);
      drawGlow(ctx, x, y, 64, "rgba(255, 240, 180, 0.8)", "rgba(255, 240, 180, 0)");
      ctx.fillStyle = "#ffe9a0";
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
    }
    const moonP = ((((dayPhase - 0.8) % 1) + 1) % 1) / 0.42;
    if (moonP >= 0 && moonP <= 1) {
      const { x, y } = celestialPosition(moonP);
      drawGlow(ctx, x, y, 46, "rgba(226, 232, 248, 0.5)", "rgba(226, 232, 248, 0)");
      ctx.fillStyle = "#e9edf7";
      ctx.beginPath();
      ctx.arc(x, y, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(190, 198, 220, 0.55)";
      ctx.beginPath();
      ctx.arc(x - 5, y + 3, 3.4, 0, Math.PI * 2);
      ctx.arc(x + 4, y - 5, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHills(ctx, night) {
    const dayHills = christmas ? HILL_DAY_XMAS : HILL_DAY;
    const nightHills = christmas ? HILL_NIGHT_XMAS : HILL_NIGHT;

    ctx.fillStyle = rgb(mixRgb(dayHills[0], nightHills[0], night));
    ctx.beginPath();
    ctx.moveTo(0, HORIZON + 20);
    ctx.quadraticCurveTo(320, HORIZON - 24, 640, HORIZON + 14);
    ctx.quadraticCurveTo(960, HORIZON + 44, WIDTH, HORIZON - 6);
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.lineTo(0, HEIGHT);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = rgb(mixRgb(dayHills[1], nightHills[1], night));
    ctx.beginPath();
    ctx.moveTo(0, HORIZON + 70);
    ctx.quadraticCurveTo(400, HORIZON + 30, 800, HORIZON + 76);
    ctx.quadraticCurveTo(1080, HORIZON + 108, WIDTH, HORIZON + 60);
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.lineTo(0, HEIGHT);
    ctx.closePath();
    ctx.fill();
  }

  function drawTree(ctx) {
    drawSprite(ctx, "tree", 175, 495, 200, 200);
  }

  function drawPropsAndGarbage(ctx) {
    for (const prop of props) {
      drawSprite(ctx, prop.sprite, prop.x, prop.y - prop.h / 2, prop.w, prop.h);
    }
    for (const item of garbage) {
      if (item.eaten || item.scale <= 0) continue;
      const size = 24 * item.scale;
      drawSprite(ctx, item.sprite, item.x, item.y - size / 2, size, size);
    }
  }

  function drawCoinPops(ctx) {
    for (const pop of coinPops) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - pop.age);
      ctx.fillStyle = "#ffd97a";
      ctx.beginPath();
      ctx.arc(pop.x, pop.y - pop.age * 26, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#c9a24a";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawSnow(ctx) {
    if (!snow) return;
    ctx.save();
    ctx.fillStyle = "#ffffff";
    for (const flake of snow) {
      ctx.globalAlpha = 0.45 + (flake.r - 0.8) * 0.2;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function draw(ctx) {
    const night = nightAmountAt(dayPhase);
    drawSky(ctx, night);
    drawStars(ctx, night);
    drawCelestial(ctx);
    city.draw(ctx);
    drawHills(ctx, night);
    drawTree(ctx);
    drawPropsAndGarbage(ctx);
    drawHerder(ctx, herder);

    const sorted = [...goats].sort((a, b) => a.y - b.y);
    for (const goat of sorted) drawGoat(ctx, goat);

    drawCoinPops(ctx);
    bubbles.draw(ctx);
    drawSnow(ctx);
  }

  return { update, draw };
}