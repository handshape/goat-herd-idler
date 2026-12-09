export const UPGRADES = [
  {
    id: "goat",
    name: "Buy Goat",
    desc: "Adds one more goat to the herd.",
    baseCost: 15,
    scale: 1.35
  },
  {
    id: "clover",
    name: "Clover Snacks",
    desc: "+50% coin rate per goat, per level.",
    baseCost: 50,
    scale: 1.6
  },
  {
    id: "beds",
    name: "Comfy Beds",
    desc: "Goats hop and eat 20% more often, per level.",
    baseCost: 100,
    scale: 1.7
  },
  {
    id: "whistle",
    name: "Golden Whistle",
    desc: "+10% global income, per level.",
    baseCost: 250,
    scale: 1.8
  }
];

export const GOAT_CAP = 30;

export function upgradeCost(def, level) {
  return Math.ceil(def.baseCost * Math.pow(def.scale, level));
}