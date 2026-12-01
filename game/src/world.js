// The garden state and every rule that moves it one day forward: plots, soil moisture, crop
// growth, weeds, and the four actions the player performs (till, plant, water, harvest).
// main.js reads the returned event flags to play sounds and spawn particles.
import { BOARD, WELL, CAN, SELL_BONUS } from './config.js';
import { cropById, stageIndexFor } from './crops.js';
import { seasonOf, dayOfSeason } from './calendar.js';

export const SOIL_GRASS = 'grass';
export const SOIL_DRY = 'dry';
export const SOIL_TILLED = 'tilled';

function makePlots() {
  const plots = [];
  for (let r = 0; r < BOARD.rows; r += 1) {
    for (let c = 0; c < BOARD.cols; c += 1) {
      plots.push({ r, c, soil: SOIL_GRASS, moisture: 0, crop: null, progress: 0, weed: false, withered: false });
    }
  }
  return plots;
}

export function createWorld(random) {
  return {
    random,
    day: 1,
    coins: 30,
    plots: makePlots(),
    can: CAN.capacity,
    seeds: { dewgrain: 3, emberbell: 2 },
    harvest: {},
    sold: 0,
    earned: 0,
    todayWeather: 'clear',
    log: ['Welcome to Sunhollow Garden!'],
    dayEarnings: 0,
    dayHarvest: 0,
  };
}

export function plotAt(world, col, row) {
  if (col < 0 || row < 0 || col >= BOARD.cols || row >= BOARD.rows) return null;
  return world.plots[row * BOARD.cols + col];
}

export function cropStage(plot) {
  if (!plot.crop) return -1;
  return stageIndexFor(plot.progress);
}

export function isRipe(plot) {
  return plot.crop !== null && plot.progress >= 1 && !plot.withered;
}

function say(world, line) {
  world.log.unshift(line);
  if (world.log.length > 4) world.log.pop();
}

/** Tool: hoe. Grass or weedy plots become tilled soil; clearing a withered crop also uses it. */
export function till(world, plot) {
  if (plot.withered || plot.weed) {
    plot.withered = false;
    plot.weed = false;
    plot.crop = null;
    plot.progress = 0;
    say(world, 'Cleared the plot.');
    return 'clear';
  }
  if (plot.soil === SOIL_GRASS) {
    plot.soil = SOIL_TILLED;
    return 'till';
  }
  if (plot.soil === SOIL_DRY) {
    plot.soil = SOIL_TILLED;
    return 'till';
  }
  return null;
}

/** Tool: seeds. Plants the chosen seed on tilled soil. */
export function plant(world, plot, seedId) {
  if (plot.soil !== SOIL_TILLED || plot.crop) return null;
  if ((world.seeds[seedId] ?? 0) <= 0) return null;
  world.seeds[seedId] -= 1;
  plot.crop = seedId;
  plot.progress = 0;
  plot.withered = false;
  say(world, `Planted ${cropById(seedId).name}.`);
  return 'plant';
}

/** Tool: watering can. One charge wets a plot fully. */
export function water(world, plot) {
  if (world.can <= 0 || plot.soil === SOIL_GRASS) return null;
  plot.moisture = 1;
  return 'water';
}

export function refillCan(world) {
  if (world.can >= CAN.capacity) return null;
  world.can = CAN.capacity;
  say(world, 'Refilled the watering can at the well.');
  return 'refill';
}

/** Tool: hand. Harvest a bloomed crop into the harvest basket. */
export function harvest(world, plot) {
  if (!isRipe(plot)) {
    if (plot.weed) {
      plot.weed = false;
      return 'clear';
    }
    return null;
  }
  const crop = cropById(plot.crop);
  world.harvest[crop.id] = (world.harvest[crop.id] ?? 0) + 1;
  plot.crop = null;
  plot.progress = 0;
  plot.soil = SOIL_TILLED;
  world.dayHarvest += 1;
  say(world, `Harvested one ${crop.name}.`);
  return 'harvest';
}

/** The market: sell everything in the harvest basket; in-season crops fetch the bonus. */
export function sellHarvest(world) {
  const season = seasonOf(world.day);
  let total = 0;
  let items = 0;
  for (const [id, count] of Object.entries(world.harvest)) {
    if (count <= 0) continue;
    const crop = cropById(id);
    const multiplier = crop.season === season ? SELL_BONUS.match : SELL_BONUS.off;
    total += Math.round(crop.sellBase * multiplier) * count;
    items += count;
    world.harvest[id] = 0;
  }
  if (items === 0) return null;
  world.coins += total;
  world.sold += items;
  world.earned += total;
  world.dayEarnings += total;
  say(world, `Sold ${items} crop${items === 1 ? '' : 's'} for ${total} coins.`);
  return { kind: 'sell', total, items };
}

/** The shop: buy one seed packet of `id`. */
export function buySeed(world, id) {
  const crop = cropById(id);
  if (world.coins < crop.seedCost) return null;
  world.coins -= crop.seedCost;
  world.seeds[id] = (world.seeds[id] ?? 0) + 1;
  say(world, `Bought a ${crop.name} seed.`);
  return 'buy';
}

/** Sleep: end the day. Weather waters or dries plots, crops grow, weeds creep in, weather rolls. */
export function sleep(world) {
  const season = seasonOf(world.day);
  const weatherNow = world.todayWeather;
  const dry = weatherNow === 'rain' ? -1 : weatherNow === 'heat' ? 2 : weatherNow === 'cloudy' ? 0.5 : 1;
  for (const plot of world.plots) {
    const wateredToday = plot.moisture; // what the soil held when the day ended
    if (weatherNow === 'rain' && plot.soil !== SOIL_GRASS) plot.moisture = 1;
    else plot.moisture = Math.max(0, plot.moisture - Math.max(0, dry));
    if (weatherNow === 'snow') plot.moisture = Math.max(plot.moisture, 0.5);
    if (plot.crop && !plot.withered) {
      const crop = cropById(plot.crop);
      if (wateredToday >= crop.thirst / 3) {
        const speed = crop.season === season ? 1 : 0.5;
        plot.progress = Math.min(1, plot.progress + speed / Math.max(1, crop.growDays));
      } else if (plot.moisture <= 0 && plot.progress > 0.2) {
        // a thirsty mature plant can wither — watering every day matters
        if (world.random.chance(0.35)) {
          plot.withered = true;
          say(world, `The ${crop.name} withered in the dry soil.`);
        }
      }
    }
    if (plot.soil !== SOIL_GRASS && world.random.chance(0.08)) plot.weed = true;
  }
  world.day += 1;
  world.todayWeather = weatherNow === 'rain' && world.random.chance(0.4) ? 'rain' : undefined;
  world.can = CAN.capacity; // rest at the well overnight
  world.dayEarnings = 0;
  world.dayHarvest = 0;
  if (world.todayWeather === undefined) world.todayWeather = rollNext(world);
  say(world, `Day ${world.day} — ${world.todayWeather === 'rain' ? 'rain is falling.' : 'a new morning.'}`);
  return 'sleep';
}

function rollNext(world) {
  const season = seasonOf(world.day);
  const table = { Spring: ['clear', 'clear', 'cloudy', 'rain'], Summer: ['clear', 'clear', 'heat', 'cloudy'], Autumn: ['clear', 'cloudy', 'rain', 'clear'], Winter: ['snow', 'cloudy', 'clear', 'snow'] }[season];
  return world.random.pick(table);
}

export { seasonOf, dayOfSeason };
