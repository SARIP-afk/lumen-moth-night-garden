// Keyboard + mouse input. WASD or arrow keys steer the moth; holding the mouse
// button (or touching) steers it toward the pointer instead. Space or a click
// fires the light pulse. P or Escape pauses. Enter, Space or a click confirms
// on the title and game-over screens. M mutes the sound.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_PULSE = 4;
export const ACTION_MUTE = 8;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let pointerDown = false;
  let pointerX = 0;
  let pointerY = 0;
  let pointerActive = false;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  function onKeyDown(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    keys.add(event.key.toLowerCase());
    if (event.key === ' ' || event.key === 'Enter') actions |= ACTION_CONFIRM;
    if (event.key === ' ' && !event.repeat) actions |= ACTION_PULSE;
    if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') actions |= ACTION_PAUSE;
    if (event.key === 'm' || event.key === 'M') actions |= ACTION_MUTE;
  }

  function onKeyUp(event) {
    keys.delete(event.key.toLowerCase());
  }

  function onPointerDown(event) {
    const p = canvasPoint(event);
    pointerX = p.x;
    pointerY = p.y;
    pointerDown = true;
    pointerActive = true;
    actions |= ACTION_CONFIRM | ACTION_PULSE;
  }

  function onPointerMove(event) {
    const p = canvasPoint(event);
    pointerX = p.x;
    pointerY = p.y;
    pointerActive = true;
  }

  function onPointerUp() {
    pointerDown = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  function direction() {
    let x = 0;
    let y = 0;
    if (keys.has('a') || keys.has('arrowleft')) x -= 1;
    if (keys.has('d') || keys.has('arrowright')) x += 1;
    if (keys.has('w') || keys.has('arrowup')) y -= 1;
    if (keys.has('s') || keys.has('arrowdown')) y += 1;
    if (x !== 0 || y !== 0) {
      const len = Math.hypot(x, y);
      return { x: x / len, y: y / len, pointer: false };
    }
    if (pointerDown && pointerActive) {
      return { x: pointerX, y: pointerY, pointer: true };
    }
    return { x: 0, y: 0, pointer: false };
  }

  return {
    direction,
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
