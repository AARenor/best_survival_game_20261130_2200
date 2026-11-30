// Boot and the one loop: read input, step the fen, paint the marsh, then the paper HUD.

import { STEP, VIEW } from './config.js';
import { createInput } from './input.js';
import { createWorld, tickWorld } from './world.js';
import { createRenderer } from './render.js';
import { createHud } from './hud.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const ctx = canvas.getContext('2d');

const input = createInput(canvas);
const renderer = createRenderer(canvas);
const hud = createHud();
const audio = createAudio();
let world = createWorld();

if (shotName) stageShot(world, shotName);

const CRAFT_KEYS = {
  '1': 'berry',
  '2': 'eatfish',
  '3': 'kelp',
  '4': 'oil',
  '5': 'cut',
  '6': 'fish',
};
const BUILD_KEYS = {
  h: 'hearth',
  f: 'feed',
  b: 'stake',
  c: 'cairn',

};

function hitButton() {
  if (!input.mouse.click) return null;
  const x = input.fieldX();
  const y = input.fieldY();
  const buttons = hud.buttons;
  for (let i = 0; i < buttons.length; i += 1) {
    const button = buttons[i];
    if (x >= button.x && y >= button.y && x <= button.x + button.w && y <= button.y + button.h) return button.id;
  }
  return null;
}

function worldAim() {
  if (!input.overWorld()) return null;
  const field = input.pointerField();
  return {
    x: field.x - VIEW.x + world.camX,
    y: field.y - VIEW.y + world.camY,
  };
}

function readAction() {
  const button = hitButton();
  let craft = null;
  let build = null;
  const keys = Object.keys(CRAFT_KEYS);
  for (let i = 0; i < keys.length; i += 1) {
    if (input.edge(keys[i])) craft = CRAFT_KEYS[keys[i]];
  }
  const builds = Object.keys(BUILD_KEYS);
  for (let i = 0; i < builds.length; i += 1) {
    if (input.edge(builds[i])) build = BUILD_KEYS[builds[i]];
  }
  if (button === 'berry' || button === 'kelp' || button === 'oil' || button === 'fish' || button === 'eatfish' || button === 'cut') craft = button;
  if (button === 'hearth' || button === 'feed' || button === 'cairn' || button === 'stake') build = button;
  const swing = (input.edge('j') || input.edge(' ')) || (input.mouse.click && !button && input.overWorld());
  return {
    axis: input.axis(),
    gatherEdge: input.edge('e'),
    swingEdge: swing,
    aim: worldAim(),
    craft,
    build,
  };
}

function handleMeta() {
  if (input.edge('enter')) {
    audio.unlock();
    if (world.screen === 'title') world.screen = 'play';
    else if (world.screen === 'won' || world.screen === 'lost') {
      world = createWorld();
      world.screen = 'play';
    }
  }
  if (input.edge('p') || input.edge('escape')) {
    if (world.screen === 'play') world.screen = 'paused';
    else if (world.screen === 'paused') world.screen = 'play';
  }
  if (input.edge('r') && (world.screen === 'won' || world.screen === 'lost' || world.screen === 'paused')) {
    world = createWorld();
    world.screen = 'play';
  }
  if (input.edge('m')) {
    world.muted = !world.muted;
    audio.setMuted(world.muted);
  }
  if (input.pressed.size > 0) audio.unlock();
}

function writeStatus() {
  const threat = world.threats.find((item) => item.alive);
  status.textContent = [
    'Saltwake',
    world.phaseLabel,
    'day ' + world.day,
    'health ' + Math.ceil(world.player.health),
    'hunger ' + Math.ceil(world.player.hunger),
    threat ? threat.name : 'no threat',
  ].join(', ');
}

let last = performance.now();
let acc = 0;
let statusTimer = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const view = renderer.resize(!!shotName);
  input.setView(view.scale, view.x, view.y);
  if (!shotName && world.screen !== 'title') {
    handleMeta();
    acc += dt;
    let steps = 0;
    let first = true;
    while (acc >= STEP && steps < 6) {
      const action = readAction();
      if (!first) {
        action.gatherEdge = false;
        action.swingEdge = false;
        action.craft = null;
        action.build = null;
      }
      if (first && action.gatherEdge) audio.playGather();
      if (first && action.swingEdge) audio.playHit();
      if (first && action.build === 'feed') audio.playFeed();
      tickWorld(world, action, STEP);
      audio.setPhase(world.phase);
      acc -= STEP;
      steps += 1;
      first = false;
    }
    input.consume();
  } else if (!shotName) {
    handleMeta();
    input.consume();
  }
  renderer.draw(world);
  hud.draw(ctx, world);
  statusTimer += dt;
  if (statusTimer > 0.4) {
    statusTimer = 0;
    writeStatus();
  }
  if (shotName) window.__shotReady = true;
  window.__saltwake = world;
  requestAnimationFrame(frame);
}

if (shotName) {
  renderer.resize(true);
  renderer.draw(world);
  hud.draw(ctx, world);
  window.__shotReady = true;
  window.__saltwake = world;
}
requestAnimationFrame(frame);
