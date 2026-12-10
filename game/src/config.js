// Amberfield Farm — config.js
// Every tunable number and catalogue entry for the game lives here.
// Nothing in this file touches the DOM, the canvas, or the network.

'use strict';

// Four crops. growDays is how many watered days a crop needs to mature.
// stage colours are used by render.js to draw each growth stage.
const CROPS = {
  radish: {
    id: 'radish',
    name: 'Sunpetal Radish',
    growDays: 2,
    seedPrice: 6,
    sellPrice: 14,
    season: 'Spring',
    short: 'Radish',
    leaf: '#4f9e3a',
    fruit: '#e2543e',
    sprout: '#7cc46a',
  },
  wheat: {
    id: 'wheat',
    name: 'Golden Wheat',
    growDays: 3,
    seedPrice: 10,
    sellPrice: 26,
    season: 'Summer',
    short: 'Wheat',
    leaf: '#c9a227',
    fruit: '#f2c14e',
    sprout: '#a8c66c',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Amber Pumpkin',
    growDays: 4,
    seedPrice: 18,
    sellPrice: 48,
    season: 'Autumn',
    short: 'Pumpkin',
    leaf: '#3f7d33',
    fruit: '#e8892a',
    sprout: '#7cc46a',
  },
  moonberry: {
    id: 'moonberry',
    name: 'Moonberry',
    growDays: 5,
    seedPrice: 30,
    sellPrice: 85,
    season: 'Any',
    short: 'Moonberry',
    leaf: '#5b4a8a',
    fruit: '#9b6dd6',
    sprout: '#8a7cc0',
  },
};

// The order crops appear in the toolbar, the shop and the HUD.
const CROP_ORDER = ['radish', 'wheat', 'pumpkin', 'moonberry'];

// Shop upgrades. id is the key used in state.upgrades.
const UPGRADES = {
  northField: {
    id: 'northField',
    name: 'North Field',
    price: 120,
    blurb: 'Unlocks 2 extra rows of fenced land (16 more plots).',
  },
  copperCan: {
    id: 'copperCan',
    name: 'Copper Watering Can',
    price: 90,
    blurb: 'Waters the clicked plot and its 4 neighbours at once.',
  },
  boots: {
    id: 'boots',
    name: 'Sturdy Boots',
    price: 60,
    blurb: 'Walk 35% faster around the farm.',
  },
};

// The three seasons of a year, ten days each, then the year wraps.
const SEASONS = ['Spring', 'Summer', 'Autumn'];
const DAYS_PER_SEASON = 10;

// Weather odds, rolled once per day from the seeded RNG.
const WEATHER = {
  sunnyChance: 0.7,
  sunnyLabel: 'Sunny',
  rainyLabel: 'Rainy',
};

// All the tuning numbers the rest of the game reads.
const TUNING = {
  // One in-game day lasts this many real seconds (or ends early on End Day).
  DAY_SECONDS: 75,
  // The field grid. Extra rows arrive with the North Field upgrade.
  FIELD_COLS: 8,
  FIELD_ROWS: 6,
  EXTRA_ROWS: 2,
  PLOT: 64,
  FIELD_X: 350,
  FIELD_Y: 150,
  // Canvas size; the HUD is DOM laid over the same 1280x800 frame.
  CANVAS_W: 1280,
  CANVAS_H: 800,
  // Player movement, in pixels per second.
  WALK_SPEED: 230,
  BOOTS_MULTIPLIER: 1.35,
  // How long a tool swing lasts, in milliseconds.
  SWING_MS: 180,
  // Starting money and seeds.
  START_COINS: 40,
  START_SEEDS: { radish: 4, wheat: 2, pumpkin: 0, moonberry: 0 },
  // Soft goal shown on the title screen.
  GOAL_COINS: 500,
  GOAL_TEXT: 'Earn 500 coins before Autumn ends',
  // Eggs sell for this many coins each.
  EGG_PRICE: 8,
  // Seasonal bonus: the crop of the season sells for +50%.
  SEASON_BONUS: 0.5,
  // Fixed seed: weather and chicken wandering are deterministic.
  RNG_SEED: 20261210,
  // Chickens in the coop yard.
  CHICKEN_NAMES: ['Pip', 'Saffron', 'Mochi'],
  // Coop yard rectangle, in canvas pixels.
  COOP: { x: 48, y: 500, w: 252, h: 196 },
  // Market stall rectangle, in canvas pixels.
  STALL: { x: 968, y: 420, w: 240, h: 150 },
  // Farmhouse rectangle, in canvas pixels.
  HOUSE: { x: 968, y: 96, w: 240, h: 200 },
};

// Tool ids, in toolbar order.
const TOOLS = ['hoe', 'seeds', 'water', 'basket'];
const TOOL_LABELS = {
  hoe: 'Hoe',
  seeds: 'Seeds',
  water: 'Watering Can',
  basket: 'Basket',
};
const TOOL_KEYS = { 1: 'hoe', 2: 'seeds', 3: 'water', 4: 'basket' };
