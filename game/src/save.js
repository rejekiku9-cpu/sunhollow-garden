// Palette, crops and weather in one saved bag (localStorage when it is open, memory when not).
// The save is versioned: a bag from an older layout is dropped rather than half-loaded.
const KEY = 'sunhollow-garden/save/v1';

export function saveWorld(world, inventory) {
  const bag = {
    version: 1,
    day: world.day,
    coins: world.coins,
    plots: world.plots.map((p) => ({ soil: p.soil, moisture: p.moisture, crop: p.crop, progress: p.progress, weed: p.weed, withered: p.withered })),
    can: world.can,
    seeds: world.seeds,
    harvest: world.harvest,
    sold: world.sold,
    earned: world.earned,
    selected: inventory.selected,
  };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(bag));
  } catch {
    // storage off (private window): the garden lasts this visit only
  }
}

export function loadWorld(bag) {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (data.version !== 1 || !Array.isArray(data.plots)) return false;
    Object.assign(bag, data);
    return true;
  } catch {
    return false;
  }
}

export function clearSave() {
  try { window.localStorage.removeItem(KEY); } catch { /* nothing to clear */ }
}
