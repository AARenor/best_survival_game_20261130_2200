// The fen, painted: water, reed, the keeper, three beasts, weather and the hearth's light.

import { FIELD, PALETTE, PONDS, VIEW, WORLD } from './config.js';
import { hearthRadius } from './build.js';

export function drawCharacter(ctx, player, time) {
  const bob = Math.sin(time * 9) * (player.moving ? 2.2 : 0.4);
  const x = player.x;
  const y = player.y + bob;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.38)';
  ctx.beginPath();
  ctx.ellipse(player.x, player.y + 18, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  const fx = Math.cos(player.facing);
  const fy = Math.sin(player.facing);
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - fx * 4, y - fy * 2);
  ctx.lineTo(x + fx * 30, y + fy * 30 - 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cloak;
  ctx.strokeStyle = '#2a1812';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 15, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(x - 6, y - 4, 12, 5);
  ctx.fillStyle = PALETTE.hat;
  ctx.beginPath();
  ctx.ellipse(x, y - 14, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y - 18, 8, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = player.hurt > 0 ? '#ffd0c4' : '#f0c8a4';
  ctx.beginPath();
  ctx.arc(x + fx * 4, y - 6, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff1c4';
  ctx.beginPath();
  ctx.arc(x + fx * 30, y + fy * 30 - 14, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.flame;
  ctx.beginPath();
  ctx.arc(x + fx * 30, y + fy * 30 - 18, 2.6, 0, Math.PI * 2);
  ctx.fill();
  if (player.swing > 0) {
    ctx.strokeStyle = 'rgba(255, 236, 190, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 42, player.facing - 0.9, player.facing + 0.9);
    ctx.stroke();
  }
}

export function drawThreat(ctx, threat, time) {
  if (threat.kind === 'hound') drawHound(ctx, threat, time);
  else if (threat.kind === 'eel') drawEel(ctx, threat, time);
  else drawMoth(ctx, threat, time);

}

export function drawBuiltHearth(ctx, hearth, time) {
  ctx.fillStyle = '#4a4038';
  ctx.beginPath();
  ctx.ellipse(hearth.x, hearth.y + 8, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a241c';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < 7; i += 1) {
    const ang = (i / 7) * Math.PI * 2;
    ctx.fillStyle = i % 2 ? '#6d655c' : '#8a8176';
    ctx.beginPath();
    ctx.arc(hearth.x + Math.cos(ang) * 18, hearth.y + Math.sin(ang) * 9, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (hearth.lit) {
    const flicker = Math.sin(time * 11) * 3;
    ctx.fillStyle = '#e25a2a';
    flameTongue(ctx, hearth.x, hearth.y - 4, 8, 22 + flicker);
    ctx.fillStyle = '#ffb347';
    flameTongue(ctx, hearth.x - 6, hearth.y - 2, 5, 16);
    ctx.fillStyle = '#fff1c4';
    flameTongue(ctx, hearth.x + 5, hearth.y - 2, 4, 12);
  }
  worldTag(ctx, hearth.x, hearth.y + 22, hearth.lit ? 'WICK-HEARTH · built' : 'WICK-HEARTH · out');
}

export function drawWeather(ctx, state) {
  const vx = VIEW.x;
  const vy = VIEW.y;
  if (state.weather === 'mist' || state.weather === 'rain') {
    ctx.fillStyle = 'rgba(210, 224, 226, 0.14)';
    for (let i = 0; i < 8; i += 1) {
      const x = vx + ((i * 137 + state.time * 12) % VIEW.w);
      const y = vy + 80 + ((i * 90) % (VIEW.h - 100));
      ctx.beginPath();
      ctx.ellipse(x, y, 70, 28, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(210, 226, 232, 0.55)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 70; i += 1) {
      const x = vx + ((i * 53 + state.time * 180) % VIEW.w);
      const y = vy + ((i * 37 + state.time * 260) % VIEW.h);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 16);
      ctx.stroke();
    }
  }
}

function flameTongue(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.quadraticCurveTo(x, y - h, x + w, y);
  ctx.quadraticCurveTo(x, y - h * 0.3, x - w, y);
  ctx.fill();
}

function nameplate(ctx, x, y, text) {
  ctx.font = '700 16px Georgia, Palatino, serif';
  const w = ctx.measureText(text).width + 16;
  ctx.fillStyle = 'rgba(24, 18, 12, 0.88)';
  roundRect(ctx, x - w / 2, y - 16, w, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#f6edd8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - 4);
  ctx.textBaseline = 'alphabetic';
}

function worldTag(ctx, x, y, text) {
  ctx.font = '700 15px Georgia, Palatino, serif';
  const w = ctx.measureText(text).width + 14;
  ctx.fillStyle = 'rgba(244, 232, 204, 0.92)';
  roundRect(ctx, x - w / 2, y, w, 20, 4);
  ctx.fill();
  ctx.strokeStyle = '#3a2e22';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#241c14';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 15);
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

function drawHound(ctx, threat, time) {
  const x = threat.x;
  const y = threat.y + Math.sin(time * 8) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, y + 14, 26, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hound;
  ctx.strokeStyle = '#0c1018';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y, 28, 14, threat.facing * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const hx = x + Math.cos(threat.facing) * 22;
  const hy = y + Math.sin(threat.facing) * 10;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 12, 10, threat.facing, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.jaw;
  ctx.beginPath();
  ctx.ellipse(hx + Math.cos(threat.facing) * 6, hy + 2, 6, 4, threat.facing, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff4040';
  ctx.beginPath();
  ctx.arc(hx - 3, hy - 3, 2.2, 0, Math.PI * 2);
  ctx.arc(hx + 4, hy - 3, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.hound;
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    const lx = x - 12 + i * 8;
    const ly = y + 10 + Math.sin(time * 10 + i) * 2;
    ctx.beginPath();
    ctx.moveTo(lx, y + 4);
    ctx.lineTo(lx, ly);
    ctx.stroke();
  }
  if (threat.mode === 'telegraph') {
    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = '#ff5a3c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(threat.facing) * 70, y + Math.sin(threat.facing) * 70);
    ctx.stroke();
    ctx.restore();
  }
}

function drawEel(ctx, threat, time) {
  ctx.strokeStyle = '#1d4a46';
  ctx.lineWidth = 2;
  ctx.fillStyle = PALETTE.eel;
  for (let i = 0; i < 6; i += 1) {
    const wave = Math.sin(time * 4 + i * 0.8) * 8;
    const x = threat.x - 30 + i * 12;
    const y = threat.y + wave;
    ctx.beginPath();
    ctx.ellipse(x, y, 9, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#163832';
  ctx.beginPath();
  ctx.arc(threat.x + 36, threat.y, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawMoth(ctx, threat, time) {
  const flap = Math.sin(time * 14) * 0.4;
  ctx.fillStyle = 'rgba(240, 215, 140, 0.82)';
  ctx.strokeStyle = '#6a5420';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i += 1) {
    const side = i < 2 ? -1 : 1;
    const lift = i % 2 === 0 ? -8 : 6;
    ctx.beginPath();
    ctx.ellipse(threat.x + side * 14, threat.y + lift, 12, 7 + flap * 4, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#5a4320';
  ctx.beginPath();
  ctx.ellipse(threat.x, threat.y, 4, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawNode(ctx, node, time) {
  if (!node.alive) return;
  if (node.kind === 'reed') {
    ctx.strokeStyle = PALETTE.reed;
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i += 1) {
      const x = node.x - 10 + i * 4;
      ctx.beginPath();
      ctx.moveTo(x, node.y + 8);
      ctx.quadraticCurveTo(x + 2, node.y - 8, x - 1, node.y - 16 - (i % 3));
      ctx.stroke();
    }
  } else if (node.kind === 'peat') {
    ctx.fillStyle = PALETTE.peat;
    ctx.beginPath();
    ctx.ellipse(node.x, node.y, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a3224';
    ctx.fillRect(node.x - 6, node.y - 10, 12, 8);
  } else if (node.kind === 'kelp') {
    ctx.strokeStyle = '#7dba6a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(node.x - 8 + i * 8, node.y + 6);
      ctx.quadraticCurveTo(node.x + Math.sin(time * 2 + i) * 6, node.y - 8, node.x - 4 + i * 6, node.y - 14);
      ctx.stroke();
    }
  } else if (node.kind === 'crystal') {
    ctx.fillStyle = '#d5f4ff';
    ctx.strokeStyle = '#2a6a78';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(node.x, node.y - 14);
    ctx.lineTo(node.x + 8, node.y);
    ctx.lineTo(node.x, node.y + 10);
    ctx.lineTo(node.x - 8, node.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#3d6a32';
    ctx.beginPath();
    ctx.arc(node.x, node.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c4453a';
    ctx.beginPath();
    ctx.arc(node.x - 4, node.y - 2, 3, 0, Math.PI * 2);
    ctx.arc(node.x + 4, node.y + 1, 3, 0, Math.PI * 2);
    ctx.arc(node.x, node.y + 4, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStake(ctx, stake) {
  ctx.strokeStyle = '#6a8a3e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(stake.x, stake.y + 12);
  ctx.lineTo(stake.x, stake.y - 16);
  ctx.moveTo(stake.x - 4, stake.y - 8);
  ctx.lineTo(stake.x + 4, stake.y - 4);
  ctx.stroke();
  ctx.strokeStyle = '#c4a574';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(stake.x - 5, stake.y - 2);
  ctx.lineTo(stake.x + 5, stake.y - 2);
  ctx.stroke();
}

function drawCairn(ctx, cairn) {
  ctx.fillStyle = '#6e675e';
  ctx.beginPath();
  ctx.ellipse(cairn.x, cairn.y + 8, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8d8680';
  ctx.fillRect(cairn.x - 10, cairn.y - 6, 20, 12);
  ctx.fillStyle = '#a8a29a';
  ctx.fillRect(cairn.x - 6, cairn.y - 16, 12, 11);
  ctx.fillStyle = '#d5f4ff';
  ctx.beginPath();
  ctx.moveTo(cairn.x, cairn.y - 28);
  ctx.lineTo(cairn.x + 6, cairn.y - 16);
  ctx.lineTo(cairn.x - 6, cairn.y - 16);
  ctx.closePath();
  ctx.fill();
  worldTag(ctx, cairn.x, cairn.y + 16, 'BRINE-CAIRN · built');
}

function drawBasket(ctx, state) {
  const basket = state.basket;
  ctx.fillStyle = '#8a6238';
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(basket.x - 16, basket.y - 6);
  ctx.lineTo(basket.x + 16, basket.y - 6);
  ctx.lineTo(basket.x + 12, basket.y + 12);
  ctx.lineTo(basket.x - 12, basket.y + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = PALETTE.reed;
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(basket.x - 10 + i * 5, basket.y + 2);
    ctx.lineTo(basket.x - 12 + i * 5, basket.y - 14);
    ctx.stroke();
  }
  worldTag(ctx, basket.x, basket.y + 16, 'GATHERED · reed');
}

function drawTelegraph(ctx, state) {
  for (let i = 0; i < state.threats.length; i += 1) {
    const threat = state.threats[i];
    if (!threat.alive || threat.mode !== 'telegraph') continue;
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = '#ff4d3a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(threat.x, threat.y);
    ctx.lineTo(state.player.x, state.player.y);
    ctx.stroke();
    ctx.restore();
  }
}

function paintGround(ground) {
  const ctx = ground.getContext('2d');
  ctx.fillStyle = '#5c6b3c';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  let seed = 11;
  const rand = () => {
    seed = (seed * 16807 + 13) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 80; i += 1) {
    ctx.fillStyle = rand() > 0.5 ? '#546433' : '#6d7c48';
    ctx.beginPath();
    ctx.ellipse(rand() * WORLD.width, rand() * WORLD.height, 40 + rand() * 90, 24 + rand() * 40, rand() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8a6a44';
  ctx.beginPath();
  ctx.ellipse(700, 560, 150, 110, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let p = 0; p < PONDS.length; p += 1) {
    const pond = PONDS[p];
    const wash = ctx.createRadialGradient(pond.x, pond.y, 10, pond.x, pond.y, pond.rx);
    wash.addColorStop(0, '#3e8e98');
    wash.addColorStop(0.7, PALETTE.water);
    wash.addColorStop(1, PALETTE.waterDeep);
    ctx.fillStyle = wash;
    ctx.beginPath();
    ctx.ellipse(pond.x, pond.y, pond.rx, pond.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(190, 220, 210, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(pond.x, pond.y, pond.rx - 8, pond.ry - 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#7ea04e';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 220; i += 1) {
    const x = rand() * WORLD.width;
    const y = rand() * WORLD.height;
    const nearCamp = Math.hypot(x - 700, y - 560) < 120;
    if (nearCamp) continue;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 2, y - 10, x - 1, y - 16);
    ctx.stroke();
  }
}

function drawSkyWash(ctx, state) {
  const level = state.phase === 'night' ? 0.28 : state.phase === 'dusk' ? 0.16 : state.phase === 'dawn' ? 0.1 : 0;
  if (level > 0) {
    ctx.fillStyle = state.phase === 'night' ? 'rgba(10, 16, 36, ' + level + ')' : 'rgba(70, 40, 70, ' + level + ')';
    ctx.fillRect(VIEW.x, VIEW.y, VIEW.w, VIEW.h);
  }
  const sunAlpha = state.phase === 'night' ? 0.2 : 1;
  const moonAlpha = state.phase === 'day' ? 0.35 : 1;
  ctx.save();
  ctx.globalAlpha = sunAlpha;
  const sun = ctx.createRadialGradient(VIEW.x + 78, VIEW.y + 70, 4, VIEW.x + 78, VIEW.y + 70, 36);
  sun.addColorStop(0, '#fff4c8');
  sun.addColorStop(1, 'rgba(255, 176, 70, 0)');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(VIEW.x + 78, VIEW.y + 70, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(VIEW.x + 78, VIEW.y + 70, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = moonAlpha;
  ctx.fillStyle = '#f7f3ea';
  ctx.beginPath();
  ctx.arc(VIEW.x + VIEW.w - 84, VIEW.y + 62, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = state.phase === 'night' ? 'rgba(12,18,36,0.35)' : 'rgba(40, 50, 80, 0.25)';
  ctx.beginPath();
  ctx.arc(VIEW.x + VIEW.w - 90, VIEW.y + 58, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (state.phase === 'night') {
    ctx.fillStyle = '#f4f0e4';
    for (let i = 0; i < 18; i += 1) {
      const sx = VIEW.x + 40 + ((i * 97) % (VIEW.w - 80));
      const sy = VIEW.y + 16 + ((i * 41) % 90);
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
}

function drawDarkness(ctx, layer, state) {
  if (state.phase === 'day') return;
  const alpha = state.phase === 'night' ? 0.78 : state.phase === 'dusk' ? 0.42 : 0.2;
  const g = layer.getContext('2d');
  g.clearRect(0, 0, VIEW.w, VIEW.h);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(5, 8, 18, ' + alpha + ')';
  g.fillRect(0, 0, VIEW.w, VIEW.h);
  g.globalCompositeOperation = 'destination-out';
  const holes = [];
  if (state.built.hearth && state.built.hearth.lit) {
    holes.push({
      x: state.built.hearth.x - state.camX,
      y: state.built.hearth.y - state.camY,
      r: hearthRadius(state),
    });
  }
  holes.push({
    x: state.player.x - state.camX,
    y: state.player.y - state.camY,
    r: 62,
  });
  for (let i = 0; i < holes.length; i += 1) {
    const hole = holes[i];
    const grad = g.createRadialGradient(hole.x, hole.y, hole.r * 0.15, hole.x, hole.y, hole.r);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.7, 'rgba(0,0,0,0.85)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(hole.x, hole.y, hole.r, 0, Math.PI * 2);
    g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  ctx.drawImage(layer, VIEW.x, VIEW.y);
}

function drawChoicePlaque(ctx, state) {
  if (!state.choiceOpen) return;
  const x = VIEW.x + 180;
  const y = VIEW.y + 390;
  ctx.fillStyle = 'rgba(244, 232, 204, 0.94)';
  roundRect(ctx, x, y, 560, 92, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.font = '700 18px Georgia, Palatino, serif';
  ctx.fillText('CHOICE — spend kelp one way', x + 16, y + 26);
  ctx.font = '16px Georgia, Palatino, serif';
  ctx.fillText('EAT KELP  saves hunger', x + 16, y + 52);
  ctx.fillText('PRESS OIL  saves health when the hearth holds the hounds', x + 16, y + 74);
}

function drawBook(ctx, state) {
  if (!state.bookOpen) return;
  const x = VIEW.x + 470;
  const y = VIEW.y + 300;
  ctx.fillStyle = 'rgba(244, 232, 204, 0.93)';
  roundRect(ctx, x, y, 430, 210, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  ctx.font = '700 18px Georgia, Palatino, serif';
  ctx.fillText('GATHER  →  CRAFT  →  ANSWERS', x + 16, y + 28);
  ctx.font = '15px Georgia, Palatino, serif';
  const lines = [
    'Kelp + crystal → wick-oil → feed hearth → hounds held',
    'Reed → stake → palisade blocks the charge',
    'Eel + peat → smoked eel → hunger, so you can stay out',
    'Peat + crystal → brine-cairn → the dawn you are keeping',
    'Eat kelp (hunger) or press oil (health at night)',
  ];
  for (let i = 0; i < lines.length; i += 1) ctx.fillText(lines[i], x + 16, y + 58 + i * 26);
}

function drawReadables(ctx, state) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(VIEW.x, VIEW.y, VIEW.w, VIEW.h);
  ctx.clip();
  ctx.translate(VIEW.x - state.camX, VIEW.y - state.camY);
  for (let i = 0; i < state.threats.length; i += 1) {
    const threat = state.threats[i];
    if (threat.alive) nameplate(ctx, threat.x, threat.y - 52, threat.name);
  }
  nameplate(ctx, state.player.x, state.player.y - 64, 'WICK-KEEPER');
  if (state.built.hearth) {
    worldTag(ctx, state.built.hearth.x, state.built.hearth.y + 22, state.built.hearth.lit ? 'WICK-HEARTH · built' : 'WICK-HEARTH · out');
  }
  if (state.built.cairn) worldTag(ctx, state.built.cairn.x, state.built.cairn.y + 16, 'BRINE-CAIRN · built');
  worldTag(ctx, state.basket.x, state.basket.y + 16, 'GATHERED · reed');
  if (state.built.stakes.length) worldTag(ctx, state.built.stakes[0].x, state.built.stakes[0].y - 28, 'PALISADE · built');
  drawTelegraph(ctx, state);
  for (let i = 0; i < state.floaters.length; i += 1) {
    const floater = state.floaters[i];
    ctx.globalAlpha = Math.max(0, floater.life);
    ctx.font = '700 20px Georgia, Palatino, serif';
    ctx.fillStyle = floater.color;
    ctx.textAlign = 'center';
    ctx.fillText(floater.text, floater.x, floater.y);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  const sunAlpha = state.phase === 'night' ? 0.35 : 1;
  const moonAlpha = state.phase === 'day' ? 0.45 : 1;
  ctx.save();
  ctx.globalAlpha = sunAlpha;
  ctx.fillStyle = '#ffd27a';
  ctx.beginPath();
  ctx.arc(VIEW.x + 78, VIEW.y + 70, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 12px Georgia, Palatino, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SUN', VIEW.x + 78, VIEW.y + 98);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = moonAlpha;
  ctx.fillStyle = '#f7f3ea';
  ctx.beginPath();
  ctx.arc(VIEW.x + VIEW.w - 84, VIEW.y + 62, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241c14';
  ctx.font = '700 12px Georgia, Palatino, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MOON', VIEW.x + VIEW.w - 84, VIEW.y + 90);
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const ground = document.createElement('canvas');
  ground.width = WORLD.width;
  ground.height = WORLD.height;
  paintGround(ground);
  const darkness = document.createElement('canvas');
  darkness.width = VIEW.w;
  darkness.height = VIEW.h;
  const view = { scale: 1, x: 0, y: 0 };

  function resize(shot) {
    if (shot) {
      canvas.width = FIELD.width;
      canvas.height = FIELD.height;
      view.scale = 1;
      view.x = 0;
      view.y = 0;
      return view;
    }
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(window.innerWidth * ratio));
    const height = Math.max(1, Math.round(window.innerHeight * ratio));
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
    return view;
  }

  function draw(state) {
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    ctx.fillStyle = '#1a1612';
    ctx.fillRect(-8, -8, FIELD.width + 16, FIELD.height + 16);
    const shake = state.shake > 0 ? Math.sin(state.time * 40) * 5 * state.shake : 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(VIEW.x, VIEW.y, VIEW.w, VIEW.h);
    ctx.clip();
    ctx.translate(VIEW.x - state.camX + shake, VIEW.y - state.camY);
    ctx.drawImage(ground, 0, 0);
    for (let i = 0; i < state.nodes.length; i += 1) drawNode(ctx, state.nodes[i], state.time);
    drawBasket(ctx, state);
    const stakes = state.built.stakes;
    for (let i = 0; i < stakes.length; i += 1) drawStake(ctx, stakes[i]);
    if (state.built.cairn) drawCairn(ctx, state.built.cairn);
    if (state.built.hearth) drawBuiltHearth(ctx, state.built.hearth, state.time);
    for (let i = 0; i < state.threats.length; i += 1) {
      const threat = state.threats[i];
      if (!threat.alive) continue;
      ctx.save();
      ctx.translate(threat.x, threat.y);
      ctx.scale(1.55, 1.55);
      ctx.translate(-threat.x, -threat.y);
      drawThreat(ctx, threat, state.time);
      ctx.restore();
    }
    if (state.player.iFrames <= 0 || Math.floor(state.time * 12) % 2 === 0) {
      ctx.save();
      ctx.translate(state.player.x, state.player.y);
      ctx.scale(1.9, 1.9);
      ctx.translate(-state.player.x, -state.player.y);
      drawCharacter(ctx, state.player, state.time);
      ctx.restore();
    }
    drawTelegraph(ctx, state);
    for (let i = 0; i < state.floaters.length; i += 1) {
      const floater = state.floaters[i];
      ctx.globalAlpha = Math.max(0, floater.life);
      ctx.font = '700 20px Georgia, Palatino, serif';
      ctx.fillStyle = floater.color;
      ctx.textAlign = 'center';
      ctx.fillText(floater.text, floater.x, floater.y);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    drawSkyWash(ctx, state);
    drawDarkness(ctx, darkness, state);
    if (state.built.hearth && state.built.hearth.lit && state.phase !== 'day') {
      const hx = VIEW.x + state.built.hearth.x - state.camX;
      const hy = VIEW.y + state.built.hearth.y - state.camY;
      const glow = ctx.createRadialGradient(hx, hy, 8, hx, hy, hearthRadius(state));
      glow.addColorStop(0, 'rgba(255, 176, 70, 0.28)');
      glow.addColorStop(1, 'rgba(255, 176, 70, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(hx, hy, hearthRadius(state), 0, Math.PI * 2);
      ctx.fill();
    }
    drawWeather(ctx, state);
    drawReadables(ctx, state);
    drawBook(ctx, state);
    drawChoicePlaque(ctx, state);
    if (state.player.gatherFlash > 0) {
      ctx.strokeStyle = 'rgba(255, 246, 220, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(VIEW.x + state.player.x - state.camX, VIEW.y + state.player.y - state.camY, 28, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  return { resize, draw, view };
}
