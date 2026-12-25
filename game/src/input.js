// Keyboard and mouse. Held keys drive movement; one-shot actions are queued so a tap between frames is never lost.

export const ACT_CONFIRM = 1;
export const ACT_PAUSE = 2;
export const ACT_INTERACT = 4;
export const ACT_MOUNT = 8;
export const ACT_MAP = 16;
export const ACT_MUTE = 32;
export const ACT_BOOST = 64;
export const ACT_LOG = 128;
export const ACT_GLIDE = 256;
export const ACT_DREDGE = 512;
export const ACT_SONAR = 1024;
export const ACT_CAMP = 2048;

const FORWARD = new Set(['KeyW', 'ArrowUp']);
const BACK = new Set(['KeyS', 'ArrowDown']);
const LEFT = new Set(['KeyA', 'ArrowLeft']);
const RIGHT = new Set(['KeyD', 'ArrowRight']);

export function createInput(target) {
  const held = new Set();
  let actions = 0;
  let mouseDX = 0;
  let mouseDY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let clicked = false;
  let sprint = false;

  function press(code) {
    if (code === 'Enter') actions |= ACT_CONFIRM;
    else if (code === 'Space') {
      actions |= ACT_CONFIRM;
      actions |= ACT_BOOST;
    } else if (code === 'Escape' || code === 'KeyP') actions |= ACT_PAUSE;
    else if (code === 'KeyE') actions |= ACT_INTERACT;
    else if (code === 'KeyF') actions |= ACT_MOUNT;
    else if (code === 'KeyM' || code === 'Tab') actions |= ACT_MAP;
    else if (code === 'KeyU') actions |= ACT_MUTE;
    else if (code === 'KeyL') actions |= ACT_LOG;
    else if (code === 'KeyG') actions |= ACT_GLIDE;
    else if (code === 'KeyX') actions |= ACT_DREDGE;
    else if (code === 'KeyC') actions |= ACT_SONAR;
    else if (code === 'KeyB') actions |= ACT_CAMP;
  }

  window.addEventListener('keydown', (event) => {
    held.add(event.code);
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') sprint = true;
    if (!event.repeat) press(event.code);
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') sprint = false;
  });
  window.addEventListener('blur', () => {
    held.clear();
    sprint = false;
  });
  target.addEventListener('pointermove', (event) => {
    const rect = target.getBoundingClientRect();
    pointerX = event.clientX - rect.left;
    pointerY = event.clientY - rect.top;
    mouseDX += event.movementX || 0;
    mouseDY += event.movementY || 0;
  });
  target.addEventListener('pointerdown', (event) => {
    target.focus();
    clicked = true;
    pointerX = event.clientX - target.getBoundingClientRect().left;
    pointerY = event.clientY - target.getBoundingClientRect().top;
    actions |= ACT_CONFIRM;
  });

  return {
    axis() {
      const x = (held.has('KeyD') || held.has('ArrowRight') ? 1 : 0) - (held.has('KeyA') || held.has('ArrowLeft') ? 1 : 0);
      const z = (held.has('KeyW') || held.has('ArrowUp') ? 1 : 0) - (held.has('KeyS') || held.has('ArrowDown') ? 1 : 0);
      const trimAxis = (held.has('KeyR') ? 1 : 0) - (held.has('KeyQ') ? 1 : 0);
      return { x, z, sprint, trim: trimAxis, boost: held.has('Space') };
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeLook() {
      const look = { x: mouseDX, y: mouseDY };
      mouseDX = 0;
      mouseDY = 0;
      return look;
    },
    takeClick() {
      const was = clicked;
      clicked = false;
      return was ? { x: pointerX, y: pointerY } : null;
    },
    pointer() {
      return { x: pointerX, y: pointerY };
    },
  };
}
