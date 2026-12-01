// Mouse and keyboard. The mouse aims the cursor and clicks act; keys 1-4 pick the tool, Q/E or
// [ ] cycle the selected seed, T or Enter sleeps to the next day, S sells the basket at the
// stall, WASD or arrows nudge the cursor between plots.
export const ACTION_TILL = 'hoe';
export const ACTION_SEED = 'seed';
export const ACTION_WATER = 'water';
export const ACTION_HAND = 'hand';

export function createInput(canvas) {
  const state = {
    mouseX: 640, mouseY: 360,
    tool: ACTION_HOE_OVERRIDE(),
    click: false, refillClick: false, sleepClick: false, sellClick: false,
    shopClick: null, seedCycle: 0,
    keys: new Set(),
  };
  function TOOL() { return state.tool; }
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
    state.mouseY = (e.clientY - rect.top) * (canvas.height / rect.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 0) state.click = true;
  });
  window.addEventListener('keydown', (e) => {
    state.keys.add(e.key);
    if (e.key === '1') state.tool = ACTION_TILL;
    if (e.key === '2') state.tool = ACTION_SEED;
    if (e.key === '3') state.tool = ACTION_WATER;
    if (e.key === '4') state.tool = ACTION_HAND;
    if (e.key === 'q' || e.key === 'Q' || e.key === '[') state.seedCycle -= 1;
    if (e.key === 'e' || e.key === 'E' || e.key === ']') state.seedCycle += 1;
    if (e.key === 't' || e.key === 'T' || e.key === 'Enter') state.sleepClick = true;
    if (e.key === 's' || e.key === 'S') state.sellClick = true;
    if (e.key === 'w' || e.key === 'a' || e.key === 's' || e.key === 'd') { /* handled by game loop */ }
  });
  window.addEventListener('keyup', (e) => state.keys.delete(e.key));
  return state;
}

// Tools start at the watering can so the first screenshot shows it in hand — the brief's hero item.
function ACTION_HOE_OVERRIDE() { return 'water'; }
