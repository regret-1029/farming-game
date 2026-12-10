// Amberfield Farm — world.js
// The field, the calendar and the weather. A plot is one square of soil:
// untilled grass, tilled, or holding a crop that grows one stage per
// watered day. Seasons run Spring, Summer, Autumn, ten days each.

'use strict';

// One plot of the field.
function makePlot(col, row) {
  return {
    col: col,
    row: row,
    tilled: false,
    cropId: null,
    watered: false,
    progress: 0, // watered days banked toward maturity
  };
}

// Build the whole field grid: 8 columns, 6 rows, plus 2 locked rows
// that the North Field upgrade opens.
function buildField() {
  const plots = [];
  const rows = TUNING.FIELD_ROWS + TUNING.EXTRA_ROWS;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < TUNING.FIELD_COLS; col++) {
      plots.push(makePlot(col, row));
    }
  }
  return plots;
}

// Is this row part of the locked North Field (needs the upgrade)?
function isLockedRow(row) {
  return row >= TUNING.FIELD_ROWS;
}

// Pixel rectangle of one plot.
function plotRect(plot) {
  return {
    x: TUNING.FIELD_X + plot.col * TUNING.PLOT,
    y: TUNING.FIELD_Y + plot.row * TUNING.PLOT,
    w: TUNING.PLOT,
    h: TUNING.PLOT,
  };
}

// Which plot (if any) contains canvas point (x, y)?
function plotAt(plots, x, y) {
  const col = Math.floor((x - TUNING.FIELD_X) / TUNING.PLOT);
  const row = Math.floor((y - TUNING.FIELD_Y) / TUNING.PLOT);
  if (col < 0 || col >= TUNING.FIELD_COLS) return null;
  if (row < 0 || row >= TUNING.FIELD_ROWS + TUNING.EXTRA_ROWS) return null;
  return plots[row * TUNING.FIELD_COLS + col];
}

// The highest growth stage (mature). Stages run 0 seed, 1 sprout,
// 2 growing, 3 mature.
const MAX_STAGE = 3;

// Growth stage of a planted crop: 0 seed, 1 sprout, 2 growing, 3 mature.
function cropStage(plot) {
  if (!plot.cropId) return -1;
  const crop = CROPS[plot.cropId];
  if (plot.progress >= crop.growDays) return MAX_STAGE;
  return Math.min(MAX_STAGE - 1, Math.floor((plot.progress * 3) / crop.growDays));
}

// Is this plot's crop mature and ready to harvest?
function isMature(plot) {
  return plot.cropId !== null && cropStage(plot) === 3;
}

// The season name for a given day number (day 1 is Spring).
function seasonForDay(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  return SEASONS[index];
}

// The year number for a given day (year 1 is days 1-30).
function yearForDay(day) {
  return 1 + Math.floor((day - 1) / (DAYS_PER_SEASON * SEASONS.length));
}

// The crop whose harvest earns the +50% seasonal bonus right now.
function seasonCropId(day) {
  const season = seasonForDay(day);
  for (const id of CROP_ORDER) {
    if (CROPS[id].season === season) return id;
  }
  return null;
}

// Sell price of one unit of a crop today (season bonus included).
function sellPriceOf(cropId, day) {
  const crop = CROPS[cropId];
  if (seasonCropId(day) === cropId) {
    return Math.round(crop.sellPrice * (1 + TUNING.SEASON_BONUS));
  }
  return crop.sellPrice;
}

// Hoe: turn untilled grass into tilled soil. Returns true if it changed.
function tillPlot(plot) {
  if (plot.cropId || plot.tilled) return false;
  plot.tilled = true;
  return true;
}

// Plant the selected seed on a tilled empty plot. Returns true if planted.
function plantPlot(plot, cropId) {
  if (!plot.tilled || plot.cropId) return false;
  plot.cropId = cropId;
  plot.progress = 0;
  plot.watered = false;
  return true;
}

// Water a plot (and, with the Copper Watering Can, its neighbours).
// Returns how many plots were newly watered.
function waterPlot(plots, plot, copperCan) {
  let count = 0;
  const targets = [plot];
  if (copperCan) {
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const d of dirs) {
      const n = plots[(plot.row + d[1]) * TUNING.FIELD_COLS + (plot.col + d[0])];
      if (n) targets.push(n);
    }
  }
  for (const t of targets) {
    if (t.cropId && !t.watered) {
      t.watered = true;
      count++;
    }
  }
  return count;
}

// Harvest a mature crop. Returns the crop id, or null.
function harvestPlot(plot) {
  if (!isMature(plot)) return null;
  const cropId = plot.cropId;
  plot.cropId = null;
  plot.progress = 0;
  plot.watered = false;
  plot.tilled = true;
  return cropId;
}

// Rain waters every planted plot for free.
function rainWatersField(plots) {
  for (const plot of plots) {
    if (plot.cropId) plot.watered = true;
  }
}

// End of day: watered crops bank one day of growth; unwatered stall.
// Returns how many crops grew.
function advanceCrops(plots) {
  let grown = 0;
  for (const plot of plots) {
    if (plot.cropId && plot.watered) {
      plot.progress++;
      grown++;
    }
    plot.watered = false;
  }
  return grown;
}
