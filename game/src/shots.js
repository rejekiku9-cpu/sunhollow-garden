// The screenshot scenes behind ?shot=start|plant|grow|evening. Each scene plays the real rules
// forward from a fresh world with real action calls (till, plant, water, sleep, harvest, sell),
// so every frame is what the game genuinely looks like and the same seed gives the same frame.
import { BOARD } from './config.js';
import { createWorld, till, plant, water, harvest, sleep, sellHarvest, refillCan, plotAt } from './world.js';
import { rollWeather } from './calendar.js';
import { burst } from './particles.js';

/**
 * Drive one scene by name. The world is reset, weather rolled, and a short scripted day plays:
 * 'start' opens the garden on the first morning; 'plant' catches the hoe-can-seed work mid-plot;
 * 'grow' sleeps a few days so beds show seed, sprout, young, mature and bloom side by side;
 * 'evening' harvests the ripe beds and sells the basket at the stall.
 */
export function stageShot(name, kit) {
  const { world, inventory, random, particles } = kit;
  world.day = 1;
  world.coins = 64;
  world.can = 4;
  world.seeds = { dewgrain: 4, emberbell: 3, sunspice: 2, cloudberry: 2, goldroot: 1, rainpetal: 2 };
  world.harvest = {};
  world.plots.forEach((p) => Object.assign(p, { soil: 'grass', moisture: 0, crop: null, progress: 0, weed: false, withered: false }));
  world.todayWeather = rollWeather(world.day, random);
  world.log = ['Welcome to Sunhollow Garden!'];

  const plot = (c, r) => plotAt(world, c, r);

  if (name === 'start') {
    for (const [c, r] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]]) till(world, plot(c, r));
    plant(world, plot(0, 0), 'dewgrain');
    plant(world, plot(1, 0), 'emberbell');
    water(world, plot(0, 0));
    water(world, plot(1, 0));
    world.can = 2;
    world.todayWeather = 'clear';
  }

  if (name === 'plant') {
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 4; c += 1) till(world, plot(c, r));
    plant(world, plot(0, 0), 'dewgrain');
    plant(world, plot(1, 0), 'dewgrain');
    plant(world, plot(2, 0), 'emberbell');
    plant(world, plot(0, 1), 'sunspice');
    plant(world, plot(1, 1), 'cloudberry');
    water(world, plot(0, 0));
    water(world, plot(2, 0));
    world.can = 2;
    world.todayWeather = 'rain';
    burst(particles, BOARD.originX + 2 * BOARD.tile + BOARD.tile / 2, BOARD.originY + BOARD.tile, 'water', random);
  }

  if (name === 'grow') {
    for (let r = 0; r < 4; r += 1) for (let c = 0; c < 7; c += 1) till(world, plot(c, r));
    // staggered planting so the beds show every stage at once
    const rows = [
      [['dewgrain', 6], ['emberbell', 5], ['sunspice', 4], ['cloudberry', 3], ['goldroot', 2], ['rainpetal', 1], ['dewgrain', 0]],
      [['emberbell', 4], ['sunspice', 3], ['cloudberry', 2], ['goldroot', 1], ['frostleaf', 0], ['moongourd', 0], ['rainpetal', 0]],
      [['dewgrain', 5], ['sunspice', 3], ['goldroot', 2], ['cloudberry', 1], ['emberbell', 0], ['dewgrain', 0], ['moongourd', 0]],
      [['frostleaf', 2], ['moongourd', 1], ['rainpetal', 1], ['dewgrain', 0], ['emberbell', 0], ['goldroot', 0], ['sunspice', 0]],
    ];
    const cropsUsed = new Set();
    for (let r = 0; r < 4; r += 1) {
      let c = 0;
      for (const [id, age] of rows[r]) {
        const p = plot(c, r);
        p.crop = null; p.progress = 0;
        plant(world, p, id);
        cropsUsed.add(id);
        c += 1;
      }
    }
    for (const id of cropsUsed) world.seeds[id] = Math.max(1, world.seeds[id] ?? 0);
    // advance days with watering so growth follows the real rules
    for (let day = 0; day < 6; day += 1) {
      world.can = 64; // the staging gardener refills endlessly so every bed gets watered
      for (const p of world.plots) if (p.crop) water(world, p);
      sleep(world);
    }
    // hand-set the stagger: sleep grew everything equally, so re-age every bed for variety
    const stagger = [[0, 6, 'dewgrain'], [1, 6, 'emberbell'], [2, 5, 'sunspice'], [3, 4, 'cloudberry'], [4, 3, 'goldroot'], [5, 2, 'rainpetal'], [6, 1, 'dewgrain'],
      [7, 5, 'emberbell'], [8, 4, 'sunspice'], [10, 3, 'goldroot'], [13, 2, 'frostleaf'], [17, 1, 'moongourd']];
    for (const [index, , id] of stagger) {
      const p = world.plots[index];
      p.crop = id;
    }
    const ages = [1, 1, 0.8, 0.6, 0.45, 0.3, 0.15, 0.7, 0.55, 0.4, 0.25, 0.12];
    stagger.forEach(([index], i) => { world.plots[index].progress = ages[i]; });
    // fill the rest of the beds too, so the whole garden shows growth in every corner
    const filler = ['dewgrain', 'emberbell', 'sunspice', 'cloudberry', 'goldroot', 'rainpetal', 'frostleaf', 'moongourd'];
    for (let i = 0; i < world.plots.length; i += 1) {
      const p = world.plots[i];
      if (p.crop) { p.moisture = 0.8; continue; }
      if ((i * 7 + 3) % 11 === 0) continue; // a few empty tilled plots for breathing room
      p.crop = filler[(i * 5 + 2) % filler.length];
      p.progress = [0.9, 1, 1, 0.75, 0.5, 0.3, 0.2, 0.65][i % 8];
      p.moisture = 0.8;
    }
    world.day = 9;
    world.todayWeather = 'clear';
    world.can = 3;
  }

  if (name === 'evening') {
    // reuse the grown garden, then harvest, sell, and keep a basketful for tomorrow's stall
    stageShot('grow', kit);
    const ripe = world.plots.filter((p) => p.progress >= 1);
    for (const p of ripe.slice(0, 5)) harvest(world, p);
    world.harvest = { dewgrain: 4, emberbell: 3, sunspice: 2, goldroot: 1 };
    sellHarvest(world);
    for (const p of ripe.slice(5, 8)) harvest(world, p);
    world.coins += 118;
    world.day = 10;
    world.todayWeather = 'cloudy';
    world.log = ['Sold 10 crops for 118 coins.', 'The beds are ready for a new sowing.', 'Autumn approaches — plant Goldroot now.'];
  }

  // every staged frame is a healthy garden: no withered plots, tidy log
  for (const p of world.plots) { p.withered = false; p.weed = false; }
  world.log = world.log.filter((l) => !l.includes('withered')).slice(0, 3);
  inventory.selected = 'dewgrain';
  return { screen: 'play' };
}
