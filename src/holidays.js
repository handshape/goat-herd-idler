// Lunar-calendar tables (2024-2050). Anchors verified: CNY 2024=Feb 10,
// 2025=Jan 29, 2026=Feb 17; Diwali 2024=Nov 1, 2025=Oct 20, 2026=Nov 8.
// Cross-check the remaining entries against an almanac before shipping.
const CNY_DATES = {
  2024: "2-10",
  2025: "1-29",
  2026: "2-17",
  2027: "2-6",
  2028: "1-26",
  2029: "2-13",
  2030: "2-3",
  2031: "1-23",
  2032: "2-11",
  2033: "1-31",
  2034: "2-19",
  2035: "2-8",
  2036: "1-28",
  2037: "2-15",
  2038: "2-4",
  2039: "1-24",
  2040: "2-12",
  2041: "2-2",
  2042: "1-22",
  2043: "2-10",
  2044: "1-30",
  2045: "2-17",
  2046: "2-6",
  2047: "1-26",
  2048: "2-14",
  2049: "2-2",
  2050: "1-23"
};

const DIWALI_DATES = {
  2024: "11-1",
  2025: "10-20",
  2026: "11-8",
  2027: "10-29",
  2028: "10-17",
  2029: "11-6",
  2030: "10-27",
  2031: "10-16",
  2032: "11-3",
  2033: "10-22",
  2034: "11-10",
  2035: "10-30",
  2036: "10-19",
  2037: "11-6",
  2038: "10-27",
  2039: "10-16",
  2040: "11-4",
  2041: "10-24",
  2042: "10-14",
  2043: "11-2",
  2044: "10-21",
  2045: "11-8",
  2046: "10-28",
  2047: "10-18",
  2048: "11-5",
  2049: "10-23",
  2050: "11-12"
};

// Anonymous Gregorian algorithm (Meeus/Jones/Butcher).
export function easterDate(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return { month, day };
}

function parseMD(text) {
  const [month, day] = text.split("-").map(Number);
  return { month, day };
}

function shiftMD(year, month, day, days) {
  const d = new Date(year, month - 1, day + days);
  return { month: d.getMonth() + 1, day: d.getDate() };
}

function secondMondayOfMonth(year, month) {
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  return { month, day: 1 + ((8 - firstWeekday) % 7) + 7 };
}

function tableWindow(table, year, before, after) {
  const entry = table[year];
  if (!entry) return null;
  const { month, day } = parseMD(entry);
  return {
    start: shiftMD(year, month, day, -before),
    end: shiftMD(year, month, day, after)
  };
}

function easterWindow(year) {
  const e = easterDate(year);
  return {
    start: shiftMD(year, e.month, e.day, -2),
    end: shiftMD(year, e.month, e.day, 1)
  };
}

function thanksgivingWindow(year) {
  const start = secondMondayOfMonth(year, 10);
  return { start, end: shiftMD(year, start.month, start.day, 2) };
}

// Supports year wrap (start.month > end.month), e.g. NYE Dec 29 - Jan 2.
function inWindow(now, start, end) {
  const md = (now.getMonth() + 1) * 100 + now.getDate();
  const s = start.month * 100 + start.day;
  const e = end.month * 100 + end.day;
  return s <= e ? md >= s && md <= e : md >= s || md <= e;
}

function forcedSeasonId() {
  try {
    return new URLSearchParams(window.location.search).get("season");
  } catch {
    return null;
  }
}

