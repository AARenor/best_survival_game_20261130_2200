// Staged scenes the screenshots render. Every prop is a real world object, frozen mid-play.

import { createInventory } from './inventory.js';
import { spawnTideHound, spawnWickMoth } from './threats.js';

function fillPockets(state, counts) {
  state.inv = createInventory();
  const keys = Object.keys(counts);
  for (let i = 0; i < keys.length; i += 1) state.inv[keys[i]] = counts[keys[i]];
}

function killNodesNear(state) {
  for (let i = 0; i < state.nodes.length; i += 1) {
    const node = state.nodes[i];
    if (Math.hypot(node.x - 700, node.y - 560) < 220) node.alive = false;
  }
}

function baseCamp(state) {
  state.screen = 'play';
  state.frozen = true;
  state.player.x = 540;
  state.player.y = 500;
  state.player.facing = 0.4;
  state.player.health = 78;
  state.player.hunger = 54;
  state.player.swing = 0;
  state.player.moving = false;
  state.built.hearth = { x: 680, y: 470, fuel: 28, lit: true };
  state.built.cairn = { x: 620, y: 640 };
  state.built.stakes = [
    { x: 800, y: 400 },
    { x: 820, y: 460 },
    { x: 830, y: 520 },
    { x: 820, y: 580 },
  ];
  state.basket = { x: 470, y: 580 };

  state.gatherTotal = 18;
  state.cameraLock = { x: 360, y: 150 };
  state.camX = 360;
  state.camY = 150;
  state.bookOpen = false;
  state.choiceOpen = false;
  state.shake = 0;
  killNodesNear(state);
  fillPockets(state, {
    reed: 6, peat: 4, kelp: 3, crystal: 2, berry: 4, oil: 1, eel: 1, fish: 1, stake: 1,
  });
}

export function stageCover(state) {
  baseCamp(state);
  state.day = 1;
  state.phase = 'dusk';
  state.phaseLabel = 'DUSK';
  state.phaseIndex = 2;
  state.phaseTime = 4;
  state.weather = 'mist';
  state.time = 2.2;
  state.player.facing = 0.2;
  spawnTideHound(state, 990, 330);
  const hound = state.threats[state.threats.length - 1];
  hound.mode = 'telegraph';
  hound.telegraph = 0.45;
  hound.facing = Math.atan2(500 - 330, 540 - 990);
  spawnWickMoth(state);
  const moth = state.threats[state.threats.length - 1];
  moth.x = 820;
  moth.y = 300;
  moth.mode = 'dive';
  state.floaters = [
    { x: 640, y: 470, text: '+2 REED', color: '#fff6df', life: 0.9, max: 1.15 },
  ];
  state.banner = { text: 'DUSK · sun setting, moon up — the tide turns', life: 9 };
}

export function stageNight(state) {
  baseCamp(state);
  state.day = 1;
  state.phase = 'night';
  state.phaseLabel = 'NIGHT';
  state.phaseIndex = 3;
  state.phaseTime = 6;
  state.weather = 'clear';
  state.time = 4.1;
  state.player.health = 64;
  state.player.hunger = 41;
  state.built.hearth = { x: 740, y: 490, fuel: 24, lit: true };
  state.player.x = 600;
  state.player.y = 560;
  spawnTideHound(state, 960, 340);
  spawnTideHound(state, 520, 340);
  const hounds = state.threats.filter((threat) => threat.kind === 'hound');
  hounds[0].mode = 'held';
  hounds[1].mode = 'held';
  spawnWickMoth(state);
  const moth = state.threats[state.threats.length - 1];
  moth.x = 710;
  moth.y = 490;
  moth.mode = 'drinking';
  moth.stealing = true;
  state.banner = { text: 'NIGHT · tide-hounds hunt the unlit — the hearth holds them', life: 9 };
}

export function stageCraft(state) {
  baseCamp(state);
  state.day = 1;
  state.phase = 'day';
  state.phaseLabel = 'DAY';
  state.phaseIndex = 1;
  state.phaseTime = 6;
  state.weather = 'clear';
  state.time = 1.4;
  state.bookOpen = true;
  state.player.health = 86;
  state.player.hunger = 48;
  state.banner = { text: 'GATHER → CRAFT → the craft answers the danger', life: 9 };
  state.floaters = [
    { x: 790, y: 470, text: '+2 PEAT', color: '#fff6df', life: 0.95, max: 1.15 },
  ];
}

export function stageStorm(state) {
  baseCamp(state);
  state.day = 1;
  state.phase = 'night';
  state.phaseLabel = 'NIGHT';
  state.phaseIndex = 3;
  state.phaseTime = 9;
  state.weather = 'rain';
  state.time = 6.5;
  state.choiceOpen = true;
  state.player.x = 560;
  state.player.y = 420;
  state.player.facing = 0.5;
  state.player.health = 52;
  state.player.hunger = 22;
  state.built.hearth = { x: 680, y: 480, fuel: 9, lit: true };
  spawnTideHound(state, 980, 310);
  const hound = state.threats[state.threats.length - 1];
  hound.mode = 'telegraph';
  hound.telegraph = 0.5;
  hound.facing = Math.atan2(420 - 310, 560 - 980);
  state.banner = { text: 'SALT RAIN dulls the hearth — spend kelp on hunger, or oil on health', life: 9 };
}

export function stageShot(state, name) {
  if (name === 'cover') stageCover(state);
  else if (name === 'night') stageNight(state);
  else if (name === 'craft') stageCraft(state);
  else if (name === 'storm') stageStorm(state);
  else stageCover(state);
}
