const HILL_PALETTES = {
  xmas: {
    day: [
      [222, 230, 240],
      [238, 244, 250]
    ],
    night: [
      [128, 140, 162],
      [148, 160, 182]
    ]
  },
  green: {
    day: [
      [104, 168, 92],
      [124, 186, 104]
    ],
    night: [
      [28, 56, 50],
      [36, 68, 58]
    ]
  },
  autumn: {
    day: [
      [172, 148, 82],
      [190, 164, 96]
    ],
    night: [
      [70, 58, 42],
      [84, 70, 50]
    ]
  }
};

const RAINBOW_COLORS = ["#e05252", "#e8925a", "#e8d05a", "#6abf69", "#5a9fe0", "#7a6ae0", "#a05ae0"];

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function heartPath(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.4);
  ctx.bezierCurveTo(-s * 0.7, -s * 0.25, -s * 0.35, -s * 0.9, 0, -s * 0.35);
  ctx.bezierCurveTo(s * 0.35, -s * 0.9, s * 0.7, -s * 0.25, 0, s * 0.4);
  ctx.closePath();
}

function heartAt(ctx, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  heartPath(ctx, s);
  ctx.fill();
  ctx.restore();
}

const SHAPES = {
  dot(ctx, p) {
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.fill();
  },
  heart(ctx, p) {
    heartPath(ctx, p.r);
    ctx.fill();
  },
  leaf(ctx, p) {
    const s = p.r;
    ctx.beginPath();
    ctx.ellipse(0, 0, s, s * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(60, 30, 10, 0.5)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.lineTo(s, 0);
    ctx.stroke();
  },
  maple(ctx, p) {
    const s = p.r;
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.lineTo(s * 0.3, -s * 0.25);
    ctx.lineTo(s * 0.95, -s * 0.4);
    ctx.lineTo(s * 0.45, s * 0.05);
    ctx.lineTo(s * 0.75, s * 0.5);
    ctx.lineTo(s * 0.15, s * 0.3);
    ctx.lineTo(0, s * 0.9);
    ctx.lineTo(-s * 0.15, s * 0.3);
    ctx.lineTo(-s * 0.75, s * 0.5);
    ctx.lineTo(-s * 0.45, s * 0.05);
    ctx.lineTo(-s * 0.95, -s * 0.4);
    ctx.lineTo(-s * 0.3, -s * 0.25);
    ctx.closePath();
    ctx.fill();
  },
  shamrock(ctx, p) {
    const s = p.r;
    const r = s * 0.42;
    ctx.beginPath();
    ctx.arc(-r * 0.9, r * 0.3, r, 0, Math.PI * 2);
    ctx.arc(r * 0.9, r * 0.3, r, 0, Math.PI * 2);
    ctx.arc(0, -r * 0.75, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-s * 0.07, r * 0.2, s * 0.14, s * 0.75);
  },
  petal(ctx, p) {
    const s = p.r;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.5, s, 0, 0, Math.PI * 2);
    ctx.fill();
  },
  confetti(ctx, p) {
    const s = p.r;
    ctx.fillRect(-s * 0.5, -s * 0.3, s, s * 0.6);
  },
  spark(ctx, p) {
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.fill();
  },
  ember(ctx, p) {
    ctx.beginPath();
    ctx.arc(0, 0, p.r, 0, Math.PI * 2);
    ctx.fill();
  },
  bat(ctx, p, t) {
    const s = p.r;
    const flap = Math.sin(t * 10 + p.phase) * 0.55;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-s * 1.1, -s * (0.5 + flap), -s * 1.9, s * 0.15);
    ctx.quadraticCurveTo(-s * 1.0, s * 0.25, 0, s * 0.35);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(s * 1.1, -s * (0.5 + flap), s * 1.9, s * 0.15);
    ctx.quadraticCurveTo(s * 1.0, s * 0.25, 0, s * 0.35);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.32, s * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
};

