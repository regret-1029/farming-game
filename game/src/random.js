// Amberfield Farm — random.js
// Deterministic randomness: mulberry32, seeded once per game from
// TUNING.RNG_SEED. No Math.random and no Date.now anywhere in game logic,
// so weather and chicken wandering replay identically every run.

'use strict';

// mulberry32: a small, fast, well-behaved seeded PRNG.
// mulberry32's golden-ratio increment, as a named constant.
const MULBERRY_INCREMENT = 0x6d2b79f5;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + MULBERRY_INCREMENT) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One shared RNG for the whole game, created at load time.
const rng = mulberry32(TUNING.RNG_SEED);

// A fresh RNG stream for one named purpose (e.g. one day's weather),
// derived from the fixed seed so it never depends on call order.
function rngFor(label, day) {
  let hash = TUNING.RNG_SEED;
  const text = label + ':' + day;
  for (let i = 0; i < text.length; i++) {
    hash = (Math.imul(hash, 31) + text.charCodeAt(i)) | 0;
  }
  return mulberry32(hash);
}

// Roll the weather for a given day: 'sunny' or 'rainy'.
function rollWeatherForDay(day) {
  const dayRng = rngFor('weather', day);
  return dayRng() < WEATHER.sunnyChance ? 'sunny' : 'rainy';
}

// Pick an integer in [min, max] from the shared RNG.
function randInt(min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

// Pick a float in [min, max) from the shared RNG.
function randRange(min, max) {
  return min + rng() * (max - min);
}

// Pick one element of an array from the shared RNG.
function randPick(list) {
  return list[Math.floor(rng() * list.length)];
}
