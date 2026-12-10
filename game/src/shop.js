// Amberfield Farm — shop.js
// Money, seeds, harvest and eggs: the player's inventory. The Market stall
// sells seeds, buys the harvest and eggs, and sells the three upgrades.

'use strict';

// The upgrade ids, in the order the shop lists them.
const UPGRADE_IDS = ['northField', 'copperCan', 'boots'];

// A fresh inventory: starting coins, starting seeds, empty harvest.
function buildInventory() {
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = TUNING.START_SEEDS[id] || 0;
    harvest[id] = 0;
  }
  return {
    coins: TUNING.START_COINS,
    seeds: seeds,
    harvest: harvest,
    eggs: 0,
    uncollectedEggs: 0,
  };
}

// Buy one seed of a crop. Returns true on success.
function buySeed(inv, cropId) {
  const crop = CROPS[cropId];
  if (inv.coins < crop.seedPrice) return false;
  inv.coins -= crop.seedPrice;
  inv.seeds[cropId]++;
  return true;
}

// Sell every harvested crop and every egg. Returns coins earned.
function sellAll(inv, day) {
  let earned = 0;
  for (const id of CROP_ORDER) {
    const count = inv.harvest[id];
    if (count > 0) {
      earned += count * sellPriceOf(id, day);
      inv.harvest[id] = 0;
    }
  }
  if (inv.eggs > 0) {
    earned += inv.eggs * TUNING.EGG_PRICE;
    inv.eggs = 0;
  }
  inv.coins += earned;
  return earned;
}

// Total value of everything currently held (for the goal display).
function inventoryValue(inv, day) {
  let value = inv.coins;
  for (const id of CROP_ORDER) {
    value += inv.harvest[id] * sellPriceOf(id, day);
  }
  value += inv.eggs * TUNING.EGG_PRICE;
  return value;
}

// Buy an upgrade. Returns true on success.
function buyUpgrade(inv, upgrades, upgradeId) {
  const up = UPGRADES[upgradeId];
  if (!up || upgrades[upgradeId]) return false;
  if (inv.coins < up.price) return false;
  inv.coins -= up.price;
  upgrades[upgradeId] = true;
  return true;
}

// Does the player own this upgrade?
function hasUpgrade(upgrades, upgradeId) {
  return !!upgrades[upgradeId];
}

// Collect the eggs waiting in the coop. Returns how many were collected.
function collectEggs(inv) {
  const count = inv.uncollectedEggs;
  inv.eggs += count;
  inv.uncollectedEggs = 0;
  return count;
}

// How many rows of field are open right now?
function openFieldRows(upgrades) {
  return TUNING.FIELD_ROWS + (hasUpgrade(upgrades, 'northField') ? TUNING.EXTRA_ROWS : 0);
}

// Walk speed right now (boots make Mara 35% faster).
function walkSpeed(upgrades) {
  return TUNING.WALK_SPEED * (hasUpgrade(upgrades, 'boots') ? TUNING.BOOTS_MULTIPLIER : 1);
}
