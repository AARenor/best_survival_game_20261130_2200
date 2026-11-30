// Three beasts, three shapes. Eels own the water by day. Hounds own the unlit fen at night.

import { addItem } from './inventory.js';
import { hearthRadius } from './build.js';
import { hurtPlayer, pushFloater } from './world.js';

export function spawnTideHound(state, x, y) {
  state.threats.push({
    id: state.nextId,
    kind: 'hound',
    name: 'TIDE-HOUND',
    x,
    y,
    hp: 3,
    alive: true,
    mode: 'prowl',
    telegraph: 0,
    charge: 0,
    cool: 0.4,
    facing: 0,
    stealing: false,
    wing: 0,
  });
  state.nextId += 1;
}

export function spawnWickMoth(state) {
  const alive = state.threats.some((threat) => threat.alive && threat.kind === 'moth');
  if (alive) return;
  state.threats.push({
    id: state.nextId,
    kind: 'moth',
    name: 'WICK-MOTH',
    x: state.player.x + 200,
    y: state.player.y - 170,
    hp: 1,
    alive: true,
    mode: 'dive',
    telegraph: 0,
    charge: 0,
    cool: 0,
    facing: 0,
    stealing: false,
    wing: 0,
  });
  state.nextId += 1;
}

export function spawnNightHounds(state) {
  let alive = 0;
  for (let i = 0; i < state.threats.length; i += 1) {
    if (state.threats[i].alive && state.threats[i].kind === 'hound') alive += 1;
  }
  if (alive >= 2) return;
  const px = state.player.x;
  const py = state.player.y;
  spawnTideHound(state, clamp(px + 360, 90, 1710), clamp(py - 40, 90, 1110));
  spawnTideHound(state, clamp(px - 280, 90, 1710), clamp(py + 200, 90, 1110));
}

