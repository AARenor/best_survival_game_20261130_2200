// Reed-paper HUD in the fen's own ink: health, hunger, inventory, threats, craft.

import { FIELD, ITEM_LABEL, ITEM_ORDER, PALETTE, VIEW } from './config.js';
import { recipeReady } from './craft.js';
import { hearthRadius } from './build.js';

export function drawHealthReadout(ctx, state) {
  const x = 628;
  const y = 16;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 15px Georgia, Palatino, serif';
  ctx.textAlign = 'left';
  ctx.fillText('HEALTH', x, y + 14);
  bar(ctx, x + 78, y + 2, 150, 16, state.player.health / 100, PALETTE.health, '#4a2420');
  ctx.font = '700 14px Georgia, Palatino, serif';
  ctx.fillText(Math.ceil(state.player.health) + '/100', x + 234, y + 15);
}

export function drawHungerReadout(ctx, state) {
  const x = 960;
  const y = 16;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 15px Georgia, Palatino, serif';
  ctx.textAlign = 'left';
  ctx.fillText('HUNGER', x, y + 14);
  bar(ctx, x + 82, y + 2, 130, 16, state.player.hunger / 100, PALETTE.hunger, '#3d3420');
  ctx.font = '700 14px Georgia, Palatino, serif';
  ctx.fillText(Math.ceil(state.player.hunger) + '/100', x + 218, y + 15);
}

export function drawInventory(ctx, state, buttons) {
  panel(ctx, 0, 54, 176, 560);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 16px Georgia, Palatino, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 14, 78);
  for (let i = 0; i < ITEM_ORDER.length; i += 1) {
    const key = ITEM_ORDER[i];
    const y = 96 + i * 36;
    drawItemIcon(ctx, 18, y, key);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '15px Georgia, Palatino, serif';
    ctx.textAlign = 'left';
    ctx.fillText(ITEM_LABEL[key], 48, y + 16);
    ctx.font = '700 16px Georgia, Palatino, serif';
    ctx.textAlign = 'right';
    ctx.fillText(String(state.inv[key] || 0), 160, y + 16);
  }
  ctx.textAlign = 'left';
  ctx.font = '700 13px Georgia, Palatino, serif';
  ctx.fillText('GATHERED ' + state.gatherTotal, 14, 450);
  ctx.font = '13px Georgia, Palatino, serif';
  ctx.fillText('Day ' + state.day + ' of the fen', 14, 472);
  ctx.fillText(weatherName(state.weather), 14, 492);
  void buttons;
}

export function drawThreatList(ctx, state) {
  panel(ctx, 1104, 54, 176, 560);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 16px Georgia, Palatino, serif';
  ctx.textAlign = 'left';
  ctx.fillText('THREATS', 1118, 78);
  let y = 98;
  let shown = 0;
  for (let i = 0; i < state.threats.length; i += 1) {
    const threat = state.threats[i];
    if (!threat.alive) continue;
    shown += 1;
    ctx.font = '700 13px Georgia, Palatino, serif';
    ctx.fillStyle = threat.kind === 'hound' ? '#8a3018' : threat.kind === 'eel' ? '#1d5a52' : '#7a6230';
    ctx.fillText(threat.name, 1118, y);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '13px Georgia, Palatino, serif';
    const dist = Math.round(Math.hypot(threat.x - state.player.x, threat.y - state.player.y) / 16);
    ctx.fillText(threat.mode + ' · ' + dist + 'm', 1118, y + 16);
    y += 40;
  }
  if (shown === 0) {
    ctx.font = '13px Georgia, Palatino, serif';
    ctx.fillText('The fen is quiet', 1118, y);
    y += 28;
  }
  ctx.font = '700 16px Georgia, Palatino, serif';
  ctx.fillText('BUILT', 1118, y + 16);
  y += 38;
  const hearth = state.built.hearth;
  ctx.font = '13px Georgia, Palatino, serif';
  ctx.fillText(hearth ? (hearth.lit ? 'Hearth lit ' + Math.ceil(hearth.fuel) + 's' : 'Hearth out') : 'Hearth not built', 1118, y);
  y += 18;
  ctx.fillText('Palisade ' + state.built.stakes.length, 1118, y);
  y += 18;
  ctx.fillText(state.built.cairn ? 'Cairn built' : 'Cairn not built', 1118, y);
  y += 28;
  const radius = hearthRadius(state);
  ctx.fillText(radius > 0 ? 'Light ' + Math.round(radius) + 'px' : 'No light', 1118, y);
}

