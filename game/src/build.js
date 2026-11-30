// What the keeper raises on the fen: a hearth that answers the night, stakes, and the cairn.

import { COSTS } from './config.js';
import { pay } from './inventory.js';
import { pushFloater, toast } from './world.js';

export function placeHearth(state) {
  if (state.built.hearth) {
    toast(state, 'The wick-hearth already stands');
    return false;
  }
  if (!pay(state.inv, COSTS.hearth)) {
    toast(state, 'Hearth needs 3 peat + 2 reed');
    return false;
  }
  const facing = state.player.facing;
  state.built.hearth = {
    x: state.player.x + Math.cos(facing) * 36,
    y: state.player.y + Math.sin(facing) * 36,
    fuel: 8,
    lit: true,
  };
  pushFloater(state, state.built.hearth.x, state.built.hearth.y - 28, 'HEARTH BUILT', '#ffd27a');
  toast(state, 'Wick-hearth built — feed it oil before the hounds come');
  return true;
}

export function placeCairn(state) {
  if (state.built.cairn) {
    toast(state, 'The brine-cairn already stands');
    return false;
  }
  if (!pay(state.inv, COSTS.cairn)) {
    toast(state, 'Cairn needs 4 peat + 2 crystal');
    return false;
  }
  const facing = state.player.facing + Math.PI * 0.5;
  state.built.cairn = {
    x: state.player.x + Math.cos(facing) * 42,
    y: state.player.y + Math.sin(facing) * 42,
  };
  pushFloater(state, state.built.cairn.x, state.built.cairn.y - 36, 'CAIRN BUILT', '#d5f4ff');
  toast(state, 'Brine-cairn built — keep the hearth lit until dawn');
  return true;
}

export function placeStake(state) {
  if ((state.inv.stake || 0) < 1) {
    toast(state, 'Cut a stake from 3 reed first');
    return false;
  }
  state.inv.stake -= 1;
  const facing = state.player.facing;
  const stake = {
    x: state.player.x + Math.cos(facing) * 40,
    y: state.player.y + Math.sin(facing) * 40,
  };
  state.built.stakes.push(stake);
  pushFloater(state, stake.x, stake.y - 24, 'PALISADE', '#d7e7a8');
  return true;
}

export function feedHearth(state) {
  if (!state.built.hearth) {
    toast(state, 'Build the wick-hearth before you can feed it');
    return false;
  }
  if (!pay(state.inv, COSTS.feed)) {
    toast(state, 'Feeding spends 1 wick-oil — kelp you did not eat');
    return false;
  }
  state.built.hearth.fuel = Math.min(56, state.built.hearth.fuel + 36);
  state.built.hearth.lit = true;
  pushFloater(state, state.built.hearth.x, state.built.hearth.y - 30, 'HEARTH FED', '#ffd27a');
  toast(state, 'Oil spent — the light saves health, the kelp is gone');
  return true;
}

export function tickHearth(state, dt) {
  const hearth = state.built.hearth;
  if (!hearth) return;
  if (hearth.fuel > 0 && (state.phase === 'night' || state.phase === 'dusk')) {
    let burn = state.phase === 'night' ? dt : dt * 0.35;
    if (state.weather === 'rain') burn += dt * 0.2;
    hearth.fuel = Math.max(0, hearth.fuel - burn);
  }
  hearth.lit = hearth.fuel > 0;
}

export function hearthRadius(state) {
  const hearth = state.built.hearth;
  if (!hearth || hearth.fuel <= 0) return 0;
  let radius = 168 + Math.min(48, hearth.fuel);
  if (state.weather === 'rain') radius -= 36;
  const threats = state.threats;
  for (let i = 0; i < threats.length; i += 1) {
    const threat = threats[i];
    if (threat.alive && threat.kind === 'moth' && threat.stealing) radius -= 34;
  }
  return Math.max(78, radius);
}

export function playerInLight(state) {
  const hearth = state.built.hearth;
  if (!hearth || !hearth.lit) return false;
  return Math.hypot(state.player.x - hearth.x, state.player.y - hearth.y) < hearthRadius(state) - 6;
}
