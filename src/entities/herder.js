import { drawSprite } from "../render/sprites.js";

// Zen thresholds are calibrated to ~13.3 zen/min of play (a news bubble every
// 3-6s granting 1+ zen), so they land near 5 min, 20 min, and 60 min.
export const HERDER_FORMS = [
  { sprite: "herder", zen: 0 },
  { sprite: "herder-meditating", zen: 65 },
  { sprite: "herder-elevated", zen: 265 },
  { sprite: "herder-ascended", zen: 800 }
];

export function herderFormFor(zenEarned) {
  let form = 0;
  for (let i = 1; i < HERDER_FORMS.length; i++) {
    if (zenEarned >= HERDER_FORMS[i].zen) form = i;
  }
  return form;
}

const ASCEND_GLOW_DURATION = 1.6;

export function createHerder(x, y) {
  return {
    x,
    y,
    swayPhase: 0,
    teaTimer: 4 + Math.random() * 4,
    sipping: 0,
    form: 0,
    ascendGlow: 0
  };
}

export function updateHerder(herder, dt, zenEarned) {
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

  const form = herderFormFor(zenEarned);
  if (form > herder.form) herder.ascendGlow = ASCEND_GLOW_DURATION;
  herder.form = form;
  if (herder.ascendGlow > 0) herder.ascendGlow -= dt;
}

export function drawHerder(ctx, herder) {
  const form = HERDER_FORMS[herder.form];
  const cx = herder.x;
  const cy = herder.y - 28;

  if (herder.form > 0) {
    const alpha = 0.08 + 0.06 * herder.form;
    const radius = 34 + 6 * herder.form;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
    grad.addColorStop(0, `rgba(255, 232, 168, ${alpha})`);
    grad.addColorStop(1, "rgba(255, 232, 168, 0)");
    ctx.save();
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (herder.ascendGlow > 0) {
    const t = 1 - herder.ascendGlow / ASCEND_GLOW_DURATION;
    ctx.save();
    ctx.globalAlpha = Math.max(0, herder.ascendGlow / ASCEND_GLOW_DURATION) * 0.7;
    ctx.strokeStyle = "#ffe9a8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 18 + t * 52, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const sway = Math.sin(herder.swayPhase) * 0.04;
  ctx.save();
  ctx.translate(herder.x, herder.y);
  ctx.rotate(sway);
  drawSprite(ctx, form.sprite, 0, -28, 56, 56);
  ctx.restore();

  if (herder.sipping > 0) {
    const progress = 1 - herder.sipping / 1.2;
    const lift = Math.sin(progress * Math.PI) * 10;
    drawSprite(ctx, "tea", herder.x + 18, herder.y - 42 - lift, 18, 18);
  }
}