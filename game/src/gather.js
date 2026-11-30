// Walking up to a clump and taking it. Pickups are instant so the floater reads on the same press.

import { NODE_LAYOUT } from './config.js';
import { addItem } from './inventory.js';
import { pushFloater, toast } from './world.js';

let nextNode = 1;

export function createNodes() {
  const nodes = [];
  for (let i = 0; i < NODE_LAYOUT.length; i += 1) {
    const layout = NODE_LAYOUT[i];
    nodes.push({
      id: nextNode,
      kind: layout.kind,
      x: layout.x,
      y: layout.y,
      amount: layout.amount,
      alive: true,
    });
    nextNode += 1;
  }
  return nodes;
}

export function nearestNode(state, reach) {
  let best = null;
  let bestDist = reach;
  const nodes = state.nodes;
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    if (!node.alive) continue;
    const dist = Math.hypot(node.x - state.player.x, node.y - state.player.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = node;
    }
  }
  return best;
}

export function tryGather(state, input) {
  if (!input.gatherEdge) return;
  const node = nearestNode(state, 70);
  if (!node) {
    toast(state, 'Nothing in reach — walk up to reed, peat, kelp, crystal or berries');
    return;
  }
  addItem(state.inv, node.kind, node.amount);
  state.gatherTotal += node.amount;
  node.alive = false;
  const label = '+' + node.amount + ' ' + node.kind.toUpperCase();
  pushFloater(state, node.x, node.y - 18, label, '#fff6df');
  state.player.gatherFlash = 0.35;
  state.player.facing = Math.atan2(node.y - state.player.y, node.x - state.player.x);
}

export function inPond(x, y) {
  const ponds = [
    { x: 1060, y: 440, rx: 180, ry: 125 },
    { x: 400, y: 900, rx: 150, ry: 105 },
  ];
  for (let i = 0; i < ponds.length; i += 1) {
    const pond = ponds[i];
    const nx = (x - pond.x) / pond.rx;
    const ny = (y - pond.y) / pond.ry;
    if (nx * nx + ny * ny <= 1) return pond;
  }
  return null;
}