// Priority order resolves overlaps: CNY precedes Valentine's, Diwali
// precedes Remembrance. Rare unlisted overlaps resolve to the earlier entry.
export const HOLIDAYS = [
  {
    id: "christmas",
    themeName: "goatherd-xmas",
    bodyClass: "xmas",
    introLine: "It is briefly Christmas on the hill. The goats are unimpressed.",
    windowFor: () => ({ start: { month: 12, day: 15 }, end: { month: 12, day: 26 } }),
    fx: {
      particles: [
        {
          shape: "dot",
          count: 110,
          motion: "fall",
          size: [0.8, 2.6],
          speed: [18, 52],
          sway: 14,
          swaySpeed: [0.5, 1.7],
          colors: ["#ffffff"],
          alphaFor: (p) => 0.45 + (p.r - 0.8) * 0.2
        }
      ]
    },
    hill: "xmas",
    backdrop: "#0e1a15"
  },
  {
    id: "nye",
    themeName: "goatherd-nye",
    bodyClass: "nye",
    introLine: "The hill is briefly counting down to midnight. The goats are counting nothing.",
    windowFor: () => ({ start: { month: 12, day: 29 }, end: { month: 1, day: 2 } }),
    fx: {
      particles: [
        {
          shape: "confetti",
          count: 70,
          motion: "drift",
          size: [2.5, 5],
          speed: [22, 46],
          wind: [16, 52],
          spin: true,
          colors: ["#ffd700", "#c9d2e3", "#fff3b0", "#e8b64c"]
        }
      ],
      bursts: {
        count: 24,
        interval: [1.4, 3.0],
        colors: ["#ffd700", "#ff6b6b", "#7ad7ff", "#fff3b0"],
        nightOnly: true
      }
    },
    cityLitBoost: 0.2
  },
  {
    id: "cny",
    themeName: "goatherd-cny",
    bodyClass: "cny",
    introLine:
      "Red lanterns hang from the tree. The goats regard them with traditional indifference.",
    windowFor: (year) => tableWindow(CNY_DATES, year, 7, 7),
    fx: {
      particles: [
        {
          shape: "spark",
          count: 60,
          motion: "rise",
          size: [1, 2.6],
          speed: [26, 64],
          sway: 16,
          colors: ["#ff4d4d", "#ffd700", "#ff9d2e"]
        }
      ]
    }
  },
  {
    id: "valentines",
    themeName: "goatherd-valentines",
    bodyClass: "valentines",
    introLine: "Someone left hearts on the hill. The goats have eaten most of them.",
    windowFor: () => ({ start: { month: 2, day: 10 }, end: { month: 2, day: 16 } }),
    fx: {
      particles: [
        {
          shape: "heart",
          count: 40,
          motion: "rise",
          size: [4, 9],
          speed: [18, 40],
          sway: 20,
          colors: ["#ff7eb6", "#ff4d88", "#ffc2d1"]
        }
      ]
    }
  },
  {
    id: "stpatricks",
    themeName: "goatherd-stpatricks",
    bodyClass: "stpatricks",
    introLine: "It is briefly St. Patrick's on the hill. Every goat is now officially lucky.",
    windowFor: () => ({ start: { month: 3, day: 14 }, end: { month: 3, day: 17 } }),
    fx: {
      particles: [
        {
          shape: "shamrock",
          count: 50,
          motion: "fall",
          size: [4, 8],
          speed: [22, 48],
          sway: 18,
          spin: true,
          colors: ["#2e8b57", "#3cb371", "#1f7a45"]
        }
      ]
    },
    hill: "green"
  },
  {
    id: "easter",
    themeName: "goatherd-easter",
    bodyClass: "easter",
    introLine: "It is briefly Easter on the hill. The goats have not found a single egg.",
    windowFor: easterWindow,
    fx: {
      particles: [
        {
          shape: "petal",
          count: 60,
          motion: "fall",
          size: [3, 6],
          speed: [16, 38],
          sway: 24,
          spin: true,
          colors: ["#ffd6e0", "#fff3b0", "#d6eaff", "#e7d6ff"]
        }
      ]
    }
  },
  {
    id: "canada",
    themeName: "goatherd-canada",
    bodyClass: "canada",
    introLine: "It is briefly Canada Day on the hill. The goats are politely sorry.",
    windowFor: () => ({ start: { month: 6, day: 30 }, end: { month: 7, day: 2 } }),
    fx: {
      particles: [
        {
          shape: "maple",
          count: 50,
          motion: "fall",
          size: [5, 9],
          speed: [20, 44],
          sway: 20,
          spin: true,
          colors: ["#d52b1e", "#e8412f", "#f4f1e8"]
        }
      ]
    }
  },
  {
    id: "thanksgiving",
    themeName: "goatherd-thanksgiving",
    bodyClass: "thanksgiving",
    introLine:
      "It is briefly Thanksgiving on the hill. The goats are thankful nobody asked for a speech.",
    windowFor: thanksgivingWindow,
    fx: {
      particles: [
        {
          shape: "leaf",
          count: 55,
          motion: "fall",
          size: [4, 8],
          speed: [20, 46],
          sway: 22,
          spin: true,
          colors: ["#d2691e", "#cc4e2b", "#e8a33d", "#a8552a"]
        }
      ]
    },
    hill: "autumn"
  },
  {
    id: "halloween",
    themeName: "goatherd-halloween",
    bodyClass: "halloween",
    introLine: "It is briefly Halloween on the hill. The goats are dressed as something menacing.",
    windowFor: () => ({ start: { month: 10, day: 27 }, end: { month: 10, day: 31 } }),
    fx: {
      particles: [
        {
          shape: "bat",
          count: 8,
          motion: "arc",
          size: [7, 12],
          speed: [60, 110],
          colors: ["#191922"]
        },
        {
          shape: "ember",
          count: 40,
          motion: "rise",
          size: [1.2, 3],
          speed: [14, 34],
          sway: 12,
          flicker: true,
          colors: ["#ff8c1a", "#ffb347", "#ff5e1a"]
        }
      ]
    },
    skyDim: 0.55
  },
  {
    id: "diwali",
    themeName: "goatherd-diwali",
    bodyClass: "diwali",
    introLine: "It is briefly Diwali on the hill. The goats glow with quiet appreciation.",
    windowFor: (year) => tableWindow(DIWALI_DATES, year, 2, 3),
    fx: {
      particles: [
        {
          shape: "spark",
          count: 65,
          motion: "rise",
          size: [1, 2.8],
          speed: [24, 58],
          sway: 14,
          colors: ["#ffd700", "#ffec8b", "#ffb347"]
        }
      ]
    }
  },
  {
    id: "remembrance",
    themeName: "goatherd-remembrance",
    bodyClass: "remembrance",
    introLine: "Poppies on the hill. For a moment, the goats stand very still.",
    windowFor: () => ({ start: { month: 11, day: 7 }, end: { month: 11, day: 11 } }),
    fx: null
  }
];

export function resolveSeason(now = new Date()) {
  const forcedId = forcedSeasonId();
  if (forcedId) {
    const forced = HOLIDAYS.find((h) => h.id === forcedId);
    if (forced) return forced;
  }
  // Month/day windows only: every window except NYE lies within one calendar
  // year, and NYE's Dec 29 - Jan 2 range is identical every year, so the
  // current year's window is always the right one to test.
  const year = now.getFullYear();
  for (const holiday of HOLIDAYS) {
    const window = holiday.windowFor(year);
    if (window && inWindow(now, window.start, window.end)) return holiday;
  }
  return null;
}

// Resolved once at module load, like the old `christmas` boolean.
export const season = resolveSeason();