export function drawCraftBar(ctx, state, buttons) {
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 614, FIELD.width, 106);
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 614);
  ctx.lineTo(FIELD.width, 614);
  ctx.stroke();
  const chips = [
    { id: 'berry', label: 'Eat berry', sub: 'hunger' },
    { id: 'kelp', label: 'Eat kelp', sub: 'save hunger' },
    { id: 'oil', label: 'Wick-oil', sub: 'save health' },
    { id: 'cut', label: 'Cut stake', sub: '3 reed' },
    { id: 'fish', label: 'Smoke eel', sub: 'eel+peat' },
    { id: 'eatfish', label: 'Eat smoked', sub: 'big meal' },
    { id: 'hearth', label: 'Build hearth', sub: '3 peat 2 reed' },
    { id: 'feed', label: 'Feed hearth', sub: '1 oil' },
    { id: 'cairn', label: 'Build cairn', sub: 'win mark' },
  ];
  for (let i = 0; i < chips.length; i += 1) {
    const chip = chips[i];
    const x = 8 + (i % 9) * 140;
    const y = 624;
    const ready = recipeReady(state, chip.id);
    buttons.push({ id: chip.id, x, y, w: 134, h: 40 });
    ctx.fillStyle = ready ? '#fff8ea' : '#e4d5b4';
    roundRect(ctx, x, y, 134, 40, 5);
    ctx.fill();
    ctx.strokeStyle = ready ? '#8a4a22' : PALETTE.line;
    ctx.lineWidth = ready ? 2 : 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '700 13px Georgia, Palatino, serif';
    ctx.textAlign = 'left';
    ctx.fillText(chip.label, x + 8, y + 17);
    ctx.font = '12px Georgia, Palatino, serif';
    ctx.fillText(chip.sub, x + 8, y + 32);
  }
  ctx.font = '700 14px Georgia, Palatino, serif';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('SPEND KELP: eat it to save hunger, or press oil to save health at night.', 12, 684);
  ctx.font = '13px Georgia, Palatino, serif';
  ctx.fillText('WASD move · E gather · click swing · F feed · B stake · 1 berry · 2 smoked · Enter start · P pause', 12, 704);
}

export function drawDayClock(ctx, state) {
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, FIELD.width, 54);
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 54);
  ctx.lineTo(FIELD.width, 54);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.font = '700 14px Georgia, Palatino, serif';
  ctx.fillText('DAY ' + state.day, 14, 24);
  ctx.font = '700 26px Georgia, Palatino, serif';
  ctx.fillText(state.phaseLabel, 14, 46);
  ctx.font = '13px Georgia, Palatino, serif';
  ctx.fillText(weatherName(state.weather), 150, 24);
  ctx.fillText(winLine(state), 150, 44);
  drawHealthReadout(ctx, state);
  drawHungerReadout(ctx, state);
}

function winLine(state) {
  if (state.won) return 'THE FEN HOLDS';
  if (state.lost) return 'THE TIDE TAKES THE WICK';
  return 'WIN: lit hearth + cairn at 2nd dawn';
}

function weatherName(weather) {
  if (weather === 'rain') return 'SALT RAIN';
  if (weather === 'mist') return 'BRINE MIST';
  return 'CLEAR';
}

