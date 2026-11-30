// One fen, one keeper. Hunger, the walk, the swing, and whether the second dawn holds.

import { CAMP, WORLD } from './config.js';
import { createCycle, advanceDayNight } from './daynight.js';
import { createInventory } from './inventory.js';
import { createNodes, tryGather, inPond } from './gather.js';
import { tryCraft } from './craft.js';
import { placeHearth, placeCairn, placeStake, feedHearth, tickHearth, playerInLight } from './build.js';
import { createOpeningThreats, tickThreats, swingHits } from './threats.js';

export function createWorld() {
  const cycle = createCycle();
  return {
    screen: 'title',
    time: 0,
    day: 1,
    nightsSurvived: 0,
    phase: cycle.phase,
    phaseLabel: cycle.phaseLabel,
    phaseTime: cycle.phaseTime,
    phaseIndex: cycle.phaseIndex,
    phaseEdge: false,
    weather: 'mist',
    weatherTime: 0,
    player: {
      x: CAMP.x,
      y: CAMP.y,
      facing: -0.4,
      health: 100,
      hunger: 74,
      swing: 0,
      swingHit: false,
      iFrames: 0,
      hurt: 0,
      moving: false,
      gatherFlash: 0,
    },
    inv: createInventory(),
    nodes: createNodes(),
    threats: createOpeningThreats(),
    nextId: 2,
    built: { hearth: null, stakes: [], cairn: null },
    floaters: [],
    banner: { text: 'Gather reed and peat. Build the hearth before dusk.', life: 4 },
    toastLock: 0,
    camX: CAMP.x - 460,
    camY: CAMP.y - 280,
    cameraLock: null,
    won: false,
    lost: false,
    frozen: false,
    bookOpen: false,
    choiceOpen: false,
    gatherTotal: 0,
    shake: 0,
    basket: { x: 648, y: 640 },
    muted: false,
  };
}

export function pushFloater(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color, life: 1.15, max: 1.15 });
  if (state.floaters.length > 16) state.floaters.shift();
}

export function toast(state, text) {
  if (state.toastLock > 0) return;
  state.banner = { text, life: 2.1 };
  state.toastLock = 0.45;
}

export function hurtPlayer(state, amount, source) {
  if (state.player.iFrames > 0 || state.won || state.lost) return;
  const hit = Math.max(1, Math.round(amount));
  state.player.health = Math.max(0, state.player.health - hit);
  state.player.iFrames = 0.65;
  state.player.hurt = 0.28;
  state.shake = 0.22;
  pushFloater(state, state.player.x, state.player.y - 30, '-' + hit, '#ff6b4a');
  state.banner = { text: source + ' hits for ' + hit, life: 1.15 };
  state.toastLock = 0.3;
  if (state.player.health <= 0) {
    state.lost = true;
    state.screen = 'lost';
    state.banner = { text: 'THE TIDE TAKES THE WICK', life: 8 };
  }
}

export function tickHunger(state, dt) {
  const player = state.player;
  player.hunger = Math.max(0, player.hunger - 1.05 * dt);
  if (player.hunger <= 0) {
    player.health = Math.max(0, player.health - 7 * dt);
    if (player.health <= 0 && !state.lost && !state.won) {
      state.lost = true;
      state.screen = 'lost';
      state.banner = { text: 'HUNGER emptied the wick', life: 8 };
    }
  } else if (playerInLight(state) && player.hurt <= 0 && player.health < 100) {
    player.health = Math.min(100, player.health + 2.4 * dt);
  }
  if (player.hunger > 0 && player.hunger < 18 && state.toastLock <= 0 && Math.floor(state.time * 2) % 8 === 0) {
    toast(state, 'HUNGER low — eat berries, kelp or smoked eel');
  }
}

function tickWeather(state, dt) {
  state.weatherTime += dt;
  const step = state.weatherTime % 36;
  if (step < 14) state.weather = 'mist';
  else if (step < 26) state.weather = 'clear';
  else state.weather = 'rain';
}

