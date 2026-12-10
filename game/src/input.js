// Amberfield Farm — input.js
// Keyboard and mouse: WASD/arrows to walk, 1-4 to pick a tool, Q to cycle
// the seed, B for the shop, M to mute, P to pause, Enter to end the day.
// Clicking a plot acts with the selected tool; clicking the stall opens
// the shop; clicking a chicken or the egg basket collects eggs.

'use strict';

// Keys currently held down, by KeyboardEvent.code.
const keysHeld = {};

// Which tool is selected right now.
let selectedTool = 'hoe';
// Which seed the Seeds tool plants.
let selectedSeed = 'radish';

// Install the keyboard listeners. Callbacks are supplied by main.js.
function installKeyboard(onEndDay, onToggleShop, onToggleMute, onTogglePause, onCycleSeed) {
  window.addEventListener('keydown', function (e) {
    if (e.repeat) {
      keysHeld[e.code] = true;
      return;
    }
    keysHeld[e.code] = true;
    if (e.code === 'Enter') {
      onEndDay();
    } else if (e.code === 'KeyB') {
      onToggleShop();
    } else if (e.code === 'KeyM') {
      onToggleMute();
    } else if (e.code === 'KeyP') {
      onTogglePause();
    } else if (e.code === 'KeyQ') {
      onCycleSeed();
    } else if (TOOL_KEYS[e.key]) {
      selectTool(TOOL_KEYS[e.key]);
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) >= 0) {
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', function (e) {
    keysHeld[e.code] = false;
  });
  window.addEventListener('blur', function () {
    for (const code in keysHeld) keysHeld[code] = false;
  });
}

// Movement vector from the keys held, normalised to length 1.
function moveVector() {
  let x = 0;
  let y = 0;
  if (keysHeld['KeyA'] || keysHeld['ArrowLeft']) x -= 1;
  if (keysHeld['KeyD'] || keysHeld['ArrowRight']) x += 1;
  if (keysHeld['KeyW'] || keysHeld['ArrowUp']) y -= 1;
  if (keysHeld['KeyS'] || keysHeld['ArrowDown']) y += 1;
  if (x !== 0 && y !== 0) {
    const len = Math.sqrt(2);
    x /= len;
    y /= len;
  }
  return { x: x, y: y };
}

// Select a tool; updates the toolbar highlight too.
function selectTool(tool) {
  if (TOOLS.indexOf(tool) < 0) return;
  selectedTool = tool;
  updateToolbar();
}

// Cycle the selected seed to the next crop.
function cycleSeed() {
  const i = CROP_ORDER.indexOf(selectedSeed);
  selectedSeed = CROP_ORDER[(i + 1) % CROP_ORDER.length];
  updateToolbar();
}

// Translate a mouse event into canvas coordinates (the canvas is 1280x800
// and is scaled by CSS to fit the window, so scale the click back).
function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = TUNING.CANVAS_W / rect.width;
  const scaleY = TUNING.CANVAS_H / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

// Is canvas point (x, y) inside the Market stall?
function stallAt(x, y) {
  const s = TUNING.STALL;
  return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
}

// Is canvas point (x, y) inside the farmhouse door area?
function houseAt(x, y) {
  const h = TUNING.HOUSE;
  return x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h;
}

// The walkable rectangle of the scene (canvas pixels, with a margin).
const WALK_BOUNDS = { minX: 24, maxX: TUNING.CANVAS_W - 24, minY: 96, maxY: 724 };

// Keep the player inside the walkable scene (not inside buildings).
function clampPlayer(px, py) {
  let x = Math.max(WALK_BOUNDS.minX, Math.min(WALK_BOUNDS.maxX, px));
  let y = Math.max(WALK_BOUNDS.minY, Math.min(WALK_BOUNDS.maxY, py));
  // Farmhouse block.
  const h = TUNING.HOUSE;
  if (x > h.x - 14 && x < h.x + h.w + 14 && y > h.y - 14 && y < h.y + h.h + 14) {
    if (y < h.y + h.h / 2) y = h.y - 14;
    else y = h.y + h.h + 14;
  }
  // Market stall block.
  const s = TUNING.STALL;
  if (x > s.x - 12 && x < s.x + s.w + 12 && y > s.y - 12 && y < s.y + s.h + 12) {
    if (y < s.y + s.h / 2) y = s.y - 12;
    else y = s.y + s.h + 12;
  }
  return { x: x, y: y };
}
