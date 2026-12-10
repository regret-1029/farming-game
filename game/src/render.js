// Amberfield Farm — render.js
// All canvas drawing: sky, grass, farmhouse, coop, market stall, the field
// with its crops at every stage, Mara the farmer with her tool, chickens,
// particles, rain and the day-summary overlay. The HUD itself is DOM.

'use strict';

// Warm sky gradient; rainy days go grey, autumn evenings go sunset orange.
function skyColors(state) {
  if (state.sunset) {
    return { top: '#f7a35c', mid: '#f9c489', low: '#ffe3b3', sun: '#ff7a3c' };
  }
  if (state.weather === 'rainy') {
    return { top: '#8fa3b8', mid: '#aebdc9', low: '#d7dee3', sun: '#e8eef2' };
  }
  const season = seasonForDay(state.day);
  if (season === 'Autumn') {
    return { top: '#7fb2e0', mid: '#a8cbe8', low: '#fde9c0', sun: '#ffd76a' };
  }
  return { top: '#6fb3e8', mid: '#a5d3f2', low: '#fdf3d0', sun: '#ffd76a' };
}

// Draw the sky, sun and drifting clouds.
function drawSky(ctx, state, t) {
  const c = skyColors(state);
  const grad = ctx.createLinearGradient(0, 0, 0, 420);
  grad.addColorStop(0, c.top);
  grad.addColorStop(0.6, c.mid);
  grad.addColorStop(1, c.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TUNING.CANVAS_W, 420);
  // Sun.
  ctx.fillStyle = c.sun;
  ctx.beginPath();
  ctx.arc(1120, 84, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 225, 140, 0.35)';
  ctx.beginPath();
  ctx.arc(1120, 84, 52, 0, Math.PI * 2);
  ctx.fill();
  // Clouds drift slowly across the sky.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (const cloud of state.clouds) {
    const cx = ((cloud.x + t * cloud.speed) % 1400) - 60;
    ctx.beginPath();
    ctx.ellipse(cx, cloud.y, 46, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cloud.y + 6, 34, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 32, cloud.y + 7, 30, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Distant hills.
  ctx.fillStyle = '#8fbf6a';
  ctx.beginPath();
  ctx.moveTo(0, 330);
  ctx.quadraticCurveTo(220, 250, 460, 330);
  ctx.quadraticCurveTo(700, 260, 940, 330);
  ctx.quadraticCurveTo(1140, 270, 1280, 330);
  ctx.lineTo(1280, 420);
  ctx.lineTo(0, 420);
  ctx.closePath();
  ctx.fill();
}

// Draw the grass ground with a dirt path from the house to the field.
function drawGround(ctx) {
  ctx.fillStyle = '#7fae4e';
  ctx.fillRect(0, 320, TUNING.CANVAS_W, TUNING.CANVAS_H - 320);
  // Grass tufts, placed by the seeded RNG so they never move.
  ctx.fillStyle = '#6f9e42';
  for (const tuft of GRASS_TUFTS) {
    ctx.fillRect(tuft.x, tuft.y, 3, 8);
    ctx.fillRect(tuft.x + 5, tuft.y - 2, 3, 10);
    ctx.fillRect(tuft.x + 10, tuft.y, 3, 8);
  }
  // Dirt path: stepping stones from the house door down to the field edge,
  // then a strip along the field to the Market stall.
  ctx.fillStyle = '#c9a06b';
  const stones = [[1088, 330], [1072, 378], [1044, 426], [1006, 468], [962, 502]];
  for (const s of stones) {
    ctx.beginPath();
    ctx.ellipse(s[0], s[1], 17, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillRect(862, 500, 106, 36);
}

// The farmhouse: cream walls, red roof, door, windows, chimney.
function drawFarmhouse(ctx) {
  const h = TUNING.HOUSE;
  // Walls.
  ctx.fillStyle = '#f3e3c2';
  ctx.fillRect(h.x, h.y + 70, h.w, h.h - 70);
  // Roof.
  ctx.fillStyle = '#c65b3f';
  ctx.beginPath();
  ctx.moveTo(h.x - 14, h.y + 78);
  ctx.lineTo(h.x + h.w / 2, h.y);
  ctx.lineTo(h.x + h.w + 14, h.y + 78);
  ctx.closePath();
  ctx.fill();
  // Chimney.
  ctx.fillStyle = '#a89a8a';
  ctx.fillRect(h.x + h.w - 52, h.y + 6, 26, 52);
  // Door.
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(h.x + h.w / 2 - 20, h.y + 116, 40, 84);
  ctx.fillStyle = '#ffd76a';
  ctx.fillRect(h.x + h.w / 2 + 8, h.y + 156, 6, 6);
  // Windows with warm light.
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(h.x + 22, h.y + 104, 44, 40);
  ctx.fillRect(h.x + h.w - 66, h.y + 104, 44, 40);
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 3;
  ctx.strokeRect(h.x + 22, h.y + 104, 44, 40);
  ctx.strokeRect(h.x + h.w - 66, h.y + 104, 44, 40);
  // Sign.
  ctx.fillStyle = '#6b4423';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AMBERFIELD', h.x + h.w / 2, h.y + 92);
}

// The chicken coop: fence, little coop hut, egg basket.
function drawCoop(ctx, state) {
  const yard = TUNING.COOP;
  // Yard dirt.
  ctx.fillStyle = '#cbb07e';
  ctx.fillRect(yard.x, yard.y, yard.w, yard.h);
  // Fence.
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 4;
  ctx.strokeRect(yard.x, yard.y, yard.w, yard.h);
  ctx.fillStyle = '#a8763e';
  for (let x = yard.x; x <= yard.x + yard.w; x += 28) {
    ctx.fillRect(x - 2, yard.y - 10, 5, 16);
    ctx.fillRect(x - 2, yard.y + yard.h - 6, 5, 16);
  }
  // Coop hut.
  ctx.fillStyle = '#b5773a';
  ctx.fillRect(yard.x + 8, yard.y + 8, 84, 56);
  ctx.fillStyle = '#8a4a22';
  ctx.beginPath();
  ctx.moveTo(yard.x + 2, yard.y + 12);
  ctx.lineTo(yard.x + 50, yard.y - 14);
  ctx.lineTo(yard.x + 98, yard.y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(yard.x + 36, yard.y + 34, 26, 30);
  // Egg basket with the waiting eggs.
  const basket = eggBasketPos();
  ctx.fillStyle = '#a8763e';
  ctx.beginPath();
  ctx.ellipse(basket.x, basket.y, 20, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7ead0';
  for (let i = 0; i < state.inv.uncollectedEggs; i++) {
    ctx.beginPath();
    ctx.ellipse(basket.x - 10 + i * 10, basket.y - 8, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#6b4423';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('COOP — Pip, Saffron, Mochi', yard.x + 4, yard.y + yard.h + 18);
}

// The Market stall: striped awning, crates, sign.
function drawStall(ctx) {
  const s = TUNING.STALL;
  // Counter.
  ctx.fillStyle = '#a8763e';
  ctx.fillRect(s.x, s.y + 70, s.w, 80);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(s.x, s.y + 70, s.w, 10);
  // Striped awning.
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e2543e' : '#fdf3d0';
    ctx.fillRect(s.x + i * 40, s.y, 40, 34);
  }
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(s.x, s.y + 34, s.w, 6);
  // Crates of produce.
  ctx.fillStyle = '#c98f4e';
  ctx.fillRect(s.x + 16, s.y + 34, 44, 36);
  ctx.fillRect(s.x + 180, s.y + 34, 44, 36);
  ctx.fillStyle = '#e2543e';
  ctx.beginPath();
  ctx.arc(s.x + 38, s.y + 30, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.arc(s.x + 202, s.y + 30, 10, 0, Math.PI * 2);
  ctx.fill();
  // Sign.
  ctx.fillStyle = '#6b4423';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARKET — click to open (B)', s.x + s.w / 2, s.y + s.h + 20);
}

// Grass tufts scattered over the ground, placed once from the seeded RNG.
const GRASS_TUFTS = (function () {
  const tufts = [];
  const tuftRng = mulberry32(TUNING.RNG_SEED + 7);
  for (let i = 0; i < 90; i++) {
    tufts.push({
      x: 20 + tuftRng() * 1240,
      y: 340 + tuftRng() * 380,
    });
  }
  return tufts;
})();

// Draw the field: soil plots, locked North Field rows, and every crop.
function drawField(ctx, state) {
  const openRows = openFieldRows(state.upgrades);
  for (const plot of state.plots) {
    const r = plotRect(plot);
    const locked = isLockedRow(plot.row) && plot.row >= openRows;
    if (locked) {
      // Locked land: wild grass with a rope fence.
      ctx.fillStyle = '#6f9e42';
      ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
      ctx.strokeStyle = '#d8c9a0';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
      ctx.setLineDash([]);
      continue;
    }
    // Soil colour: tilled amber, watered darker, untilled grass.
    if (plot.tilled) {
      ctx.fillStyle = plot.watered ? '#7d4a24' : '#b5773a';
    } else {
      ctx.fillStyle = '#7fae4e';
    }
    ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
    ctx.strokeStyle = plot.tilled ? '#8a5a2e' : '#6f9e42';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
    if (plot.tilled) {
      // Furrow lines.
      ctx.strokeStyle = 'rgba(90, 58, 26, 0.5)';
      ctx.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(r.x + 4, r.y + i * 16);
        ctx.lineTo(r.x + r.w - 4, r.y + i * 16);
        ctx.stroke();
      }
    }
    if (plot.cropId) drawCrop(ctx, plot, r);
    // Watered shimmer.
    if (plot.watered && plot.cropId) {
      ctx.fillStyle = 'rgba(90, 140, 200, 0.25)';
      ctx.fillRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
    }
  }
  // The North Field label, drawn after the loop so later plots cannot
  // paint over it. It only shows while the extra rows are still locked.
  if (!hasUpgrade(state.upgrades, 'northField')) {
    ctx.fillStyle = '#6b4423';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      'NORTH FIELD — 120 coins',
      TUNING.FIELD_X + (TUNING.FIELD_COLS * TUNING.PLOT) / 2,
      TUNING.FIELD_Y + TUNING.FIELD_ROWS * TUNING.PLOT + TUNING.PLOT / 2 + 5
    );
  }
  // Hover highlight on the plot under the mouse.
  if (state.hoverPlot) {
    const r = plotRect(state.hoverPlot);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
  }
  // Field label.
  ctx.fillStyle = '#6b4423';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FIELD — hoe, plant, water, harvest', TUNING.FIELD_X, TUNING.FIELD_Y - 12);
}

// Draw one crop at its growth stage, centred in its plot.
function drawCrop(ctx, plot, r) {
  const crop = CROPS[plot.cropId];
  const stage = cropStage(plot);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 8;
  if (stage === 0) {
    // Seed: two tiny leaves poking out of the soil.
    ctx.fillStyle = crop.sprout;
    ctx.beginPath();
    ctx.ellipse(cx - 6, cy - 4, 6, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 6, cy - 4, 6, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (stage === 1) {
    // Sprout: three small leaves.
    ctx.fillStyle = crop.sprout;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(cx + i * 9, cy - 8 - Math.abs(i) * -2, 7, 10, i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 2) {
    // Growing: a bushy plant, crop-coloured.
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 16, 0, Math.PI * 2);
    ctx.arc(cx - 13, cy - 2, 11, 0, Math.PI * 2);
    ctx.arc(cx + 13, cy - 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Mature: the full crop, drawn differently per kind.
  if (plot.cropId === 'radish') {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 8, cy - 22, 7, 14, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 8, cy - 22, 7, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2a594';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 6, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (plot.cropId === 'wheat') {
    ctx.strokeStyle = crop.fruit;
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      const x = cx + i * 9;
      ctx.beginPath();
      ctx.moveTo(x, cy + 6);
      ctx.quadraticCurveTo(x + 3, cy - 16, x + 6, cy - 30);
      ctx.stroke();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(x + 6, cy - 32, 4, 9, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (plot.cropId === 'pumpkin') {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 14, cy - 14, 10, 6, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 14, cy - 14, 10, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96a1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 12);
    ctx.quadraticCurveTo(cx - 8, cy + 2, cx - 8, cy + 14);
    ctx.moveTo(cx + 8, cy - 12);
    ctx.quadraticCurveTo(cx + 8, cy + 2, cx + 8, cy + 14);
    ctx.stroke();
  } else {
    // Moonberry: purple berries that glow at maturity.
    ctx.fillStyle = 'rgba(155, 109, 214, 0.25)';
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    for (const off of [[-8, -14], [6, -18], [0, -6], [10, -8]]) {
      ctx.beginPath();
      ctx.arc(cx + off[0], cy + off[1], 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 16, 2, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy - 20, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Draw the three chickens wandering the coop yard.
function drawChickens(ctx, state) {
  for (const c of state.chickens) {
    const bob = Math.sin(c.bobPhase) * 1.5;
    const peck = c.pecking ? 5 : 0;
    // Body.
    ctx.fillStyle = c.tint;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y + bob, 15, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // Head.
    ctx.beginPath();
    ctx.arc(c.x + c.facing * 12, c.y - 10 + bob + peck, 8, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#e8892a';
    ctx.beginPath();
    ctx.moveTo(c.x + c.facing * 19, c.y - 10 + bob + peck);
    ctx.lineTo(c.x + c.facing * 25, c.y - 7 + bob + peck);
    ctx.lineTo(c.x + c.facing * 19, c.y - 6 + bob + peck);
    ctx.closePath();
    ctx.fill();
    // Comb.
    ctx.fillStyle = '#e2543e';
    ctx.beginPath();
    ctx.arc(c.x + c.facing * 10, c.y - 18 + bob + peck, 4, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#222222';
    ctx.beginPath();
    ctx.arc(c.x + c.facing * 14, c.y - 12 + bob + peck, 2, 0, Math.PI * 2);
    ctx.fill();
    // Name tag.
    ctx.fillStyle = '#5a3a1a';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(c.name, c.x, c.y + 24);
  }
}

// Draw Mara the farmer, with the selected tool in hand and a swing animation.
function drawFarmer(ctx, state, t) {
  const p = state.player;
  const bob = p.moving ? Math.sin(t * 12) * 2 : Math.sin(t * 3) * 0.8;
  const swing = state.swingT > 0 ? 1 - state.swingT / (TUNING.SWING_MS / 1000) : 0;
  const swingAngle = swing > 0 ? -0.9 + swing * 1.8 : 0.35;
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 20, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs (blue overalls).
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(p.x - 9, p.y + 2 + bob, 7, 18);
  ctx.fillRect(p.x + 2, p.y + 2 - bob, 7, 18);
  // Body (red shirt).
  ctx.fillStyle = '#c65b3f';
  ctx.fillRect(p.x - 12, p.y - 14, 24, 18);
  // Arms.
  ctx.fillStyle = '#e8b48a';
  ctx.fillRect(p.x - 15, p.y - 12, 6, 14);
  // Tool in the right hand, rotating with the swing, drawn a little large
  // so it reads at a glance.
  ctx.save();
  ctx.translate(p.x + 12, p.y - 8);
  ctx.rotate(swingAngle);
  ctx.scale(1.35, 1.35);
  drawToolInHand(ctx, selectedTool);
  ctx.restore();
  // Head.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(p.x, p.y - 24, 11, 0, Math.PI * 2);
  ctx.fill();
  // Hair.
  ctx.fillStyle = '#6b4423';
  ctx.beginPath();
  ctx.arc(p.x - 3, p.y - 28, 9, Math.PI * 0.9, Math.PI * 2.1);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y - 30, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(p.x - 9, p.y - 40, 18, 10);
  ctx.fillStyle = '#c65b3f';
  ctx.fillRect(p.x - 9, p.y - 32, 18, 3);
}

// The tool Mara holds: hoe, seed pouch, watering can or basket.
function drawToolInHand(ctx, tool) {
  if (tool === 'hoe') {
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(20, -18);
    ctx.stroke();
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath();
    ctx.moveTo(20, -18);
    ctx.lineTo(32, -10);
    ctx.lineTo(26, -4);
    ctx.closePath();
    ctx.fill();
  } else if (tool === 'seeds') {
    ctx.fillStyle = '#b5773a';
    ctx.beginPath();
    ctx.arc(12, -6, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7cc46a';
    ctx.beginPath();
    ctx.arc(8, -10, 3, 0, Math.PI * 2);
    ctx.arc(16, -10, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (tool === 'water') {
    ctx.fillStyle = '#7fb2e0';
    ctx.fillRect(2, -14, 20, 14);
    ctx.strokeStyle = '#5a8ab0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(22, -10);
    ctx.lineTo(34, -16);
    ctx.stroke();
    ctx.fillStyle = '#7fb2e0';
    ctx.beginPath();
    ctx.arc(10, -14, 5, Math.PI, 0);
    ctx.fill();
  } else {
    // Basket.
    ctx.fillStyle = '#a8763e';
    ctx.beginPath();
    ctx.moveTo(2, -8);
    ctx.lineTo(24, -8);
    ctx.lineTo(20, 6);
    ctx.lineTo(6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, -8);
    ctx.quadraticCurveTo(13, -20, 22, -8);
    ctx.stroke();
  }
}

// Dust and splash particles from tool swings.
function drawParticles(ctx, state) {
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// Rain streaks on rainy days, with a grey wash over the scene.
function drawRain(ctx, state, t) {
  ctx.fillStyle = 'rgba(120, 140, 160, 0.18)';
  ctx.fillRect(0, 0, TUNING.CANVAS_W, TUNING.CANVAS_H);
  ctx.strokeStyle = 'rgba(200, 220, 240, 0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i++) {
    const x = (i * 97 + t * 320) % 1320 - 20;
    const y = (i * 173 + t * 520) % 840 - 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }
}

// Day-summary overlay: what grew, what the chickens laid, what was earned.
function drawDaySummary(ctx, state) {
  const s = state.summary;
  if (!s) return;
  ctx.fillStyle = 'rgba(40, 28, 12, 0.55)';
  ctx.fillRect(0, 0, TUNING.CANVAS_W, TUNING.CANVAS_H);
  const w = 460;
  const h = 300;
  const x = (TUNING.CANVAS_W - w) / 2;
  const y = 180;
  ctx.fillStyle = '#fdf3d0';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#8a5a2e';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#6b4423';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Day ' + s.day + ' — ' + s.season + ' done!', x + w / 2, y + 44);
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Crops watered and grown: ' + s.grown, x + 32, y + 96);
  ctx.fillText('Eggs laid by the chickens: ' + s.eggs, x + 32, y + 132);
  ctx.fillText('Tomorrow: ' + s.tomorrowWeather + ', ' + s.tomorrowSeason, x + 32, y + 168);
  ctx.fillText('Coins: ' + s.coins + '  (goal: ' + TUNING.GOAL_COINS + ')', x + 32, y + 204);
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press Enter or click to start Day ' + (s.day + 1), x + w / 2, y + 256);
}

// The full scene, in draw order.
function drawScene(ctx, state, t) {
  drawSky(ctx, state, t);
  drawGround(ctx);
  drawFarmhouse(ctx);
  drawCoop(ctx, state);
  drawStall(ctx);
  drawField(ctx, state);
  drawChickens(ctx, state);
  drawFarmer(ctx, state, t);
  drawParticles(ctx, state);
  if (state.weather === 'rainy') drawRain(ctx, state, t);
  if (state.summary) drawDaySummary(ctx, state);
}