function bar(ctx, x, y, w, h, t, fill, back) {
  ctx.fillStyle = back;
  roundRect(ctx, x, y, w, h, 3);
  ctx.fill();
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, Math.max(0, Math.min(1, t)) * w, h, 3);
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawItemIcon(ctx, x, y, kind) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'reed') {
    ctx.strokeStyle = '#6e9142';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 20);
    ctx.lineTo(6, 4);
    ctx.moveTo(10, 20);
    ctx.lineTo(8, 2);
    ctx.stroke();
  } else if (kind === 'peat') {
    ctx.fillStyle = '#6b4b32';
    ctx.fillRect(2, 8, 16, 12);
  } else if (kind === 'kelp') {
    ctx.strokeStyle = '#3f8f62';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 18);
    ctx.quadraticCurveTo(12, 8, 6, 2);
    ctx.stroke();
  } else if (kind === 'crystal') {
    ctx.fillStyle = '#d5f4ff';
    ctx.beginPath();
    ctx.moveTo(10, 2);
    ctx.lineTo(18, 12);
    ctx.lineTo(10, 20);
    ctx.lineTo(2, 12);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'berry') {
    ctx.fillStyle = '#c4453a';
    ctx.beginPath();
    ctx.arc(8, 12, 5, 0, Math.PI * 2);
    ctx.arc(14, 10, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'oil') {
    ctx.fillStyle = '#e7a84a';
    ctx.fillRect(6, 6, 8, 12);
    ctx.fillRect(8, 2, 4, 5);
  } else if (kind === 'eel') {
    ctx.strokeStyle = '#7dcec0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, 14);
    ctx.quadraticCurveTo(10, 4, 18, 12);
    ctx.stroke();
  } else if (kind === 'fish') {
    ctx.fillStyle = '#e08a3c';
    ctx.beginPath();
    ctx.ellipse(10, 12, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#6a8a3e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, 18);
    ctx.lineTo(10, 3);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBanner(ctx, state) {
  if (!state.banner) return;
  const text = state.banner.text;
  ctx.font = '700 16px Georgia, Palatino, serif';
  const w = Math.min(720, ctx.measureText(text).width + 28);
  const x = VIEW.x + (VIEW.w - w) / 2;
  const y = VIEW.y + 8;
  ctx.fillStyle = 'rgba(36, 28, 20, 0.88)';
  roundRect(ctx, x, y, w, 28, 5);
  ctx.fill();
  ctx.fillStyle = '#f6edd8';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 19);
}

export function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(20, 16, 12, 0.72)';
  ctx.fillRect(VIEW.x, VIEW.y, VIEW.w, VIEW.h);
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, 300, 140, 680, 400, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = '700 54px Georgia, Palatino, serif';
  ctx.fillText('SALTWAKE', 640, 210);
  ctx.font = '20px Georgia, Palatino, serif';
  ctx.fillText('Wick-keeper of a sinking salt fen', 640, 248);
  ctx.font = '16px Georgia, Palatino, serif';
  const lines = [
    'Gather reed, peat, kelp and crystal before dusk.',
    'Build the wick-hearth and the brine-cairn.',
    'Night: tide-hounds hunt anything outside the light.',
    'Spend kelp as food, or press it into oil for the hearth.',
    'WIN: hearth still lit, cairn standing, at the second dawn.',
    'LOSE: health hits 0.',
  ];
  for (let i = 0; i < lines.length; i += 1) ctx.fillText(lines[i], 640, 290 + i * 26);
  ctx.font = '700 18px Georgia, Palatino, serif';
  ctx.fillText('Enter to keep the wick', 640, 490);
}

export function drawEnd(ctx, state) {
  if (state.screen !== 'won' && state.screen !== 'lost') return;
  ctx.fillStyle = 'rgba(20, 16, 12, 0.45)';
  ctx.fillRect(VIEW.x, VIEW.y, VIEW.w, VIEW.h);
  ctx.fillStyle = PALETTE.paper;
  roundRect(ctx, 360, 220, 560, 200, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 36px Georgia, Palatino, serif';
  ctx.fillText(state.won ? 'THE FEN HOLDS' : 'THE TIDE TAKES THE WICK', 640, 280);
  ctx.font = '16px Georgia, Palatino, serif';
  ctx.fillText(state.won ? 'The second dawn found the hearth lit and the cairn standing.' : 'Health is gone. The fen keeps no second chance this night.', 640, 316);
  ctx.fillText('Enter or R to try the fen again', 640, 360);
}

export function createHud() {
  const buttons = [];
  return {
    buttons,
    draw(ctx, state) {
      buttons.length = 0;
      drawDayClock(ctx, state);
      drawInventory(ctx, state, buttons);
      drawThreatList(ctx, state);
      drawCraftBar(ctx, state, buttons);
      drawBanner(ctx, state);
      if (state.screen === 'title') drawTitle(ctx);
      if (state.screen === 'paused') {
        ctx.fillStyle = 'rgba(20,16,12,0.45)';
        ctx.fillRect(VIEW.x, VIEW.y, VIEW.w, VIEW.h);
        ctx.fillStyle = '#f6edd8';
        ctx.font = '700 32px Georgia, Palatino, serif';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', 640, 320);
      }
      drawEnd(ctx, state);
    },
  };
}
