// The fen's clock. Night is the only time tide-hounds hunt dry ground.

import { PHASES } from './config.js';
import { spawnNightHounds, spawnWickMoth } from './threats.js';

export function createCycle() {
  return { phase: 'dawn', phaseLabel: 'DAWN', phaseTime: 0, phaseIndex: 0, phaseEdge: false };
}

export function phaseName(state) {
  return state.phaseLabel;
}

export function isNight(state) {
  return state.phase === 'night';
}

export function isDusk(state) {
  return state.phase === 'dusk';
}

/** 1 is full day, near 0 is full night. Dusk sits between so both lights read. */
export function lightLevel(state) {
  if (state.phase === 'day') return 1;
  if (state.phase === 'dawn') return 0.72;
  if (state.phase === 'dusk') return 0.46;
  return 0.12;
}

export function phaseLength(state) {
  return PHASES[state.phaseIndex].length;
}

export function advanceDayNight(state, dt) {
  state.phaseEdge = false;
  state.phaseTime += dt;
  const length = PHASES[state.phaseIndex].length;
  if (state.phaseTime < length) return;
  state.phaseTime -= length;
  const previous = state.phase;
  state.phaseIndex = (state.phaseIndex + 1) % PHASES.length;
  const next = PHASES[state.phaseIndex];
  state.phase = next.id;
  state.phaseLabel = next.label;
  state.phaseEdge = true;
  if (previous === 'night' && next.id === 'dawn') {
    state.day += 1;
    state.nightsSurvived += 1;
  }
  if (next.id === 'night') {
    spawnNightHounds(state);
    state.banner = { text: 'NIGHT FALLS — tide-hounds hunt the unlit', life: 3.4 };
  } else if (next.id === 'dusk') {
    spawnWickMoth(state);
    state.banner = { text: 'DUSK — moths drink the wick, the tide turns', life: 3.2 };
  } else if (next.id === 'day') {
    state.banner = { text: 'DAY — the dry fen is safe. Gather while it holds.', life: 2.6 };
  } else if (next.id === 'dawn') {
    state.banner = { text: 'DAWN ' + state.day + ' — a lit hearth and the cairn hold the fen', life: 3.2 };
  }
}

/** Where the sun sits on the day-arc, 0 at the left horizon and 1 at the right. */
export function sunArc(state) {
  const order = ['dawn', 'day', 'dusk', 'night'];
  const index = order.indexOf(state.phase);
  const span = PHASES[state.phaseIndex].length || 1;
  const along = index + state.phaseTime / span;
  return along / order.length;
}
