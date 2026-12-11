import { createCity } from "./entities/city.js";
import { createBubbleSystem } from "./entities/bubbles.js";
import { createGoat, updateGoat, drawGoat } from "./entities/goat.js";
import { createHerder, updateHerder, drawHerder } from "./entities/herder.js";
import { drawSprite } from "./render/sprites.js";
import { herdSize } from "./state.js";
import { HEADLINES } from "./data/headlines.js";

export const WIDTH = 1280;
export const HEIGHT = 720;
const HORIZON = 432;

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
    city.update(dt);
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

    const world = { bounds: BOUNDS, props, garbage, actionFreq };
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
  }

  function drawSky(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, HORIZON + 40);
    grad.addColorStop(0, "#fff3d6");
    grad.addColorStop(0.6, "#ffd98e");
    grad.addColorStop(1, "#ffb877");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HORIZON + 40);
  }

  function drawHills(ctx) {
    ctx.fillStyle = "#7cb56b";
    ctx.beginPath();
    ctx.moveTo(0, HORIZON + 20);
    ctx.quadraticCurveTo(320, HORIZON - 24, 640, HORIZON + 14);
    ctx.quadraticCurveTo(960, HORIZON + 44, WIDTH, HORIZON - 6);
    ctx.lineTo(WIDTH, HEIGHT);
    ctx.lineTo(0, HEIGHT);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#8fc878";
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

  function draw(ctx) {
    drawSky(ctx);
    city.draw(ctx);
    drawHills(ctx);
    drawTree(ctx);
    drawPropsAndGarbage(ctx);
    drawHerder(ctx, herder);

    const sorted = [...goats].sort((a, b) => a.y - b.y);
    for (const goat of sorted) drawGoat(ctx, goat);

    drawCoinPops(ctx);
    bubbles.draw(ctx);
  }

  return { update, draw };
}