function tickPlayer(state, input, dt) {
  const player = state.player;
  player.iFrames = Math.max(0, player.iFrames - dt);
  player.hurt = Math.max(0, player.hurt - dt);
  player.gatherFlash = Math.max(0, player.gatherFlash - dt);
  state.shake = Math.max(0, state.shake - dt);
  const axis = input.axis;
  const len = Math.hypot(axis.x, axis.y);
  player.moving = len > 0;
  if (len > 0) {
    const speed = inPond(player.x, player.y) ? 78 : 156;
    player.x += (axis.x / len) * speed * dt;
    player.y += (axis.y / len) * speed * dt;
    player.facing = Math.atan2(axis.y, axis.x);
  }
  player.x = Math.max(36, Math.min(WORLD.width - 36, player.x));
  player.y = Math.max(36, Math.min(WORLD.height - 36, player.y));
  if (input.aim) {
    player.facing = Math.atan2(input.aim.y - player.y, input.aim.x - player.x);
  }
  if (input.swingEdge && player.swing <= 0) {
    player.swing = 0.28;
    player.swingHit = false;
  }
  if (player.swing > 0) {
    player.swing -= dt;
    if (!player.swingHit && player.swing < 0.18) {
      player.swingHit = true;
      swingHits(state);
    }
    if (player.swing < 0) player.swing = 0;
  }
}

function tickCamera(state, dt) {
  if (state.cameraLock) {
    state.camX = state.cameraLock.x;
    state.camY = state.cameraLock.y;
    return;
  }
  let leadX = 0;
  let leadY = 0;
  let best = 640;
  const threats = state.threats;
  for (let i = 0; i < threats.length; i += 1) {
    const threat = threats[i];
    if (!threat.alive) continue;
    const dist = Math.hypot(threat.x - state.player.x, threat.y - state.player.y);
    if (dist < best) {
      best = dist;
      leadX = (threat.x - state.player.x) * 0.38;
      leadY = (threat.y - state.player.y) * 0.38;
    }
  }
  const viewW = 928;
  const viewH = 560;
  let x = state.player.x + leadX - viewW / 2;
  let y = state.player.y + leadY - viewH / 2;
  x = Math.max(0, Math.min(WORLD.width - viewW, x));
  y = Math.max(0, Math.min(WORLD.height - viewH, y));
  const follow = 1 - Math.exp(-dt * 7);
  state.camX += (x - state.camX) * follow;
  state.camY += (y - state.camY) * follow;
}

function tickFloaters(state, dt) {
  state.toastLock = Math.max(0, state.toastLock - dt);
  if (state.banner) {
    state.banner.life -= dt;
    if (state.banner.life <= 0) state.banner = null;
  }
  const next = [];
  for (let i = 0; i < state.floaters.length; i += 1) {
    const floater = state.floaters[i];
    floater.life -= dt;
    floater.y -= 22 * dt;
    if (floater.life > 0) next.push(floater);
  }
  state.floaters = next;
}

function checkDawnWin(state) {
  if (!state.phaseEdge || state.phase !== 'dawn') return;
  if (state.nightsSurvived < 1 || state.won) return;
  const hearth = state.built.hearth;
  const lit = hearth && hearth.fuel > 0;
  if (lit && state.built.cairn) {
    state.won = true;
    state.screen = 'won';
    state.banner = { text: 'THE FEN HOLDS', life: 10 };
  }
}

export function tickWorld(state, input, dt) {
  if (state.frozen || state.screen !== 'play') {
    tickCamera(state, dt);
    return;
  }
  state.time += dt;
  advanceDayNight(state, dt);
  tickWeather(state, dt);
  tickPlayer(state, input, dt);
  tryGather(state, input);
  if (input.craft) tryCraft(state, input.craft);
  if (input.build === 'hearth') placeHearth(state);
  if (input.build === 'cairn') placeCairn(state);
  if (input.build === 'stake') placeStake(state);
  if (input.build === 'feed') feedHearth(state);
  tickHearth(state, dt);
  tickThreats(state, dt);
  tickHunger(state, dt);
  tickFloaters(state, dt);
  tickCamera(state, dt);
  checkDawnWin(state);
}

export function applyAction(state, action) {
  if (action === 'hearth') placeHearth(state);
  else if (action === 'cairn') placeCairn(state);
  else if (action === 'stake' || action === 'place') placeStake(state);
  else if (action === 'feed') feedHearth(state);
  else tryCraft(state, action);
}
