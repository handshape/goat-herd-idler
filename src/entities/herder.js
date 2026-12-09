import { drawSprite } from "../render/sprites.js";

export function createHerder(x, y) {
  return {
    x,
    y,
    swayPhase: 0,
    teaTimer: 4 + Math.random() * 4,
    sipping: 0
  };
}

export function updateHerder(herder, dt) {
  herder.swayPhase += dt * 1.2;
  if (herder.sipping > 0) {
    herder.sipping -= dt;
  } else {
    herder.teaTimer -= dt;
    if (herder.teaTimer <= 0) {
      herder.sipping = 1.2;
      herder.teaTimer = 6 + Math.random() * 6;
    }
  }
}

export function drawHerder(ctx, herder) {
  const sway = Math.sin(herder.swayPhase) * 0.04;
  ctx.save();
  ctx.translate(herder.x, herder.y);
  ctx.rotate(sway);
  drawSprite(ctx, "herder", 0, -28, 56, 56);
  ctx.restore();

  if (herder.sipping > 0) {
    const progress = 1 - herder.sipping / 1.2;
    const lift = Math.sin(progress * Math.PI) * 10;
    drawSprite(ctx, "tea", herder.x + 18, herder.y - 42 - lift, 18, 18);
  }
}