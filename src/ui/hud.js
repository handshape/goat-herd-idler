import { UPGRADES, GOAT_CAP, upgradeCost } from "../data/upgrades.js";
import { incomeRate, canBuy, herdSize, PANIC_CAP } from "../state.js";

export function createHud(root, state, actions) {
  root.innerHTML = `
    <div id="stats">
      <div id="coins">0</div>
      <div id="rate"></div>
      <div id="panic-wrap">
        <div id="panic-label">Panic</div>
        <div id="panic-bar"><div id="panic-fill"></div></div>
      </div>
      <div id="zen"></div>
    </div>
    <div id="shop">
      <h2>Upgrades</h2>
      <div id="shop-items"></div>
      <button id="reset" type="button">Reset</button>
    </div>
  `;

  const coinsEl = root.querySelector("#coins");
  const rateEl = root.querySelector("#rate");
  const panicFill = root.querySelector("#panic-fill");
  const zenEl = root.querySelector("#zen");
  const itemsEl = root.querySelector("#shop-items");
  const resetBtn = root.querySelector("#reset");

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

  resetBtn.addEventListener("click", actions.onReset);

  function update() {
    coinsEl.textContent = formatCoins(state.coins);
    rateEl.textContent = `${incomeRate(state).toFixed(1)} coins/s`;
    panicFill.style.width = `${(Math.min(state.panic, PANIC_CAP) / PANIC_CAP) * 100}%`;
    zenEl.textContent = `Zen ${state.zen}`;

    for (const def of UPGRADES) {
      const els = itemEls.get(def.id);
      const level = state.upgradeLevels[def.id];
      const maxed = def.id === "goat" && herdSize(state) >= GOAT_CAP;
      els.name.textContent = def.name;
      els.level.textContent = `Level ${level}`;
      els.cost.textContent = maxed
        ? "Herd full"
        : `${formatCoins(upgradeCost(def, level))} coins`;
      els.btn.disabled = maxed || !canBuy(state, def.id);
    }
  }

  return { update };
}

function formatCoins(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}k`;
  return Math.floor(n).toString();
}