export function createOpeningThreats() {
  return [{
    id: 1,
    kind: 'eel',
    name: 'MIRE-EEL',
    x: 1040,
    y: 450,
    hp: 2,
    alive: true,
    mode: 'coil',
    telegraph: 0,
    charge: 0,
    cool: 0,
    facing: 0,
    stealing: false,
    wing: 1.2,
  }];
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function pushFromStakes(state, threat) {
  const stakes = state.built.stakes;
  for (let i = 0; i < stakes.length; i += 1) {
    const stake = stakes[i];
    const dist = Math.hypot(threat.x - stake.x, threat.y - stake.y);
    if (dist < 32 && dist > 0.01) {
      threat.x += ((threat.x - stake.x) / dist) * (32 - dist);
      threat.y += ((threat.y - stake.y) / dist) * (32 - dist);
    }
  }
}

function tickHound(state, threat, dt) {
  const dx = state.player.x - threat.x;
  const dy = state.player.y - threat.y;
  const dist = Math.hypot(dx, dy) || 1;
  threat.facing = Math.atan2(dy, dx);
  threat.cool = Math.max(0, threat.cool - dt);
  const hearth = state.built.hearth;
  const radius = hearthRadius(state);
  const lit = radius > 0;
  const playerSafe = lit && Math.hypot(state.player.x - hearth.x, state.player.y - hearth.y) < radius - 8;
  if (threat.mode === 'telegraph') {
    threat.telegraph -= dt;
    if (threat.telegraph <= 0) {
      threat.mode = 'charge';
      threat.charge = 0.62;
    }
    return;
  }
  if (threat.mode === 'charge') {
    threat.charge -= dt;
    threat.x += Math.cos(threat.facing) * 240 * dt;
    threat.y += Math.sin(threat.facing) * 240 * dt;
    pushFromStakes(state, threat);
    if (threat.charge <= 0) threat.mode = 'prowl';
  } else if (playerSafe && state.phase === 'night') {
    threat.mode = 'held';
    const ang = Math.atan2(threat.y - hearth.y, threat.x - hearth.x);
    const tx = hearth.x + Math.cos(ang) * (radius + 22);
    const ty = hearth.y + Math.sin(ang) * (radius + 22);
    const td = Math.hypot(tx - threat.x, ty - threat.y) || 1;
    threat.x += ((tx - threat.x) / td) * 80 * dt;
    threat.y += ((ty - threat.y) / td) * 80 * dt;
    pushFromStakes(state, threat);
  } else {
    threat.mode = 'prowl';
    if (state.phase === 'night' && dist < 320 && threat.cool <= 0) {
      threat.mode = 'telegraph';
      threat.telegraph = 0.58;
      return;
    }
    const speed = state.phase === 'night' ? 62 : 28;
    threat.x += (dx / dist) * speed * dt;
    threat.y += (dy / dist) * speed * dt;
    pushFromStakes(state, threat);
  }
  const touch = Math.hypot(state.player.x - threat.x, state.player.y - threat.y);
  if (touch < 36 && threat.cool <= 0 && threat.mode !== 'held') {
    threat.cool = 0.9;
    hurtPlayer(state, threat.mode === 'charge' ? 16 : 9, 'TIDE-HOUND');
  }
}

function tickEel(state, threat, dt) {
  threat.wing += dt;
  const pondX = 1060;
  const pondY = 440;
  threat.x = pondX + Math.cos(threat.wing * 0.7) * 48;
  threat.y = pondY + Math.sin(threat.wing * 1.05) * 34;
  threat.cool = Math.max(0, threat.cool - dt);
  const inWater = Math.hypot(state.player.x - pondX, state.player.y - pondY);
  const near = Math.hypot(state.player.x - threat.x, state.player.y - threat.y);
  threat.mode = near < 90 ? 'lunge' : 'coil';
  if (inWater < 150 && near < 72 && threat.cool <= 0) {
    threat.cool = 1.1;
    hurtPlayer(state, 10, 'MIRE-EEL');
  }
}

function tickMoth(state, threat, dt) {
  threat.wing += dt * 7;
  const hearth = state.built.hearth;
  const tx = hearth ? hearth.x : state.player.x;
  const ty = hearth ? hearth.y - 20 : state.player.y - 40;
  const dx = tx - threat.x;
  const dy = ty - threat.y;
  const dist = Math.hypot(dx, dy) || 1;
  threat.facing = Math.atan2(dy, dx);
  threat.x += (dx / dist) * 70 * dt;
  threat.y += (dy / dist) * 70 * dt;
  threat.stealing = !!(hearth && hearth.lit && dist < 46);
  if (threat.stealing) {
    hearth.fuel = Math.max(0, hearth.fuel - 0.55 * dt);
    threat.mode = 'drinking';
  } else {
    threat.mode = 'dive';
  }
}

function killThreat(state, threat) {
  threat.alive = false;
  if (threat.kind === 'eel') {
    addItem(state.inv, 'eel', 1);
    pushFloater(state, threat.x, threat.y - 28, '+EEL', '#d7fff4');
  } else {
    pushFloater(state, threat.x, threat.y - 28, threat.name + ' DOWN', '#fff6df');
  }
}

export function tickThreats(state, dt) {
  const threats = state.threats;
  for (let i = 0; i < threats.length; i += 1) {
    const threat = threats[i];
    if (!threat.alive) continue;
    if (threat.kind === 'hound') tickHound(state, threat, dt);
    else if (threat.kind === 'eel') tickEel(state, threat, dt);
    else tickMoth(state, threat, dt);
  }
}

export function swingHits(state) {
  const player = state.player;
  const reach = 54;
  const threats = state.threats;
  for (let i = 0; i < threats.length; i += 1) {
    const threat = threats[i];
    if (!threat.alive) continue;
    const dist = Math.hypot(threat.x - player.x, threat.y - player.y);
    if (dist > reach) continue;
    const ang = Math.atan2(threat.y - player.y, threat.x - player.x);
    let delta = Math.atan2(Math.sin(ang - player.facing), Math.cos(ang - player.facing));
    if (Math.abs(delta) > 1.15 && dist > 28) continue;
    threat.hp -= 1;
    pushFloater(state, threat.x, threat.y - 22, 'HIT', '#ffe0b0');
    threat.x += Math.cos(player.facing) * 14;
    threat.y += Math.sin(player.facing) * 14;
    if (threat.hp <= 0) killThreat(state, threat);
  }
}
