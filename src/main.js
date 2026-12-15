import { createLoop } from "./loop.js";
import {
  createState,
  load,
  tick,
  buy,
  buyZen,
  resetState,
  startAutosave,
  save,
  grantOfflineEarnings
} from "./state.js";
import { createScene, WIDTH, HEIGHT } from "./scene.js";
import { createHud } from "./ui/hud.js";
import { createIntro } from "./ui/intro.js";
import { FATES } from "./data/fates.js";
import { defineSprite, loadSprites } from "./render/sprites.js";
import { applyTheme, christmas } from "./theme.js";

const TOAST_MIN_SECONDS = 60;

function pickFate() {
  return FATES[Math.floor(Math.random() * FATES.length)];
}

defineSprite("goat", "goat.svg");
defineSprite("tree", "tree.svgz");
defineSprite("herder", "goatherd.svgz");
defineSprite("herder-meditating", "goatherd-meditating.svgz");
defineSprite("herder-elevated", "goatherd-elevated.svgz");
defineSprite("herder-ascended", "goatherd-ascended.svgz");
defineSprite("tea", "cup-soda.svg", "#8a5a2b");
defineSprite("rock", "mountain.svg", "#7d7d85");
defineSprite("fence", "fence.svg", "#8a6b4a");
defineSprite("hay", "wheat.svg", "#d9a441");
defineSprite("bin", "trash-2.svg", "#6b7280");
defineSprite("banana", "banana.svg", "#e8c832");
defineSprite("can", "cup-soda.svg", "#9aa3ad");
defineSprite("keyboard", "keyboard.svg", "#555c66");
defineSprite("pizza", "pizza.svg", "#d98e4a");

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const hudRoot = document.getElementById("hud");
const shopRoot = document.getElementById("shop-root");

const loaded = load();
const isNewGame = loaded === null;
const state = loaded ?? createState();
let scene = null;
let hud = null;
let intro = null;

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
}

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = christmas ? "#0e1a15" : "#1a1626";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const scale = Math.min(canvas.width / WIDTH, canvas.height / HEIGHT);
  const ox = (canvas.width - WIDTH * scale) / 2;
  const oy = (canvas.height - HEIGHT * scale) / 2;
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  scene.draw(ctx);
}

function onBuy(id) {
  if (buy(state, id)) save(state);
}

function onBuyZen(id) {
  if (buyZen(state, id)) save(state);
}

function onReset() {
  if (!window.confirm("Reset all progress?")) return;
  resetState(state);
  intro?.show();
}

function grantAwayEarnings() {
  const { coins, seconds, lostGoats } = grantOfflineEarnings(state);
  if (coins > 0 && seconds >= TOAST_MIN_SECONDS) {
    const fates = lostGoats > 0 ? [pickFate()] : [];
    hud.showAwayEarnings(seconds, coins, lostGoats, fates);
  }
}

async function boot() {
  applyTheme();
  await loadSprites();
  scene = createScene(state);
  hud = createHud(hudRoot, shopRoot, state, { onBuy, onBuyZen, onReset });
  intro = createIntro();
  window.addEventListener("resize", resize);
  resize();
  startAutosave(state, grantAwayEarnings);
  grantAwayEarnings();
  if (isNewGame) intro.show();

  const loop = createLoop(
    (dt) => {
      tick(state, dt);
      scene.update(dt);
      hud.update();
    },
    render
  );
  loop.start();
}

boot();