function makeParticle(group, dims) {
  const p = {
    x: rand(0, dims.w),
    y: rand(0, dims.h),
    r: rand(group.size[0], group.size[1]),
    vy: rand(group.speed[0], group.speed[1]),
    vx: 0,
    phase: rand(0, Math.PI * 2),
    sway: group.sway ?? 0,
    swaySpeed: group.swaySpeed
      ? rand(group.swaySpeed[0], group.swaySpeed[1])
      : rand(0.6, 1.6),
    spin: rand(0, Math.PI * 2),
    spinSpeed: group.spin ? rand(1.5, 4) * (Math.random() < 0.5 ? -1 : 1) : 0,
    color: pick(group.colors),
    alpha: 1,
    flicker: !!group.flicker,
    yBase: 0
  };
  if (group.alphaFor) p.alpha = group.alphaFor(p);
  else if (group.alpha) p.alpha = rand(group.alpha[0], group.alpha[1]);
  if (group.motion === "drift" && group.wind) {
    p.vx = rand(group.wind[0], group.wind[1]) * (Math.random() < 0.5 ? -1 : 1);
  }
  if (group.motion === "arc") {
    p.vx = p.vy * (Math.random() < 0.5 ? -1 : 1);
    p.yBase = rand(70, dims.horizon - 160);
    p.y = p.yBase;
  }
  return p;
}

function updateParticle(p, group, dt, dims) {
  if (p.spinSpeed) p.spin += p.spinSpeed * dt;
  switch (group.motion) {
    case "fall":
      p.y += p.vy * dt;
      p.phase += p.swaySpeed * dt;
      p.x += Math.sin(p.phase) * p.sway * dt;
      if (p.y > dims.h + 4) {
        p.y = -4;
        p.x = rand(0, dims.w);
      }
      if (p.x < -4) p.x = dims.w + 4;
      if (p.x > dims.w + 4) p.x = -4;
      break;
    case "rise":
      p.y -= p.vy * dt;
      p.phase += p.swaySpeed * dt;
      p.x += Math.sin(p.phase) * p.sway * dt;
      if (p.y < -6) {
        p.y = dims.h + 6;
        p.x = rand(0, dims.w);
      }
      if (p.x < -4) p.x = dims.w + 4;
      if (p.x > dims.w + 4) p.x = -4;
      break;
    case "drift":
      p.y += p.vy * dt;
      p.x += p.vx * dt;
      if (p.y > dims.h + 6) {
        p.y = -6;
        p.x = rand(0, dims.w);
      }
      if (p.x < -8) p.x = dims.w + 8;
      if (p.x > dims.w + 8) p.x = -8;
      break;
    case "arc":
      p.x += p.vx * dt;
      p.y = p.yBase + Math.sin(p.x * 0.018 + p.phase) * 26;
      if (p.vx > 0 ? p.x > dims.w + 30 : p.x < -30) {
        p.x = p.vx > 0 ? -30 : dims.w + 30;
        p.yBase = rand(70, dims.horizon - 160);
        p.vx = p.vy * (Math.random() < 0.5 ? -1 : 1);
      }
      break;
  }
}

function drawLanterns(ctx) {
  const spots = [
    [115, 468],
    [162, 442],
    [212, 452],
    [248, 488],
    [138, 508],
    [196, 492]
  ];
  for (const [x, y] of spots) {
    const drop = 14 + ((x * 7) % 10);
    ctx.strokeStyle = "rgba(90, 60, 30, 0.8)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y + drop);
    ctx.stroke();
    const ly = y + drop + 6;
    ctx.fillStyle = "#c62f2f";
    ctx.beginPath();
    ctx.ellipse(x, ly, 6.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4c542";
    ctx.fillRect(x - 3.5, ly - 9.5, 7, 2.5);
    ctx.fillRect(x - 3.5, ly + 7, 7, 2.5);
    ctx.strokeStyle = "#f4c542";
    ctx.beginPath();
    ctx.moveTo(x, ly + 9.5);
    ctx.lineTo(x, ly + 14);
    ctx.stroke();
  }
}

function drawHeartBushes(ctx) {
  const spots = [
    [385, 615],
    [825, 570],
    [1015, 650],
    [630, 678]
  ];
  for (const [x, y] of spots) {
    ctx.fillStyle = "#3e7a4a";
    ctx.beginPath();
    ctx.arc(x - 10, y - 6, 12, 0, Math.PI * 2);
    ctx.arc(x + 10, y - 6, 12, 0, Math.PI * 2);
    ctx.arc(x, y - 14, 13, 0, Math.PI * 2);
    ctx.fill();
    heartAt(ctx, x - 8, y - 16, 4, "#ff7eb6");
    heartAt(ctx, x + 9, y - 12, 3.4, "#ff4d88");
    heartAt(ctx, x + 1, y - 24, 3, "#ffc2d1");
  }
}

const EASTER_EGGS = [
  [170, 585, "#ffd6e0"],
  [300, 640, "#d6eaff"],
  [470, 600, "#fff3b0"],
  [640, 655, "#e7d6ff"],
  [760, 590, "#ffd6e0"],
  [900, 645, "#d6eaff"],
  [1080, 605, "#fff3b0"],
  [1180, 660, "#e7d6ff"],
  [540, 570, "#d6eaff"],
  [980, 560, "#ffd6e0"]
];

function drawEasterEggs(ctx) {
  for (const [x, y, color] of EASTER_EGGS) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, 5.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(120, 90, 140, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 1);
    ctx.lineTo(x - 2.5, y + 1.5);
    ctx.lineTo(x, y - 1);
    ctx.lineTo(x + 2.5, y + 1.5);
    ctx.lineTo(x + 5, y - 1);
    ctx.stroke();
  }
}

