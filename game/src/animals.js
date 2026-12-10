// Amberfield Farm — animals.js
// The three chickens of the coop yard: Pip, Saffron and Mochi. They wander
// the fenced yard, peck at the ground, and lay one egg each per day.
// Clicking a chicken or the egg basket collects the waiting eggs.

'use strict';

// One chicken, with a wander target inside the coop yard.
function makeChicken(name, x, y, tint) {
  return {
    name: name,
    x: x,
    y: y,
    tint: tint,
    targetX: x,
    targetY: y,
    peckTimer: randRange(0, 2),
    pecking: false,
    facing: 1,
    bobPhase: randRange(0, Math.PI * 2),
  };
}

// The three chickens, spread across the coop yard.
function buildChickens() {
  const yard = TUNING.COOP;
  return [
    makeChicken('Pip', yard.x + 60, yard.y + 70, '#ffffff'),
    makeChicken('Saffron', yard.x + 140, yard.y + 120, '#f2c14e'),
    makeChicken('Mochi', yard.x + 200, yard.y + 60, '#e8b48a'),
  ];
}

// Pick a new wander target inside the yard.
function pickWanderTarget(chicken) {
  const yard = TUNING.COOP;
  chicken.targetX = yard.x + 24 + rng() * (yard.w - 48);
  chicken.targetY = yard.y + 24 + rng() * (yard.h - 48);
}

// Move the chickens a step; dt is seconds since the last frame.
function updateChickens(chickens, dt) {
  for (const c of chickens) {
    c.bobPhase += dt * 6;
    if (c.pecking) {
      c.peckTimer -= dt;
      if (c.peckTimer <= 0) {
        c.pecking = false;
        pickWanderTarget(c);
      }
      continue;
    }
    const dx = c.targetX - c.x;
    const dy = c.targetY - c.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 4) {
      c.pecking = true;
      c.peckTimer = randRange(0.8, 2.2);
      continue;
    }
    const speed = 26;
    c.x += (dx / dist) * speed * dt;
    c.y += (dy / dist) * speed * dt;
    c.facing = dx >= 0 ? 1 : -1;
  }
}

// Each chicken lays one egg at the end of the day.
function layEggs(chickens) {
  return chickens.length;
}

// How close a click must be to count as touching a chicken.
const CHICKEN_TOUCH_RADIUS = 26;

// Which chicken (if any) is under canvas point (x, y)?
function chickenAt(chickens, x, y) {
  for (const c of chickens) {
    const dx = x - c.x;
    const dy = y - c.y;
    if (dx * dx + dy * dy < CHICKEN_TOUCH_RADIUS * CHICKEN_TOUCH_RADIUS) return c;
  }
  return null;
}

// Is canvas point (x, y) on the egg basket by the coop gate?
function eggBasketAt(x, y) {
  const bx = TUNING.COOP.x + TUNING.COOP.w - 14;
  const by = TUNING.COOP.y + TUNING.COOP.h - 14;
  const dx = x - bx;
  const dy = y - by;
  return dx * dx + dy * dy < 30 * 30;
}

// Egg basket position (drawn by render.js, collected by input.js).
function eggBasketPos() {
  return {
    x: TUNING.COOP.x + TUNING.COOP.w - 14,
    y: TUNING.COOP.y + TUNING.COOP.h - 14,
  };
}
