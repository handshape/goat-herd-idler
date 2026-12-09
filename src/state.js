import { UPGRADES, upgradeCost, GOAT_CAP } from "./data/upgrades.js";

const SAVE_KEY = "goat-herd-idler-save";
const SAVE_VERSION = 1;
export const PANIC_CAP = 50;

export function createState() {
  return {
    version: SAVE_VERSION,
    coins: 0,
    goats: 1,
    upgradeLevels: { goat: 0, clover: 0, beds: 0, whistle: 0 },
    panic: 0,
    zen: 0
  };
}

export function herdSize(state) {
  return Math.min(state.goats, GOAT_CAP);
}

export function incomeRate(state) {
  const panicMult = 1 + 0.02 * Math.min(state.panic, PANIC_CAP);
  return (
    herdSize(state) *
    1.0 *
    (1 + 0.5 * state.upgradeLevels.clover) *
    (1 + 0.1 * state.upgradeLevels.whistle) *
    panicMult
  );
}

export function tick(state, dt) {
  state.coins += incomeRate(state) * dt;
}

export function canBuy(state, id) {
  if (id === "goat" && herdSize(state) >= GOAT_CAP) return false;
  const def = UPGRADES.find((u) => u.id === id);
  return state.coins >= upgradeCost(def, state.upgradeLevels[id]);
}

export function buy(state, id) {
  if (!canBuy(state, id)) return false;
  const def = UPGRADES.find((u) => u.id === id);
  state.coins -= upgradeCost(def, state.upgradeLevels[id]);
  state.upgradeLevels[id] += 1;
  if (id === "goat") state.goats = Math.min(state.goats + 1, GOAT_CAP);
  return true;
}

export function save(state) {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: SAVE_VERSION,
        coins: state.coins,
        goats: state.goats,
        upgradeLevels: state.upgradeLevels,
        panic: state.panic,
        zen: state.zen
      })
    );
  } catch {
    // storage unavailable; autosave silently skips
  }
}

export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.version !== SAVE_VERSION) return null;
    const state = createState();
    state.coins = Math.max(0, Number(data.coins) || 0);
    state.goats = Math.min(Math.max(1, Math.round(Number(data.goats) || 1)), GOAT_CAP);
    state.upgradeLevels.goat = Math.max(0, state.goats - 1);
    for (const id of ["clover", "beds", "whistle"]) {
      state.upgradeLevels[id] = Math.max(0, Math.round(Number(data.upgradeLevels?.[id]) || 0));
    }
    state.panic = Math.min(Math.max(0, Math.round(Number(data.panic) || 0)), PANIC_CAP);
    state.zen = Math.max(0, Math.round(Number(data.zen) || 0));
    return state;
  } catch {
    return null;
  }
}

export function resetState(state) {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
  const fresh = createState();
  state.coins = fresh.coins;
  state.goats = fresh.goats;
  state.upgradeLevels = fresh.upgradeLevels;
  state.panic = fresh.panic;
  state.zen = fresh.zen;
}

export function startAutosave(state) {
  setInterval(() => save(state), 10000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") save(state);
  });
  window.addEventListener("beforeunload", () => save(state));
}