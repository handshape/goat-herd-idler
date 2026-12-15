// Temporary seasonal theme: Christmas, active Dec 15 through Dec 26 (local time).
// Evaluated once at page load; reload to pick up a season change.
const SEASON_START = { month: 11, day: 15 }; // December 15
const SEASON_END = { month: 11, day: 26 }; // December 26

function inSeason(now) {
  const md = now.getMonth() * 100 + now.getDate();
  return (
    md >= SEASON_START.month * 100 + SEASON_START.day &&
    md <= SEASON_END.month * 100 + SEASON_END.day
  );
}

export const christmas = inSeason(new Date());

export function applyTheme() {
  if (christmas) document.body.classList.add("xmas");
  return christmas;
}

export function themeName() {
  return christmas ? "goatherd-xmas" : "goatherd";
}