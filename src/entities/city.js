const BUILDING_COLORS = ["#3d4266", "#474c73", "#343a5c", "#50557e"];
// Buildings extend below the horizon so their bases hide behind the hills.
const BASE_OVERDRAW = 64;
const WINDOW_LIT = "#ffd97a";
const WINDOW_DARK = "#262b45";
const WINDOW_INCIDENT = "#ff5252";

const DISASTER_MEAN_SECONDS = 600;
const FIRST_DISASTER_MIN = 180;
const FIRST_DISASTER_RANGE = 240;

const DISASTERS = [
  { id: "window-fire", duration: 22 },
  { id: "building-fire", duration: 26 },
  { id: "building-blackout", duration: 30 },
  { id: "city-blackout", duration: 20 },
  { id: "flicker", duration: 12 },
  { id: "smoke", duration: 30 },
  { id: "surge", duration: 8 },
  { id: "explosion", duration: 8 },
  { id: "alarm", duration: 14 },
  { id: "sparks", duration: 10 }
];

export function createCity(horizon, width, opts = {}) {
  const litBoost = opts.litBoost ?? 0;
  const buildings = [];
  const count = 8 + Math.floor(Math.random() * 5);
  let x = -20;

  for (let i = 0; i < count && x < width; i++) {
    const w = 70 + Math.random() * 90;
    const h = 110 + Math.random() * 190;
    const color = BUILDING_COLORS[Math.floor(Math.random() * BUILDING_COLORS.length)];
    const cols = Math.max(2, Math.floor(w / 26));
    const rows = Math.max(3, Math.floor(h / 30));
    const windows = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const cellW = (w - 20) / cols;
        const cellH = (h - 24) / rows;
        windows.push({
          x: 10 + c * cellW + (cellW - 12) / 2,
          y: 12 + r * cellH + (cellH - 14) / 2,
          w: Math.min(12, cellW - 5),
          h: Math.min(14, cellH - 5),
          lit: Math.random() < 0.55,
          flickerTimer: 1 + Math.random() * 7,
          incident: 0
        });
      }
    }
    buildings.push({ x, y: horizon - h, w, h, color, windows });
    x += w + 6 + Math.random() * 30;
  }

  let disaster = null;
  let disasterTimer = FIRST_DISASTER_MIN + Math.random() * FIRST_DISASTER_RANGE;
  let flickerTimer = 0;

  function pickBuilding() {
    return buildings[Math.floor(Math.random() * buildings.length)];
  }

  function pickWindow(building) {
    return building.windows[Math.floor(Math.random() * building.windows.length)];
  }

  function startDisaster() {
    const def = DISASTERS[Math.floor(Math.random() * DISASTERS.length)];
    const d = {
      type: def.id,
      age: 0,
      duration: def.duration,
      seed: Math.random() * 100,
      building: null,
      windows: [],
      points: []
    };
    switch (d.type) {
      case "window-fire":
        d.building = pickBuilding();
        d.windows = [pickWindow(d.building)];
        break;
      case "building-fire": {
        d.building = pickBuilding();
        const target = 3 + Math.floor(Math.random() * 3);
        let attempts = 0;
        while (d.windows.length < target && attempts < 60) {
          attempts += 1;
          const win = pickWindow(d.building);
          if (!d.windows.includes(win)) d.windows.push(win);
        }
        break;
      }
      case "explosion":
        d.building = pickBuilding();
        d.windows = [pickWindow(d.building)];
        break;
      case "sparks": {
        d.building = pickBuilding();
        const n = 3 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          d.points.push({
            x: 6 + Math.random() * (d.building.w - 12),
            y: Math.random() < 0.4 ? 2 : 6 + Math.random() * (d.building.h - 12)
          });
        }
        break;
      }
      case "city-blackout":
        break;
      default:
        d.building = pickBuilding();
    }
    disaster = d;
  }

  function updateDisaster(dt) {
    if (!disaster) {
      disasterTimer -= dt;
      if (disasterTimer <= 0) startDisaster();
      return;
    }
    disaster.age += dt;

    if (disaster.type === "flicker") {
      flickerTimer -= dt;
      if (flickerTimer <= 0) {
        flickerTimer = 0.08 + Math.random() * 0.15;
        for (const win of disaster.building.windows) {
          if (Math.random() < 0.6) win.lit = Math.random() < 0.5;
        }
      }
    }

    if (disaster.age >= disaster.duration) {
      disaster = null;
      disasterTimer = DISASTER_MEAN_SECONDS * (0.6 + Math.random() * 0.8);
    }
  }

  function update(dt, nightAmount = 0) {
    for (const building of buildings) {
      for (const win of building.windows) {
        if (win.incident > 0) {
          win.incident -= dt;
          continue;
        }
        win.flickerTimer -= dt;
        if (win.flickerTimer <= 0) {
          // Windows stay dark by day and light up after dark; litBoost
          // (e.g. New Year's Eve) keeps more of them glowing.
          win.lit = Math.random() < 0.3 + 0.55 * nightAmount + litBoost;
          win.flickerTimer = 2 + Math.random() * 8;
        }
      }
    }
    updateDisaster(dt);
  }

  function flashIncident() {
    if (buildings.length === 0) return;
    const building = buildings[Math.floor(Math.random() * buildings.length)];
    const win = building.windows[Math.floor(Math.random() * building.windows.length)];
    if (win) {
      win.incident = 1.6;
      win.lit = true;
    }
  }

  function anchors() {
    return buildings.map((b) => ({ x: b.x + b.w / 2, y: b.y - 6 }));
  }

  function drawSmoke(ctx, sx, sy, t, seed, puffs, strength) {
    const cycle = 3.2;
    for (let i = 0; i < puffs; i++) {
      const age = (t + i * (cycle / puffs) + seed) % cycle;
      const rise = age * 24 * strength;
      const drift = Math.sin(age * 1.4 + seed + i) * 9 * strength;
      const r = (2.5 + age * 5) * strength;
      const alpha = Math.max(0, 0.32 * (1 - age / cycle));
      ctx.fillStyle = `rgba(72, 72, 84, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx + drift, sy - rise - 5, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawFireAt(ctx, building, win, t, seed) {
    const wx = building.x + win.x;
    const wy = building.y + win.y;
    ctx.fillStyle = "#e0641e";
    ctx.fillRect(wx, wy, win.w, win.h);
    for (let i = 0; i < 3; i++) {
      const phase = seed + i * 2.1;
      const fx = wx + win.w * (0.2 + 0.3 * i) + Math.sin(t * 7 + phase) * 2;
      const height = win.h * (0.9 + 0.6 * Math.abs(Math.sin(t * 5 + phase)));
      const grad = ctx.createLinearGradient(fx, wy, fx, wy - height);
      grad.addColorStop(0, "rgba(255, 222, 96, 0.95)");
      grad.addColorStop(0.5, "rgba(255, 140, 40, 0.85)");
      grad.addColorStop(1, "rgba(255, 60, 20, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(fx - 4, wy + 2);
      ctx.quadraticCurveTo(fx - 2.5, wy - height * 0.55, fx, wy - height);
      ctx.quadraticCurveTo(fx + 2.5, wy - height * 0.55, fx + 4, wy + 2);
      ctx.closePath();
      ctx.fill();
    }
    drawSmoke(ctx, wx + win.w / 2, wy - 4, t, seed, 4, 0.55);
  }

  function drawBlackout(ctx, list) {
    for (const b of list) {
      ctx.fillStyle = "rgba(10, 12, 28, 0.5)";
      ctx.fillRect(b.x, b.y, b.w, b.h + BASE_OVERDRAW);
      ctx.fillStyle = "#12152c";
      for (const win of b.windows) {
        ctx.fillRect(b.x + win.x, b.y + win.y, win.w, win.h);
      }
    }
  }

  function drawDisaster(ctx) {
    if (!disaster) return;
    const d = disaster;
    const t = d.age;

    switch (d.type) {
      case "window-fire":
      case "building-fire":
        for (const win of d.windows) drawFireAt(ctx, d.building, win, t, d.seed);
        break;
      case "building-blackout":
        drawBlackout(ctx, [d.building]);
        break;
      case "city-blackout":
        drawBlackout(ctx, buildings);
        break;
      case "smoke":
        drawSmoke(ctx, d.building.x + d.building.w / 2, d.building.y, t, d.seed, 7, 1.7);
        break;
      case "surge": {
        const pulse = 0.7 + 0.3 * Math.sin(t * 16);
        ctx.fillStyle = `rgba(255, 250, 224, ${pulse})`;
        for (const win of d.building.windows) {
          ctx.fillRect(d.building.x + win.x, d.building.y + win.y, win.w, win.h);
        }
        break;
      }
      case "alarm": {
        if (Math.sin(t * Math.PI * 3) <= 0) break;
        ctx.fillStyle = "rgba(255, 64, 64, 0.92)";
        for (const win of d.building.windows) {
          ctx.fillRect(d.building.x + win.x, d.building.y + win.y, win.w, win.h);
        }
        break;
      }
      case "explosion": {
        const win = d.windows[0];
        const wx = d.building.x + win.x + win.w / 2;
        const wy = d.building.y + win.y + win.h / 2;
        if (t < 0.9) {
          const k = t / 0.9;
          const r = 8 + k * 48;
          const grad = ctx.createRadialGradient(wx, wy, 2, wx, wy, r);
          grad.addColorStop(0, `rgba(255, 255, 232, ${1 - k})`);
          grad.addColorStop(0.4, `rgba(255, 190, 64, ${0.9 * (1 - k)})`);
          grad.addColorStop(1, "rgba(255, 90, 20, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(wx, wy, r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#191922";
        ctx.fillRect(d.building.x + win.x, d.building.y + win.y, win.w, win.h);
        drawSmoke(ctx, wx, wy - 4, t, d.seed + 3.7, 6, 1.2);
        break;
      }
      case "sparks": {
        for (let i = 0; i < d.points.length; i++) {
          const p = d.points[i];
          const flash = Math.sin(t * (9 + i * 3) + d.seed + i * 2.3);
          if (flash < 0.3) continue;
          const sx = d.building.x + p.x;
          const sy = d.building.y + p.y;
          const r = 2.5 + flash * 4;
          ctx.strokeStyle = `rgba(255, 242, 158, ${flash})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(sx - r, sy);
          ctx.lineTo(sx + r, sy);
          ctx.moveTo(sx, sy - r);
          ctx.lineTo(sx, sy + r);
          ctx.moveTo(sx - r * 0.6, sy - r * 0.6);
          ctx.lineTo(sx + r * 0.6, sy + r * 0.6);
          ctx.moveTo(sx - r * 0.6, sy + r * 0.6);
          ctx.lineTo(sx + r * 0.6, sy - r * 0.6);
          ctx.stroke();
        }
        break;
      }
      // "flicker" mutates window lit state directly; no overlay needed.
    }
  }

  function draw(ctx) {
    for (const building of buildings) {
      ctx.fillStyle = building.color;
      ctx.fillRect(building.x, building.y, building.w, building.h + BASE_OVERDRAW);
      for (const win of building.windows) {
        ctx.fillStyle =
          win.incident > 0 ? WINDOW_INCIDENT : win.lit ? WINDOW_LIT : WINDOW_DARK;
        ctx.fillRect(building.x + win.x, building.y + win.y, win.w, win.h);
      }
    }
    drawDisaster(ctx);
  }

  return { buildings, update, draw, flashIncident, anchors, getDisaster: () => disaster };
}