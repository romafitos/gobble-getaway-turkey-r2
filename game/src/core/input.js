// Keyboard and mouse, read as held buttons plus one-shot presses for the game loop.
const KEYMAP = {
  KeyA: 'slow', ArrowLeft: 'slow', KeyD: 'fast', ArrowRight: 'fast',
  Space: 'jump', KeyW: 'jump', ArrowUp: 'jump', KeyS: 'duck', ArrowDown: 'duck',
  ShiftLeft: 'dash', ShiftRight: 'dash', KeyE: 'hide', KeyP: 'pause', Escape: 'pause',
  KeyM: 'mute', KeyR: 'restart', Enter: 'confirm',
};

export function createInput(target = window) {
  const held = new Set();
  const pressed = new Set();
  const press = (a) => { if (!held.has(a)) pressed.add(a); held.add(a); };
  const release = (a) => held.delete(a);
  target.addEventListener('keydown', (e) => {
    const a = KEYMAP[e.code];
    if (!a) return;
    e.preventDefault();
    if (a === 'jump' || a === 'confirm') pressed.add('confirm');
    press(a);
  });
  target.addEventListener('keyup', (e) => { const a = KEYMAP[e.code]; if (a) release(a); });
  target.addEventListener('mousedown', (e) => {
    if (e.target.closest && e.target.closest('button')) return;
    if (e.button === 0) { press('jump'); pressed.add('confirm'); }
    if (e.button === 2) press('dash');
  });
  target.addEventListener('mouseup', (e) => { if (e.button === 0) release('jump'); if (e.button === 2) release('dash'); });
  target.addEventListener('contextmenu', (e) => e.preventDefault());
  target.addEventListener('blur', () => held.clear());
  return {
    isHeld: (a) => held.has(a),
    took: (a) => { const had = pressed.has(a); pressed.delete(a); return had; },
    endFrame: () => pressed.clear(),
  };
}
