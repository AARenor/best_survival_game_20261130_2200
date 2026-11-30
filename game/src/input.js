// Keyboard and mouse. Edges fire once; holds stay down until the key comes up.

import { FIELD, VIEW } from './config.js';

const BLOCKED = new Set([
  ' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab',
]);

export function createInput(canvas) {
  const down = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, click: false, button: 0 };
  const view = { scale: 1, x: 0, y: 0 };

  function keyName(event) {
    if (event.key === ' ') return ' ';
    if (event.key.length === 1) return event.key.toLowerCase();
    return event.key.toLowerCase();
  }

  window.addEventListener('keydown', (event) => {
    const name = keyName(event);
    if (!down.has(name)) pressed.add(name);
    down.add(name);
    if (BLOCKED.has(name)) event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    down.delete(keyName(event));
  });

  window.addEventListener('blur', () => {
    down.clear();
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
  });

  canvas.addEventListener('mousedown', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (event.clientX - rect.left) * (canvas.width / rect.width);
    mouse.y = (event.clientY - rect.top) * (canvas.height / rect.height);
    mouse.click = true;
    mouse.button = event.button;
    event.preventDefault();
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  function fieldX() {
    return (mouse.x - view.x) / view.scale;
  }

  function fieldY() {
    return (mouse.y - view.y) / view.scale;
  }

  return {
    down,
    pressed,
    mouse,
    view,
    fieldX,
    fieldY,
    held(name) {
      return down.has(name);
    },
    edge(name) {
      return pressed.has(name);
    },
    axis() {
      let x = 0;
      let y = 0;
      if (down.has('a') || down.has('arrowleft')) x -= 1;
      if (down.has('d') || down.has('arrowright')) x += 1;
      if (down.has('w') || down.has('arrowup')) y -= 1;
      if (down.has('s') || down.has('arrowdown')) y += 1;
      return { x, y };
    },
    consume() {
      pressed.clear();
      mouse.click = false;
    },
    setView(scale, x, y) {
      view.scale = scale;
      view.x = x;
      view.y = y;
    },
    overWorld() {
      const x = fieldX();
      const y = fieldY();
      return x >= VIEW.x && y >= VIEW.y && x <= VIEW.x + VIEW.w && y <= VIEW.y + VIEW.h;
    },
    pointerField() {
      return {
        x: Math.max(0, Math.min(FIELD.width, fieldX())),
        y: Math.max(0, Math.min(FIELD.height, fieldY())),
      };
    },
  };
}
