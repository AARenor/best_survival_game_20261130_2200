// Gathering becomes an answer: oil holds the hounds, stakes block a charge, smoke fills hunger.

import { COSTS } from './config.js';
import { canPay, pay } from './inventory.js';
import { pushFloater, toast } from './world.js';

export function craftWickOil(state) {
  if (!pay(state.inv, COSTS.oil)) {
    toast(state, 'Wick-oil needs 2 kelp + 1 crystal');
    return false;
  }
  state.inv.oil += 1;
  pushFloater(state, state.player.x, state.player.y - 36, 'WICK-OIL', '#ffd27a');
  toast(state, 'Wick-oil pressed — feed the hearth to hold tide-hounds');
  return true;
}

export function craftStake(state) {
  if (!pay(state.inv, COSTS.stake)) {
    toast(state, 'A reed stake needs 3 reed');
    return false;
  }
  state.inv.stake += 1;
  pushFloater(state, state.player.x, state.player.y - 36, 'STAKE', '#d7e7a8');
  toast(state, 'Stake cut — B places a palisade that blocks a charge');
  return true;
}

export function craftSmokedEel(state) {
  if (!pay(state.inv, COSTS.fish)) {
    toast(state, 'Smoked eel needs 1 eel + 1 peat');
    return false;
  }
  state.inv.fish += 1;
  pushFloater(state, state.player.x, state.player.y - 36, 'SMOKED EEL', '#ffc48a');
  toast(state, 'Smoked eel — a bigger meal than berries, peat spent');
  return true;
}

export function eatBerry(state) {
  if ((state.inv.berry || 0) < 1) {
    toast(state, 'No salt-berries gathered');
    return false;
  }
  state.inv.berry -= 1;
  state.player.hunger = Math.min(100, state.player.hunger + 24);
  pushFloater(state, state.player.x, state.player.y - 32, '+HUNGER', '#e0a122');
  return true;
}

export function eatKelp(state) {
  if ((state.inv.kelp || 0) < 1) {
    toast(state, 'No kelp — it is food, or half an oil');
    return false;
  }
  state.inv.kelp -= 1;
  state.player.hunger = Math.min(100, state.player.hunger + 14);
  pushFloater(state, state.player.x, state.player.y - 32, 'ATE KELP', '#9dcec0');
  toast(state, 'Ate kelp — hunger eased, that kelp will not become oil');
  return true;
}

export function eatSmokedEel(state) {
  if ((state.inv.fish || 0) < 1) {
    toast(state, 'No smoked eel');
    return false;
  }
  state.inv.fish -= 1;
  state.player.hunger = Math.min(100, state.player.hunger + 42);
  state.player.health = Math.min(100, state.player.health + 8);
  pushFloater(state, state.player.x, state.player.y - 32, '+HUNGER +HEALTH', '#ffc48a');
  return true;
}

export function tryCraft(state, action) {
  if (action === 'oil') return craftWickOil(state);
  if (action === 'cut') return craftStake(state);
  if (action === 'fish') return craftSmokedEel(state);
  if (action === 'berry') return eatBerry(state);
  if (action === 'kelp') return eatKelp(state);
  if (action === 'eatfish') return eatSmokedEel(state);
  return false;
}

export function recipeReady(state, id) {
  if (id === 'oil') return canPay(state.inv, COSTS.oil);
  if (id === 'cut') return canPay(state.inv, COSTS.stake);
  if (id === 'fish') return canPay(state.inv, COSTS.fish);
  if (id === 'berry') return (state.inv.berry || 0) > 0;
  if (id === 'kelp') return (state.inv.kelp || 0) > 0;
  if (id === 'eatfish') return (state.inv.fish || 0) > 0;
  if (id === 'hearth') return !state.built.hearth && canPay(state.inv, COSTS.hearth);
  if (id === 'cairn') return !state.built.cairn && canPay(state.inv, COSTS.cairn);
  if (id === 'feed') return !!state.built.hearth && canPay(state.inv, COSTS.feed);
  if (id === 'place') return (state.inv.stake || 0) > 0;
  return false;
}
