const BUILDING_COLORS = ["#3d4266", "#474c73", "#343a5c", "#50557e"];
const WINDOW_LIT = "#ffd97a";
const WINDOW_DARK = "#262b45";
const WINDOW_INCIDENT = "#ff5252";

export function createCity(horizon, width) {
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

  function update(dt) {
    for (const building of buildings) {
      for (const win of building.windows) {
        if (win.incident > 0) {
          win.incident -= dt;
          continue;
        }
        win.flickerTimer -= dt;
        if (win.flickerTimer <= 0) {
          win.lit = Math.random() < 0.6;
          win.flickerTimer = 2 + Math.random() * 8;
        }
      }
    }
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

  function draw(ctx) {
    for (const building of buildings) {
      ctx.fillStyle = building.color;
      ctx.fillRect(building.x, building.y, building.w, building.h);
      for (const win of building.windows) {
        ctx.fillStyle =
          win.incident > 0 ? WINDOW_INCIDENT : win.lit ? WINDOW_LIT : WINDOW_DARK;
        ctx.fillRect(building.x + win.x, building.y + win.y, win.w, win.h);
      }
    }
  }

  return { buildings, update, draw, flashIncident, anchors };
}