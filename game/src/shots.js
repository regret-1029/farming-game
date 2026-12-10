// Amberfield Farm — shots.js
// Screenshot scenes: reading ?shot=1..4 in the URL sets up a staged farm
// state (field maturity mix, coins, day/season, tool in hand) so the
// screenshots show the game at its best. ?shot=0 (default) is fresh play.

'use strict';

// Till a plot and plant a crop with a given banked progress.
function stagePlot(state, col, row, cropId, progress, watered) {
  const plot = state.plots[row * TUNING.FIELD_COLS + col];
  plot.tilled = true;
  plot.cropId = cropId;
  plot.progress = progress;
  plot.watered = !!watered;
}

// Till a plot with nothing planted.
function stageTilled(state, col, row) {
  const plot = state.plots[row * TUNING.FIELD_COLS + col];
  plot.tilled = true;
}

// A mixed-maturity field: every crop at a different stage.
function stageMixedField(state) {
  // Radishes: mature (2 watered days).
  stagePlot(state, 0, 0, 'radish', 2, false);
  stagePlot(state, 1, 0, 'radish', 2, false);
  stagePlot(state, 2, 0, 'radish', 1, true);
  // Wheat: growing (2 of 3 days).
  stagePlot(state, 3, 0, 'wheat', 2, true);
  stagePlot(state, 4, 0, 'wheat', 2, false);
  stagePlot(state, 5, 0, 'wheat', 1, true);
  // Pumpkins: sprout and growing.
  stagePlot(state, 0, 1, 'pumpkin', 1, true);
  stagePlot(state, 1, 1, 'pumpkin', 3, false);
  stagePlot(state, 2, 1, 'pumpkin', 4, false);
  // Moonberries: seed, sprout, growing.
  stagePlot(state, 3, 1, 'moonberry', 0, true);
  stagePlot(state, 4, 1, 'moonberry', 1, false);
  stagePlot(state, 5, 1, 'moonberry', 3, true);
  // More radish and wheat across the lower rows.
  stagePlot(state, 6, 0, 'radish', 2, false);
  stagePlot(state, 7, 0, 'wheat', 3, false);
  stagePlot(state, 6, 1, 'pumpkin', 4, false);
  stagePlot(state, 7, 1, 'moonberry', 5, false);
  stagePlot(state, 0, 2, 'wheat', 1, true);
  stagePlot(state, 1, 2, 'radish', 0, true);
  stagePlot(state, 2, 2, 'pumpkin', 2, true);
  stagePlot(state, 3, 2, 'moonberry', 2, false);
  stagePlot(state, 4, 2, 'radish', 2, false);
  stagePlot(state, 5, 2, 'wheat', 2, true);
  // A few freshly tilled empty plots.
  stageTilled(state, 6, 2);
  stageTilled(state, 7, 2);
  stageTilled(state, 0, 3);
  stageTilled(state, 1, 3);
}

