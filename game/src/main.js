// Amberfield Farm — main.js
// Game state, the main loop, and the wiring between input, world, shop,
// animals, audio and render. The HUD and toolbar are DOM; the farm is canvas.

'use strict';

// The whole game state in one object.
const state = {
  day: 1,
  weather: rollWeatherForDay(1),
  timeLeft: TUNING.DAY_SECONDS,
  plots: buildField(),
  chickens: buildChickens(),
  inv: buildInventory(),
  upgrades: {},
  player: { x: 620, y: 660, facing: 1, moving: false },
  moveTarget: null,
  swingT: 0,
  swingPlot: null,
  particles: [],
  clouds: [
    { x: 120, y: 90, speed: 6 },
    { x: 520, y: 60, speed: 9 },
    { x: 900, y: 130, speed: 5 },
    { x: 300, y: 170, speed: 7 },
  ],
  hoverPlot: null,
  started: false,
  paused: false,
  summary: null,
  shopOpen: false,
  sunset: false,
  elapsed: 0,
};

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Spawn a small burst of particles at a plot (dust, splash or sparkle).
function spawnParticles(plot, color, count) {
  const r = plotRect(plot);
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: r.x + r.w / 2 + (rng() - 0.5) * 30,
      y: r.y + r.h / 2 + (rng() - 0.5) * 20,
      vx: (rng() - 0.5) * 60,
      vy: -20 - rng() * 50,
      life: 0.5 + rng() * 0.3,
      maxLife: 0.8,
      size: 2 + rng() * 3,
      color: color,
    });
  }
}

// Start the swing animation toward a plot.
function startSwing(plot) {
  state.swingT = TUNING.SWING_MS / 1000;
  state.swingPlot = plot;
  const r = plotRect(plot);
  state.player.facing = r.x + r.w / 2 >= state.player.x ? 1 : -1;
}

// Act on a plot with the currently selected tool.
function actOnPlot(plot) {
  if (isLockedRow(plot.row) && plot.row >= openFieldRows(state.upgrades)) return;
  startSwing(plot);
  if (selectedTool === 'hoe') {
    if (tillPlot(plot)) {
      SoundBank.till();
      spawnParticles(plot, '#b5773a', 8);
    }
  } else if (selectedTool === 'seeds') {
    if (state.inv.seeds[selectedSeed] > 0 && plantPlot(plot, selectedSeed)) {
      state.inv.seeds[selectedSeed]--;
      SoundBank.plant();
      spawnParticles(plot, '#7cc46a', 8);
      updateHUD();
    }
  } else if (selectedTool === 'water') {
    const n = waterPlot(state.plots, plot, hasUpgrade(state.upgrades, 'copperCan'));
    if (n > 0) {
      SoundBank.water();
      spawnParticles(plot, '#7fb2e0', 10);
    }
  } else if (selectedTool === 'basket') {
    const cropId = harvestPlot(plot);
    if (cropId) {
      state.inv.harvest[cropId]++;
      SoundBank.harvest();
      spawnParticles(plot, '#f2c14e', 10);
      updateHUD();
    }
  }
}

// End the day: crops grow, chickens lay, tomorrow's weather rolls in.
function endDay() {
  if (!state.started || state.summary) return;
  const grown = advanceCrops(state.plots);
  const eggs = layEggs(state.chickens);
  state.inv.uncollectedEggs = Math.min(12, state.inv.uncollectedEggs + eggs);
  const oldDay = state.day;
  state.day++;
  state.weather = rollWeatherForDay(state.day);
  if (state.weather === 'rainy') rainWatersField(state.plots);
  state.timeLeft = TUNING.DAY_SECONDS;
  state.summary = {
    day: oldDay,
    season: seasonForDay(oldDay),
    grown: grown,
    eggs: eggs,
    tomorrowWeather: state.weather === 'rainy' ? 'Rainy' : 'Sunny',
    tomorrowSeason: seasonForDay(state.day),
    coins: state.inv.coins,
  };
  SoundBank.harvest();
  updateHUD();
}

// Close the day-summary overlay and keep playing.
function dismissSummary() {
  state.summary = null;
}

// Start the game from the title screen.
function startGame() {
  state.started = true;
  document.getElementById('title-screen').style.display = 'none';
  SoundBank.ensure();
  SoundBank.startMelody();
  updateHUD();
}

