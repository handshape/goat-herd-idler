import {
  UPGRADES,
  ZEN_UPGRADES,
  upgradeCost,
  zenUpgradeCost,
  GOAT_CAP
} from "./data/upgrades.js";

const SAVE_KEY = "goat-herd-idler-save";
const SAVE_VERSION = 1;
export const PANIC_CAP = 50;

export const OFFLINE_EFFICIENCY = 0.5;
export const OFFLINE_CAP_SECONDS = 8 * 60 * 60;

let lastSavedAt = Date.now();

export function createState() {
  return {
    version: SAVE_VERSION,
    coins: 0,
    goats: 1,
    upgradeLevels: { goat: 0, clover: 0, beds: 0, radio: 0, meadow: 0, fences: 0, whistle: 0, bells: 0 },
    zenLevels: { lotus: 0, garden: 0, mantra: 0 },
    panic: 0,
    zen: 0,
    zenEarned: 0
  };
}

export function herdSize(state) {
  return Math.min(state.goats, GOAT_CAP);
}

export function incomeRate(state) {
  const panicMult = 1 + 0.02 * Math.min(state.panic, PANIC_CAP);
  const perGoat = 1.0 + 0.5 * state.upgradeLevels.meadow;
  return (
    herdSize(state) *
    perGoat *
    (1 + 0.5 * state.upgradeLevels.clover) *
    (1 + 0.1 * state.upgradeLevels.whistle) *
    (1 + 0.1 * state.upgradeLevels.bells) *
    (1 + 0.05 * state.zenLevels.lotus) *
    (1 + 0.2 * state.zenLevels.mantra) *
    panicMult
  );
}

export function tick(state, dt) {
  state.coins += incomeRate(state) * dt;
}

export function isUnlocked(state, def) {
  if (!def.unlock) return true;
  const { metric, value } = def.unlock;
  if (metric === "goats") return herdSize(state) >= value;
  if (metric === "zenEarned") return state.zenEarned >= value;
  return true;
}

export function canBuy(state, id) {
  const def = UPGRADES.find((u) => u.id === id);
  if (!isUnlocked(state, def)) return false;
  if (id === "goat" && herdSize(state) >= GOAT_CAP) return false;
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

export function canBuyZen(state, id) {
  const def = ZEN_UPGRADES.find((u) => u.id === id);
  if (!isUnlocked(state, def)) return false;
  return state.zen >= zenUpgradeCost(def, state.zenLevels[id]);
}

export function buyZen(state, id) {
  if (!canBuyZen(state, id)) return false;
  const def = ZEN_UPGRADES.find((u) => u.id === id);
  state.zen -= zenUpgradeCost(def, state.zenLevels[id]);
  state.zenLevels[id] += 1;
  return true;
}

export function herdAfterAbsence(state, seconds) {
  const herd = herdSize(state);
  const elapsed = Math.min(Math.max(0, seconds), OFFLINE_CAP_SECONDS);
  const fenceMult = Math.pow(0.8, state.upgradeLevels.fences);
  const lost = Math.floor((herd - 1) * (elapsed / OFFLINE_CAP_SECONDS) * fenceMult);
  return Math.max(1, herd - lost);
}

export function offlineEarnings(state, seconds) {
  const elapsed = Math.min(Math.max(0, seconds), OFFLINE_CAP_SECONDS);
  const herd = herdSize(state);
  const remaining = herdAfterAbsence(state, seconds);
  const perGoat = incomeRate(state) / herd;
  const avgGoats = (herd + remaining) / 2;
  return Math.floor(perGoat * avgGoats * elapsed * OFFLINE_EFFICIENCY);
}

export function grantOfflineEarnings(state) {
  const seconds = Math.max(0, (Date.now() - lastSavedAt) / 1000);
  const coins = offlineEarnings(state, seconds);
  const herdBefore = herdSize(state);
  const herdAfter = herdAfterAbsence(state, seconds);
  if (coins > 0 || herdAfter < herdBefore) {
    state.coins += coins;
    state.goats = herdAfter;
    state.upgradeLevels.goat = Math.max(0, herdAfter - 1);
    lastSavedAt = Date.now();
    save(state);
  }
  return { coins, seconds, lostGoats: herdBefore - herdAfter };
}

export function save(state) {
  lastSavedAt = Date.now();
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        version: SAVE_VERSION,
        savedAt: lastSavedAt,
        coins: state.coins,
        goats: state.goats,
        upgradeLevels: state.upgradeLevels,
        zenLevels: state.zenLevels,
        panic: state.panic,
        zen: state.zen,
        zenEarned: state.zenEarned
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
    const savedAt = Number(data.savedAt) || 0;
    lastSavedAt = savedAt > 0 ? savedAt : Date.now();
    const state = createState();
    state.coins = Math.max(0, Number(data.coins) || 0);
    state.goats = Math.min(Math.max(1, Math.round(Number(data.goats) || 1)), GOAT_CAP);
    state.upgradeLevels.goat = Math.max(0, state.goats - 1);
    for (const id of ["clover", "beds", "radio", "meadow", "fences", "whistle", "bells"]) {
      state.upgradeLevels[id] = Math.max(0, Math.round(Number(data.upgradeLevels?.[id]) || 0));
    }
    for (const id of ["lotus", "garden", "mantra"]) {
      state.zenLevels[id] = Math.max(0, Math.round(Number(data.zenLevels?.[id]) || 0));
    }
    state.panic = Math.min(Math.max(0, Math.round(Number(data.panic) || 0)), PANIC_CAP);
    state.zen = Math.max(0, Math.round(Number(data.zen) || 0));
    const zenEarned = Number(data.zenEarned);
    state.zenEarned = Number.isFinite(zenEarned)
      ? Math.max(0, Math.round(zenEarned))
      : state.zen;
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
  lastSavedAt = Date.now();
  const fresh = createState();
  state.coins = fresh.coins;
  state.goats = fresh.goats;
  state.upgradeLevels = fresh.upgradeLevels;
  state.zenLevels = fresh.zenLevels;
  state.panic = fresh.panic;
  state.zen = fresh.zen;
  state.zenEarned = fresh.zenEarned;
}

export function startAutosave(state, onResumed) {
  setInterval(() => save(state), 10000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      save(state);
    } else if (onResumed) {
      onResumed();
    }
  });
  window.addEventListener("beforeunload", () => save(state));
}