// Read ?shot=N and stage the scene. Runs once at boot, before first paint.
function applyShotScene(state) {
  const params = new URLSearchParams(window.location.search);
  const shot = parseInt(params.get('shot') || '0', 10);
  if (!shot) return;
  // Screenshots skip the title screen.
  state.started = true;
  const title = document.getElementById('title-screen');
  if (title) title.style.display = 'none';

  if (shot === 1) {
    // Cover: busy mid-day farm, crops at all stages, hoe mid-swing.
    state.day = 12;
    state.weather = 'sunny';
    state.inv.coins = 342;
    state.inv.seeds = { radish: 5, wheat: 3, pumpkin: 2, moonberry: 1 };
    state.inv.harvest = { radish: 6, wheat: 4, pumpkin: 1, moonberry: 0 };
    state.inv.eggs = 4;
    state.inv.uncollectedEggs = 2;
    stageMixedField(state);
    selectTool('hoe');
    state.player.x = 910;
    state.player.y = 600;
    state.swingT = TUNING.SWING_MS / 1000 / 2;
    state.swingHold = true;
    state.swingPlot = state.plots[1 * TUNING.FIELD_COLS + 2];
  } else if (shot === 2) {
    // Planting: farmer watering a fresh row, seed toolbar visible.
    state.day = 3;
    state.weather = 'sunny';
    state.inv.coins = 86;
    state.inv.seeds = { radish: 6, wheat: 4, pumpkin: 1, moonberry: 0 };
    state.inv.harvest = { radish: 0, wheat: 0, pumpkin: 0, moonberry: 0 };
    stagePlot(state, 0, 0, 'radish', 1, true);
    stagePlot(state, 1, 0, 'radish', 1, true);
    stagePlot(state, 2, 0, 'radish', 0, true);
    stagePlot(state, 3, 0, 'wheat', 0, false);
    stageTilled(state, 4, 0);
    stageTilled(state, 5, 0);
    stageTilled(state, 6, 0);
    stageTilled(state, 7, 0);
    stageTilled(state, 0, 1);
    stageTilled(state, 1, 1);
    selectedSeed = 'radish';
    selectTool('water');
    state.player.x = 470;
    state.player.y = 300;
    state.swingT = TUNING.SWING_MS / 1000 / 2;
    state.swingHold = true;
    state.swingPlot = state.plots[0 * TUNING.FIELD_COLS + 2];
    spawnParticles(state.plots[2], '#7fb2e0', 10);
  } else if (shot === 3) {
    // Harvest: mature pumpkins and moonberries, full egg basket.
    state.day = 19;
    state.weather = 'sunny';
    state.inv.coins = 268;
    state.inv.seeds = { radish: 2, wheat: 2, pumpkin: 3, moonberry: 2 };
    state.inv.harvest = { radish: 8, wheat: 5, pumpkin: 3, moonberry: 1 };
    state.inv.eggs = 9;
    state.inv.uncollectedEggs = 3;
    for (let col = 0; col < 4; col++) {
      stagePlot(state, col, 0, 'pumpkin', 4, false);
      stagePlot(state, col, 1, 'moonberry', 5, false);
    }
    stagePlot(state, 4, 0, 'pumpkin', 4, false);
    stagePlot(state, 5, 0, 'moonberry', 5, false);
    stagePlot(state, 6, 0, 'radish', 2, false);
    stagePlot(state, 7, 0, 'wheat', 3, false);
    stagePlot(state, 0, 2, 'pumpkin', 3, true);
    stagePlot(state, 1, 2, 'moonberry', 3, true);
    selectTool('basket');
    state.player.x = 560;
    state.player.y = 330;
    state.swingT = TUNING.SWING_MS / 1000 / 2;
    state.swingHold = true;
    state.swingPlot = state.plots[0];
    spawnParticles(state.plots[0], '#f2c14e', 12);
  } else if (shot === 4) {
    // Autumn: expanded North Field, copper can, sunset sky.
    state.day = 25;
    state.weather = 'sunny';
    state.sunset = true;
    state.inv.coins = 480;
    state.inv.seeds = { radish: 3, wheat: 5, pumpkin: 4, moonberry: 2 };
    state.inv.harvest = { radish: 4, wheat: 6, pumpkin: 5, moonberry: 2 };
    state.inv.eggs = 6;
    state.upgrades.northField = true;
    state.upgrades.copperCan = true;
    stageMixedField(state);
    for (let col = 0; col < 8; col++) {
      stagePlot(state, col, 6, 'pumpkin', col % 2 === 0 ? 4 : 2, false);
      stagePlot(state, col, 7, 'wheat', 3, true);
    }
    selectTool('water');
    state.player.x = 620;
    state.player.y = 620;
    state.swingT = TUNING.SWING_MS / 1000 / 2;
    state.swingHold = true;
    state.swingPlot = state.plots[7 * TUNING.FIELD_COLS + 4];
  }
  updateHUD();
  updateToolbar();
}