// Refresh every HUD number from the state.
function updateHUD() {
  const season = seasonForDay(state.day);
  const year = yearForDay(state.day);
  document.getElementById('hud-day').textContent =
    'Day ' + state.day + ' — ' + season + (year > 1 ? ' · Year ' + year : '');
  document.getElementById('hud-weather').textContent =
    state.weather === 'rainy' ? '🌧 Rainy' : '☀ Sunny';
  document.getElementById('hud-coins').textContent = '🪙 ' + state.inv.coins + ' coins';
  const seasonCrop = seasonCropId(state.day);
  let seedsText = 'Seeds: ';
  let harvestText = 'Harvest: ';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const star = seasonCrop === id ? '★' : '';
    seedsText += crop.short + ' ' + state.inv.seeds[id] + star + '  ';
    harvestText += crop.short + ' ' + state.inv.harvest[id] + '  ';
  }
  document.getElementById('hud-seeds').textContent = seedsText;
  document.getElementById('hud-harvest').textContent = harvestText;
  document.getElementById('hud-eggs').textContent =
    '🥚 Eggs ' + state.inv.eggs + ' (+' + state.inv.uncollectedEggs + ' in coop)';
  const goal = document.getElementById('hud-goal');
  goal.textContent = 'Goal: ' + TUNING.GOAL_TEXT + ' (' + state.inv.coins + '/' + TUNING.GOAL_COINS + ')';
  goal.className = state.inv.coins >= TUNING.GOAL_COINS ? 'goal done' : 'goal';
}

// Highlight the selected tool and seed in the toolbar.
function updateToolbar() {
  const toolButtons = document.querySelectorAll('#toolbar .tool-btn');
  for (const btn of toolButtons) {
    btn.classList.toggle('selected', btn.dataset.tool === selectedTool);
  }
  const seedButtons = document.querySelectorAll('#toolbar .seed-btn');
  for (const btn of seedButtons) {
    btn.classList.toggle('selected', btn.dataset.seed === selectedSeed);
  }
  document.getElementById('toolbar-tool').textContent =
    'Tool: ' + TOOL_LABELS[selectedTool] +
    (selectedTool === 'seeds' ? ' — ' + CROPS[selectedSeed].name : '');
}

// Build the shop panel rows from the catalogues.
function buildShop() {
  const seedList = document.getElementById('shop-seeds');
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const row = document.createElement('div');
    row.className = 'shop-row';
    row.innerHTML =
      '<span>' + crop.name + ' seed — ' + crop.seedPrice + ' coins ' +
      '(grows ' + crop.growDays + ' days, sells ' + crop.sellPrice + ')</span>';
    const btn = document.createElement('button');
    btn.textContent = 'Buy';
    btn.addEventListener('click', function () {
      if (buySeed(state.inv, id)) {
        SoundBank.coin();
        updateHUD();
        refreshShop();
      }
    });
    row.appendChild(btn);
    seedList.appendChild(row);
  }
  const upList = document.getElementById('shop-upgrades');
  for (const id of UPGRADE_IDS) {
    const up = UPGRADES[id];
    const row = document.createElement('div');
    row.className = 'shop-row';
    row.id = 'upgrade-' + id;
    row.innerHTML = '<span>' + up.name + ' — ' + up.price + ' coins. ' + up.blurb + '</span>';
    const btn = document.createElement('button');
    btn.textContent = 'Buy';
    btn.addEventListener('click', function () {
      if (buyUpgrade(state.inv, state.upgrades, id)) {
        SoundBank.coin();
        updateHUD();
        refreshShop();
      }
    });
    row.appendChild(btn);
    upList.appendChild(row);
  }
  document.getElementById('shop-sell').addEventListener('click', function () {
    const earned = sellAll(state.inv, state.day);
    if (earned > 0) {
      SoundBank.coin();
      document.getElementById('shop-message').textContent =
        'Sold everything for ' + earned + ' coins!';
      updateHUD();
      refreshShop();
    } else {
      document.getElementById('shop-message').textContent = 'Nothing to sell yet — harvest first!';
    }
  });
  document.getElementById('shop-close').addEventListener('click', closeShop);
}

// Grey out upgrades the player already owns; update the shop coin readout.
function refreshShop() {
  document.getElementById('shop-coins').textContent = 'Coins: ' + state.inv.coins;
  for (const id of UPGRADE_IDS) {
    const row = document.getElementById('upgrade-' + id);
    if (!row) continue;
    const btn = row.querySelector('button');
    if (hasUpgrade(state.upgrades, id)) {
      btn.disabled = true;
      btn.textContent = 'Owned';
    }
  }
}

function openShop() {
  state.shopOpen = true;
  refreshShop();
  document.getElementById('shop-panel').style.display = 'block';
}

function closeShop() {
  state.shopOpen = false;
  document.getElementById('shop-panel').style.display = 'none';
}

function toggleShop() {
  if (state.shopOpen) closeShop();
  else openShop();
}

function togglePause() {
  state.paused = !state.paused;
  document.getElementById('pause-note').style.display = state.paused ? 'block' : 'none';
}

