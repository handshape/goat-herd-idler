import { drawBubble, wrapText } from "../render/draw.js";
import { PANIC_CAP } from "../state.js";

const VIEW_WIDTH = 1280;
const LIFETIME = 4;
const SPAWN_MIN = 3;
const SPAWN_RANGE = 3;
const MAX_WIDTH = 220;
const FONT = "16px system-ui, sans-serif";
const LINE_HEIGHT = 20;

function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function createBubbleSystem(headlines) {
  const active = [];
  let spawnTimer = 2;

  function update(dt, city, state) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTimer = SPAWN_MIN + Math.random() * SPAWN_RANGE;
      spawn(city, state);
    }
    for (let i = active.length - 1; i >= 0; i--) {
      active[i].age += dt;
      if (active[i].age >= LIFETIME) active.splice(i, 1);
    }
  }

  function spawn(city, state) {
    const points = city.anchors();
    if (points.length === 0) return;
    const point = points[Math.floor(Math.random() * points.length)];
    const text = headlines[Math.floor(Math.random() * headlines.length)];
    active.push({ x: point.x, y: point.y, text, age: 0 });
    state.panic = Math.min(state.panic + 1, PANIC_CAP);
    const gained = 1 + state.zenLevels.garden;
    state.zen += gained;
    state.zenEarned += gained;
    city.flashIncident();
  }

  function draw(ctx) {
    ctx.font = FONT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const bubble of active) {
      const lines = wrapText(ctx, bubble.text, MAX_WIDTH - 24);
      let textWidth = 0;
      for (const line of lines) {
        textWidth = Math.max(textWidth, ctx.measureText(line).width);
      }
      const boxW = Math.min(MAX_WIDTH, textWidth + 24);
      const boxH = lines.length * LINE_HEIGHT + 16;

      const popT = Math.min(bubble.age / 0.25, 1);
      const scale = Math.max(0, easeOutBack(popT));
      const fadeStart = LIFETIME - 0.8;
      const alpha = bubble.age > fadeStart ? Math.max(0, 1 - (bubble.age - fadeStart) / 0.8) : 1;
      const floatY = (bubble.age / LIFETIME) * 14;

      const cx = Math.min(Math.max(bubble.x, boxW / 2 + 8), VIEW_WIDTH - boxW / 2 - 8);
      const tailY = bubble.y - floatY;
      const topY = tailY - 10 - boxH;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, tailY);
      ctx.scale(scale, scale);
      ctx.translate(-cx, -tailY);

      drawBubble(ctx, cx, topY, boxW, boxH, cx, tailY);

      ctx.fillStyle = "#2c2c3a";
      lines.forEach((line, i) => {
        ctx.fillText(line, cx, topY + 8 + LINE_HEIGHT / 2 + i * LINE_HEIGHT);
      });
      ctx.restore();
    }
  }

  return { active, update, draw };
}