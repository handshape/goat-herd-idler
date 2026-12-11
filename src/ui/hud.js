import { UPGRADES, ZEN_UPGRADES, GOAT_CAP, upgradeCost, zenUpgradeCost } from "../data/upgrades.js";
import { incomeRate, canBuy, canBuyZen, isUnlocked, herdSize, PANIC_CAP } from "../state.js";

const TOAST_DURATION_MS = 6000;
const FATE_TOAST_DURATION_MS = 4500;

export function createHud(hudRoot, shopRoot, state, actions) {
  hudRoot.innerHTML = `
    <div id="stats">
      <div id="coins">0</div>
      <div id="rate"></div>
      <div id="panic-wrap">
        <div id="panic-label">Panic</div>
        <div id="panic-bar"><div id="panic-fill"></div></div>
      </div>
      <div id="zen"></div>
    </div>
    <div id="toast"></div>
  `;

  shopRoot.innerHTML = `
    <h2>Upgrades</h2>
    <div id="shop-items"></div>
    <h2>Serenity</h2>
    <div id="zen-shop-items"></div>
    <button id="reset" type="button">Reset</button>
  `;

  const coinsEl = hudRoot.querySelector("#coins");
  const rateEl = hudRoot.querySelector("#rate");
  const panicFill = hudRoot.querySelector("#panic-fill");
  const zenEl = hudRoot.querySelector("#zen");
  const toastEl = hudRoot.querySelector("#toast");
  const itemsEl = shopRoot.querySelector("#shop-items");
  const zenItemsEl = shopRoot.querySelector("#zen-shop-items");
  const resetBtn = shopRoot.querySelector("#reset");

  const itemEls = new Map();
  for (const def of UPGRADES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "shop-item";
    btn.innerHTML = `
      <span class="name"></span>
      <span class="desc">${def.desc}</span>
      <span class="level"></span>
      <span class="cost"></span>
    `;
    btn.addEventListener("click", () => actions.onBuy(def.id));
    itemsEl.appendChild(btn);
    itemEls.set(def.id, {
      btn,
      name: btn.querySelector(".name"),
      level: btn.querySelector(".level"),
      cost: btn.querySelector(".cost")
    });
  }

  const zenItemEls = new Map();
  for (const def of ZEN_UPGRADES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "shop-item";
    btn.innerHTML = `
      <span class="name"></span>
      <span class="desc">${def.desc}</span>
      <span class="level"></span>
      <span class="cost"></span>
    `;
    btn.addEventListener("click", () => actions.onBuyZen(def.id));
    zenItemsEl.appendChild(btn);
    zenItemEls.set(def.id, {
      btn,
      name: btn.querySelector(".name"),
      level: btn.querySelector(".level"),
      cost: btn.querySelector(".cost")
    });
  }

  resetBtn.addEventListener("click", actions.onReset);

  const toastQueue = [];
  let toastTimer = 0;
  let toastBusy = false;

  function showNextToast() {
    const next = toastQueue.shift();
    if (!next) {
      toastBusy = false;
      return;
    }
    toastEl.textContent = next.text;
    toastEl.classList.add("visible");
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("visible");
      toastTimer = setTimeout(showNextToast, 450);
    }, next.duration);
  }

  function enqueueToast(text, duration) {
    toastQueue.push({ text, duration });
    if (!toastBusy) {
      toastBusy = true;
      showNextToast();
    }
  }

  function showAwayEarnings(seconds, coins, lostGoats, fates) {
    const away = formatDuration(seconds);
    const earned = formatCoins(coins);
    let text = `While you were away (${away}), the herd earned ${earned} coins at half rate.`;
    if (lostGoats > 0) {
      const noun = lostGoats === 1 ? "goat wandered off" : "goats wandered off";
      text += ` ${lostGoats} ${noun}.`;
    }
    enqueueToast(text, TOAST_DURATION_MS);
    for (const fate of fates) {
      enqueueToast(fate, FATE_TOAST_DURATION_MS);
    }
  }

  function update() {
    coinsEl.textContent = formatCoins(state.coins);
    rateEl.textContent = `${incomeRate(state).toFixed(1)} coins/s`;
    panicFill.style.width = `${(Math.min(state.panic, PANIC_CAP) / PANIC_CAP) * 100}%`;
    zenEl.textContent = `Zen ${state.zen}`;

    for (const def of UPGRADES) {
      const els = itemEls.get(def.id);
      const level = state.upgradeLevels[def.id];
      const maxed = def.id === "goat" && herdSize(state) >= GOAT_CAP;
      const unlocked = isUnlocked(state, def);
      els.name.textContent = def.name;
      els.level.textContent = `Level ${level}`;
      els.cost.textContent = !unlocked
        ? unlockText(def)
        : maxed
          ? "Herd full"
          : `${formatCoins(upgradeCost(def, level))} coins`;
      els.btn.classList.toggle("locked", !unlocked);
      els.btn.disabled = !unlocked || maxed || !canBuy(state, def.id);
    }

    for (const def of ZEN_UPGRADES) {
      const els = zenItemEls.get(def.id);
      const level = state.zenLevels[def.id];
      const unlocked = isUnlocked(state, def);
      els.name.textContent = def.name;
      els.level.textContent = `Level ${level}`;
      els.cost.textContent = !unlocked
        ? unlockText(def)
        : `${formatCoins(zenUpgradeCost(def, level))} Zen`;
      els.btn.classList.toggle("locked", !unlocked);
      els.btn.disabled = !unlocked || !canBuyZen(state, def.id);
    }
  }

  return { update, showAwayEarnings };
}

function unlockText(def) {
  const { metric, value } = def.unlock;
  if (metric === "goats") return `Reach ${value} goats`;
  if (metric === "zenEarned") return `Earn ${value} Zen`;
  return "Locked";
}

function formatDuration(totalSeconds) {
  const s = Math.floor(totalSeconds);
  if (s >= 3600) {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  }
  if (s >= 60) {
    return `${Math.floor(s / 60)}m`;
  }
  return `${s}s`;
}

function formatCoins(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
  return Math.floor(n).toString();
}