const FLAG_SPOTS = [
  [160, 585],
  [340, 630],
  [560, 590],
  [780, 645],
  [990, 600],
  [1160, 650]
];

function drawFlags(ctx) {
  for (const [x, y] of FLAG_SPOTS) {
    ctx.strokeStyle = "#8a8f98";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 28);
    ctx.stroke();
    const fy = y - 28;
    ctx.fillStyle = "#d52b1e";
    ctx.fillRect(x, fy, 4.5, 9);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x + 4.5, fy, 5, 9);
    ctx.fillStyle = "#d52b1e";
    ctx.fillRect(x + 9.5, fy, 4.5, 9);
  }
}

const PUMPKIN_SPOTS = [
  [230, 635],
  [470, 668],
  [700, 615],
  [910, 652],
  [1130, 622]
];

function drawPumpkins(ctx) {
  for (const [x, y] of PUMPKIN_SPOTS) {
    ctx.fillStyle = "#6b4a2a";
    ctx.fillRect(x - 1.5, y - 16, 3, 5);
    ctx.fillStyle = "#d2691e";
    ctx.beginPath();
    ctx.ellipse(x, y - 6, 10, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(120, 55, 15, 0.6)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y - 6, 4.5, 7.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

const JACK_SPOTS = [
  [250, 625],
  [520, 662],
  [790, 618],
  [1050, 648]
];

function drawJackOLanterns(ctx, t) {
  for (const [x, y] of JACK_SPOTS) {
    const pulse = 0.8 + 0.2 * Math.sin(t * 2.4 + x);
    const glow = ctx.createRadialGradient(x, y - 8, 2, x, y - 8, 30);
    glow.addColorStop(0, `rgba(255, 170, 60, ${0.28 * pulse})`);
    glow.addColorStop(1, "rgba(255, 170, 60, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 8, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3f2a14";
    ctx.fillRect(x - 1.5, y - 19, 3, 5);
    ctx.fillStyle = "#e07818";
    ctx.beginPath();
    ctx.ellipse(x, y - 8, 11, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 220, 90, ${0.85 * pulse})`;
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 11);
    ctx.lineTo(x - 2.5, y - 11);
    ctx.lineTo(x - 4.2, y - 7.5);
    ctx.closePath();
    ctx.moveTo(x + 2.5, y - 11);
    ctx.lineTo(x + 6, y - 11);
    ctx.lineTo(x + 4.2, y - 7.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 4.5);
    ctx.lineTo(x - 3, y - 2.5);
    ctx.lineTo(x, y - 4.5);
    ctx.lineTo(x + 3, y - 2.5);
    ctx.lineTo(x + 6, y - 4.5);
    ctx.lineTo(x + 4, y - 1.5);
    ctx.lineTo(x - 4, y - 1.5);
    ctx.closePath();
    ctx.fill();
  }
}

function makePoppies(count) {
  let seed = 20261111;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, () => ({
    x: 60 + rnd() * 1160,
    y: 490 + rnd() * 200,
    r: 2.6 + rnd() * 1.6
  }));
}

function drawPoppies(ctx, poppies) {
  for (const p of poppies) {
    ctx.fillStyle = "#a83232";
    ctx.beginPath();
    ctx.arc(p.x - p.r * 0.6, p.y, p.r, 0, Math.PI * 2);
    ctx.arc(p.x + p.r * 0.6, p.y, p.r, 0, Math.PI * 2);
    ctx.arc(p.x, p.y - p.r * 0.6, p.r, 0, Math.PI * 2);
    ctx.arc(p.x, p.y + p.r * 0.6, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2a2a2e";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
}

const DIYA_SPOTS = [
  [180, 620],
  [330, 634],
  [480, 618],
  [630, 638],
  [780, 620],
  [930, 636],
  [1080, 624]
];

function drawDiyas(ctx, t) {
  for (const [x, y] of DIYA_SPOTS) {
    const flicker = 0.85 + 0.15 * Math.sin(t * 6 + x * 0.7);
    const glow = ctx.createRadialGradient(x, y - 8, 1, x, y - 8, 18);
    glow.addColorStop(0, `rgba(255, 190, 90, ${0.3 * flicker})`);
    glow.addColorStop(1, "rgba(255, 190, 90, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y - 8, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#8a5a2b";
    ctx.beginPath();
    ctx.ellipse(x, y, 8, 4, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = "#ff9d2e";
    ctx.beginPath();
    ctx.moveTo(x, y - 12 * flicker - 2);
    ctx.quadraticCurveTo(x + 3, y - 6, x, y - 2);
    ctx.quadraticCurveTo(x - 3, y - 6, x, y - 12 * flicker - 2);
    ctx.fill();
    ctx.fillStyle = "#ffe9a0";
    ctx.beginPath();
    ctx.ellipse(x, y - 5, 1.2, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRainbow(ctx, night, dims) {
  if (night >= 0.6) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, dims.w, dims.horizon - 24);
  ctx.clip();
  ctx.globalAlpha = 0.3 * (1 - night / 0.6);
  ctx.lineWidth = 5;
  for (let i = 0; i < RAINBOW_COLORS.length; i++) {
    ctx.strokeStyle = RAINBOW_COLORS[i];
    ctx.beginPath();
    ctx.arc(640, 900, 590 - i * 5, Math.PI * 1.32, Math.PI * 1.68);
    ctx.stroke();
  }
  ctx.restore();
}

export function createSeasonFx(season, dims) {
  const hillPalettes = season?.hill ? HILL_PALETTES[season.hill] ?? null : null;
  if (!season) {
    return {
      hillPalettes: null,
      update() {},
      drawParticles() {},
      drawDecor() {}
    };
  }

  let t = 0;
  const groups = (season.fx?.particles ?? []).map((group) => ({
    group,
    particles: Array.from({ length: group.count }, () => makeParticle(group, dims))
  }));
  const bursts = season.fx?.bursts ?? null;
  const burstParticles = [];
  let burstTimer = 1;
  const poppies = season.id === "remembrance" ? makePoppies(24) : null;

  function spawnBurst() {
    const cx = rand(dims.w * 0.15, dims.w * 0.85);
    const cy = rand(60, dims.horizon - 130);
    const color = pick(bursts.colors);
    for (let i = 0; i < bursts.count; i++) {
      const ang = (i / bursts.count) * Math.PI * 2 + rand(-0.12, 0.12);
      const speed = rand(50, 130);
      burstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        r: rand(1.2, 2.4),
        color,
        age: 0,
        life: rand(0.9, 1.3)
      });
    }
  }

  function update(dt, night = 0) {
    t += dt;
    for (const { group, particles } of groups) {
      for (const p of particles) updateParticle(p, group, dt, dims);
    }
    if (!bursts) return;
    burstTimer -= dt;
    if (burstTimer <= 0) {
      burstTimer = rand(bursts.interval[0], bursts.interval[1]);
      if ((!bursts.nightOnly || night > 0.35) && burstParticles.length < 90) {
        spawnBurst();
      }
    }
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.age += dt;
      if (p.age >= p.life) {
        burstParticles.splice(i, 1);
        continue;
      }
      p.vy += 55 * dt;
      p.vx *= 1 - 0.5 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  function drawParticles(ctx) {
    ctx.save();
    for (const { group, particles } of groups) {
      for (const p of particles) {
        ctx.save();
        ctx.translate(p.x, p.y);
        if (p.spinSpeed) ctx.rotate(p.spin);
        ctx.globalAlpha =
          p.alpha * (p.flicker ? 0.7 + 0.3 * Math.sin(t * 9 + p.phase) : 1);
        ctx.fillStyle = p.color;
        SHAPES[group.shape](ctx, p, t);
        ctx.restore();
      }
    }
    for (const p of burstParticles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawDecor(ctx, night = 0) {
    switch (season.id) {
      case "cny":
        drawLanterns(ctx);
        break;
      case "valentines":
        drawHeartBushes(ctx);
        break;
      case "easter":
        drawEasterEggs(ctx);
        break;
      case "canada":
        drawFlags(ctx);
        break;
      case "thanksgiving":
        drawPumpkins(ctx);
        break;
      case "halloween":
        drawJackOLanterns(ctx, t);
        break;
      case "remembrance":
        drawPoppies(ctx, poppies);
        break;
      case "diwali":
        drawDiyas(ctx, t);
        break;
      case "stpatricks":
        drawRainbow(ctx, night, dims);
        break;
    }
  }

  return { hillPalettes, update, drawParticles, drawDecor };
}