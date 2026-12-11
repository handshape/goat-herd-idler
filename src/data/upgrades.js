export const UPGRADES = [
  {
    id: "goat",
    name: "Buy Goat",
    desc: "Adds one more goat to the herd.",
    baseCost: 20,
    scale: 1.4
  },
  {
    id: "clover",
    name: "Clover Snacks",
    desc: "+50% coin rate per goat, per level.",
    baseCost: 80,
    scale: 1.75
  },
  {
    id: "beds",
    name: "Comfy Beds",
    desc: "Goats hop and eat 20% more often, per level.",
    baseCost: 160,
    scale: 1.85
  },
  {
    id: "radio",
    name: "Pasture Radio",
    desc: "Goats hop and eat 30% more often, per level.",
    baseCost: 300,
    scale: 1.8,
    unlock: { metric: "goats", value: 8 }
  },
  {
    id: "meadow",
    name: "Wildflower Meadow",
    desc: "+0.5 base coins per goat, per level.",
    baseCost: 500,
    scale: 1.85,
    unlock: { metric: "zenEarned", value: 50 }
  },
  {
    id: "fences",
    name: "Reinforced Fences",
    desc: "20% fewer goats wander off while away, per level.",
    baseCost: 400,
    scale: 1.9,
    unlock: { metric: "goats", value: 15 }
  },
  {
    id: "whistle",
    name: "Golden Whistle",
    desc: "+10% global income, per level.",
    baseCost: 400,
    scale: 1.95
  },
  {
    id: "bells",
    name: "Silver Bells",
    desc: "+10% global income, per level.",
    baseCost: 900,
    scale: 2.0,
    unlock: { metric: "zenEarned", value: 250 }
  }
];

export const ZEN_UPGRADES = [
  {
    id: "lotus",
    name: "Lotus Cushion",
    desc: "+5% global income, per level.",
    baseCost: 30,
    scale: 1.75
  },
  {
    id: "garden",
    name: "Zen Garden",
    desc: "+1 Zen per news bubble, per level.",
    baseCost: 50,
    scale: 2.0
  },
  {
    id: "mantra",
    name: "Morning Mantra",
    desc: "+20% global income, per level.",
    baseCost: 75,
    scale: 2.0,
    unlock: { metric: "zenEarned", value: 65 }
  }
];

export const GOAT_CAP = 30;

export function upgradeCost(def, level) {
  return Math.ceil(def.baseCost * Math.pow(def.scale, level));
}

export function zenUpgradeCost(def, level) {
  return Math.ceil(def.baseCost * Math.pow(def.scale, level));
}