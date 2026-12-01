// The seed pouch and the harvest basket as one panel of state for the HUD: what the player
// carries, what the selected seed is, and what a plot's crop would sell for today.
export function createInventory(world) {
  return {
    get seeds() { return world.seeds; },
    get harvest() { return world.harvest; },
    selected: 'dewgrain',
  };
}

export function selectNextSeed(inventory, world, direction) {
  const owned = Object.keys(world.seeds).filter((id) => world.seeds[id] > 0);
  if (owned.length === 0) return inventory.selected;
  const at = owned.indexOf(inventory.selected);
  const next = ((at === -1 ? 0 : at + direction) + owned.length) % owned.length;
  inventory.selected = owned[next];
  return inventory.selected;
}
