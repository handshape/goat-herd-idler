import { drawSprite } from "../render/sprites.js";

const STATES = {
  IDLE: "idle",
  WANDER: "wander",
  HOP: "hop",
  SIT: "sit",
  EAT: "eat",
  GRAZE: "graze"
};

function rand(min, max) {
  return min + Math.random() * (max - min);
}

export function createGoat(id, bounds) {
  return {
    id,
    x: rand(bounds.xMin, bounds.xMax),
    y: rand(bounds.yMin, bounds.yMax),
    dir: Math.random() < 0.5 ? -1 : 1,
    state: STATES.IDLE,
    timer: rand(0.5, 3),
    targetX: 0,
    speed: rand(38, 66),
    hop: null,
    prop: null,
    eatTarget: null,
    chew: 0,
    bobPhase: rand(0, Math.PI * 2)
  };
}

export function updateGoat(goat, dt, world) {
  const freq = world.actionFreq;
  goat.bobPhase += dt * 7;

  switch (goat.state) {
    case STATES.IDLE:
      goat.timer -= dt * freq;
      if (goat.timer <= 0) pickAction(goat, world);
      break;

    case STATES.WANDER: {
      const dx = goat.targetX - goat.x;
      const step = goat.speed * dt;
      if (Math.abs(dx) <= step) {
        goat.x = goat.targetX;
        toIdle(goat);
      } else {
        goat.dir = Math.sign(dx);
        goat.x += goat.dir * step;
      }
      break;
    }

    case STATES.HOP: {
      const hop = goat.hop;
      hop.t = Math.min(1, hop.t + dt / hop.duration);
      const t = hop.t;
      goat.x = hop.fromX + (hop.toX - hop.fromX) * t;
      goat.y = hop.fromY + (hop.toY - hop.fromY) * t - Math.sin(t * Math.PI) * hop.height;
      goat.dir = hop.toX >= hop.fromX ? 1 : -1;
      if (t >= 1) {
        goat.hop = null;
        if (hop.landsOnProp) {
          goat.state = STATES.SIT;
          goat.timer = rand(1.5, 3.5);
        } else {
          goat.prop = null;
          toIdle(goat);
        }
      }
      break;
    }

    case STATES.SIT:
      goat.timer -= dt * freq;
      if (goat.timer <= 0) {
        const prop = goat.prop;
        goat.prop = null;
        if (prop) prop.occupied = false;
        goat.hop = {
          fromX: goat.x,
          fromY: goat.y,
          toX: hopTargetX(goat, world),
          toY: rand(world.bounds.yMin, world.bounds.yMax),
          t: 0,
          duration: 0.5,
          height: 46,
          landsOnProp: false
        };
        goat.state = STATES.HOP;
      }
      break;

    case STATES.EAT: {
      const item = goat.eatTarget;
      if (!item || item.eaten) {
        if (item) item.claimed = false;
        goat.eatTarget = null;
        toIdle(goat);
        break;
      }
      const dx = item.x - goat.x;
      const step = goat.speed * 1.15 * dt;
      if (Math.abs(dx) > step) {
        goat.dir = Math.sign(dx);
        goat.x += goat.dir * step;
      } else {
        goat.chew += dt;
        item.scale = Math.max(0, 1 - goat.chew / 1.4);
        if (goat.chew >= 1.4) {
          item.eaten = true;
          item.respawn = 20;
          item.claimed = false;
          goat.eatTarget = null;
          toIdle(goat);
        }
      }
      break;
    }

    case STATES.GRAZE:
      goat.timer -= dt * freq;
      if (goat.timer <= 0) toIdle(goat);
      break;
  }
}

function toIdle(goat) {
  goat.state = STATES.IDLE;
  goat.timer = rand(0.8, 3.2);
}

// A hop destination within maxHopX of the goat, kept inside the bounds.
function hopTargetX(goat, world) {
  const { xMin, xMax } = world.bounds;
  const span = Math.min(world.maxHopX, xMax - xMin);
  return rand(Math.max(xMin, goat.x - span), Math.min(xMax, goat.x + span));
}

function pickAction(goat, world) {
  const roll = Math.random();
  // Goats only hop to props within reach; distant ones are simply out of range.
  const freeProps = world.props.filter(
    (p) => !p.occupied && Math.abs(p.x - goat.x) <= world.maxHopX
  );
  const freeGarbage = world.garbage.filter((g) => !g.eaten && !g.claimed);

  if (roll < 0.22 && freeProps.length > 0) {
    const prop = freeProps[Math.floor(Math.random() * freeProps.length)];
    prop.occupied = true;
    goat.prop = prop;
    const topY = prop.y - prop.h;
    goat.hop = {
      fromX: goat.x,
      fromY: goat.y,
      toX: prop.x,
      toY: topY,
      t: 0,
      duration: 0.55,
      height: 62 + Math.max(0, goat.y - topY) * 0.25,
      landsOnProp: true
    };
    goat.state = STATES.HOP;
  } else if (roll < 0.48 && freeGarbage.length > 0) {
    const item = freeGarbage[Math.floor(Math.random() * freeGarbage.length)];
    item.claimed = true;
    goat.eatTarget = item;
    goat.chew = 0;
    goat.state = STATES.EAT;
  } else if (roll < 0.74) {
    goat.state = STATES.GRAZE;
    goat.timer = rand(1.5, 4);
  } else {
    goat.targetX = rand(world.bounds.xMin, world.bounds.xMax);
    goat.state = STATES.WANDER;
  }
}

export function drawGoat(ctx, goat) {
  let yOff = 0;
  if (goat.state === STATES.WANDER) yOff = Math.sin(goat.bobPhase) * 2;
  else if (goat.state === STATES.EAT) yOff = Math.sin(goat.chew * 18) * 1.5;
  else if (goat.state === STATES.GRAZE) yOff = 5;
  drawSprite(ctx, "goat", goat.x, goat.y - 19 + yOff, 38, 38, { flip: goat.dir < 0 });
}