// Mouse: click to act, click the stall for the shop, click chickens/eggs
// to collect, click anywhere else to walk there.
function installMouse() {
  canvas.addEventListener('mousemove', function (e) {
    const p = canvasPoint(canvas, e);
    state.hoverPlot = plotAt(state.plots, p.x, p.y);
  });
  canvas.addEventListener('click', function (e) {
    SoundBank.ensure();
    if (!state.started) {
      startGame();
      return;
    }
    if (state.summary) {
      dismissSummary();
      return;
    }
    if (state.shopOpen) return;
    const p = canvasPoint(canvas, e);
    if (stallAt(p.x, p.y)) {
      openShop();
      return;
    }
    const chicken = chickenAt(state.chickens, p.x, p.y);
    if (chicken || eggBasketAt(p.x, p.y)) {
      const n = collectEggs(state.inv);
      if (n > 0) {
        SoundBank.cluck();
        updateHUD();
      }
      return;
    }
    const plot = plotAt(state.plots, p.x, p.y);
    if (plot) {
      actOnPlot(plot);
      return;
    }
    // Otherwise walk toward the clicked spot.
    const clamped = clampPlayer(p.x, p.y);
    state.moveTarget = clamped;
  });
}

// One frame: move the player, tick the clock, update particles and draw.
function update(dt, t) {
  // Player movement from keys.
  const mv = moveVector();
  let moving = false;
  if (mv.x !== 0 || mv.y !== 0) {
    state.moveTarget = null;
    const speed = walkSpeed(state.upgrades);
    const next = clampPlayer(
      state.player.x + mv.x * speed * dt,
      state.player.y + mv.y * speed * dt
    );
    state.player.x = next.x;
    state.player.y = next.y;
    state.player.facing = mv.x !== 0 ? (mv.x > 0 ? 1 : -1) : state.player.facing;
    moving = true;
  } else if (state.moveTarget) {
    const dx = state.moveTarget.x - state.player.x;
    const dy = state.moveTarget.y - state.player.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 6) {
      state.moveTarget = null;
    } else {
      const speed = walkSpeed(state.upgrades);
      const next = clampPlayer(
        state.player.x + (dx / dist) * speed * dt,
        state.player.y + (dy / dist) * speed * dt
      );
      state.player.x = next.x;
      state.player.y = next.y;
      state.player.facing = dx >= 0 ? 1 : -1;
      moving = true;
    }
  }
  state.player.moving = moving;
  updateChickens(state.chickens, dt);
  // Tool swing timer (held mid-swing in screenshot scenes).
  if (state.swingT > 0 && !state.swingHold) state.swingT -= dt;
  // Particles.
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 120 * dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
  // Day clock.
  if (state.started && !state.paused && !state.summary && !state.shopOpen) {
    state.timeLeft -= dt;
    state.elapsed += dt;
    if (state.timeLeft <= 0) endDay();
  }
  // Timer bar.
  const bar = document.getElementById('hud-timer-fill');
  if (bar) {
    bar.style.width = Math.max(0, (state.timeLeft / TUNING.DAY_SECONDS) * 100) + '%';
  }
}

function frame(now) {
  const t = now / 1000;
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  update(dt, t);
  drawScene(ctx, state, t);
  requestAnimationFrame(frame);
}

// Wire the toolbar buttons.
function installToolbar() {
  const toolButtons = document.querySelectorAll('#toolbar .tool-btn');
  for (const btn of toolButtons) {
    btn.addEventListener('click', function () {
      selectTool(btn.dataset.tool);
    });
  }
  const seedButtons = document.querySelectorAll('#toolbar .seed-btn');
  for (const btn of seedButtons) {
    btn.addEventListener('click', function () {
      selectedSeed = btn.dataset.seed;
      selectTool('seeds');
    });
  }
  document.getElementById('btn-end-day').addEventListener('click', endDay);
  document.getElementById('btn-shop').addEventListener('click', toggleShop);
  document.getElementById('btn-mute').addEventListener('click', function () {
    const muted = SoundBank.toggleMute();
    document.getElementById('btn-mute').textContent = muted ? '🔇 Muted' : '🔊 Sound';
  });
  document.getElementById('btn-pause').addEventListener('click', togglePause);
}

// Boot: build the shop, wire input, apply a screenshot scene, start looping.
function boot() {
  buildShop();
  installToolbar();
  installMouse();
  // The title screen is a full-frame overlay, so it gets its own click
  // handler: the canvas underneath never sees that first click.
  document.getElementById('title-screen').addEventListener('click', function () {
    SoundBank.ensure();
    startGame();
  });
  installKeyboard(endDay, toggleShop, function () {
    const muted = SoundBank.toggleMute();
    document.getElementById('btn-mute').textContent = muted ? '🔇 Muted' : '🔊 Sound';
  }, togglePause, cycleSeed);
  if (typeof applyShotScene === 'function') applyShotScene(state);
  updateHUD();
  updateToolbar();
  requestAnimationFrame(frame);
}

// Test hooks for the headless play-test driver (not used by the game).
window.AMF = {
  state: state,
  endDay: endDay,
  actOnPlot: actOnPlot,
  startGame: startGame,
  openShop: openShop,
  closeShop: closeShop,
  sellAll: function () { return sellAll(state.inv, state.day); },
};

document.addEventListener('DOMContentLoaded', boot);
