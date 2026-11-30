// Saltwake constants: the fen's size, the dusk-to-dawn clock, and what each craft costs.

export const FIELD = { width: 1280, height: 720 };
export const VIEW = { x: 176, y: 54, w: 928, h: 560 };
export const WORLD = { width: 1800, height: 1200 };
export const STEP = 1 / 60;
export const CAMP = { x: 700, y: 560 };

export const PALETTE = {
  ink: '#241c14',
  paper: '#f4e8cc',
  paperDeep: '#e6d4ae',
  line: '#3a2e22',
  health: '#d24b32',
  hunger: '#e0a122',
  water: '#2c6a76',
  waterDeep: '#143848',
  reed: '#6e9142',
  peat: '#6b4b32',
  gold: '#e7a84a',
  flame: '#ffb347',
  cloak: '#7c4030',
  hat: '#2a221c',
  scarf: '#e8a04a',
  hound: '#161e2c',
  jaw: '#ff7a2a',
  eel: '#b7ddd2',
  moth: '#f0d78c',
};

export const PHASES = [
  { id: 'dawn', label: 'DAWN', length: 8 },
  { id: 'day', label: 'DAY', length: 14 },
  { id: 'dusk', label: 'DUSK', length: 8 },
  { id: 'night', label: 'NIGHT', length: 16 },
];

export const PONDS = [
  { x: 1060, y: 440, rx: 180, ry: 125 },
  { x: 400, y: 900, rx: 150, ry: 105 },
];

export const NODE_LAYOUT = [
  { kind: 'reed', x: 640, y: 490, amount: 2 },
  { kind: 'reed', x: 790, y: 500, amount: 2 },
  { kind: 'reed', x: 700, y: 660, amount: 2 },
  { kind: 'reed', x: 850, y: 630, amount: 2 },
  { kind: 'reed', x: 560, y: 600, amount: 2 },
  { kind: 'peat', x: 600, y: 710, amount: 2 },
  { kind: 'peat', x: 770, y: 730, amount: 2 },
  { kind: 'peat', x: 530, y: 530, amount: 2 },
  { kind: 'peat', x: 890, y: 690, amount: 2 },
  { kind: 'peat', x: 650, y: 780, amount: 2 },
  { kind: 'kelp', x: 1010, y: 400, amount: 2 },
  { kind: 'kelp', x: 1120, y: 490, amount: 2 },
  { kind: 'crystal', x: 730, y: 250, amount: 1 },
  { kind: 'crystal', x: 870, y: 210, amount: 1 },
  { kind: 'crystal', x: 990, y: 270, amount: 1 },
  { kind: 'crystal', x: 810, y: 330, amount: 1 },
  { kind: 'berry', x: 450, y: 490, amount: 2 },
  { kind: 'berry', x: 390, y: 600, amount: 2 },
  { kind: 'berry', x: 500, y: 700, amount: 2 },
];

export const COSTS = {
  oil: { kelp: 2, crystal: 1 },
  stake: { reed: 3 },
  fish: { eel: 1, peat: 1 },
  hearth: { peat: 3, reed: 2 },
  cairn: { peat: 4, crystal: 2 },
  feed: { oil: 1 },
};

export const ITEM_ORDER = ['reed', 'peat', 'kelp', 'crystal', 'berry', 'oil', 'eel', 'fish', 'stake'];

export const ITEM_LABEL = {
  reed: 'Reed',
  peat: 'Peat',
  kelp: 'Kelp',
  crystal: 'Crystal',
  berry: 'Berry',
  oil: 'Wick-oil',
  eel: 'Eel',
  fish: 'Smoked',
  stake: 'Stake',
};
