// Boot, the loop and the screens. Every click resolves to a plot action through the tool in
// hand, every frame advances at a fixed step, and the title screen fades into the garden.
// ?shot=start|plant|grow|evening (with &seed=N) stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
import { BOARD, CANVAS, WELL } from './config.js';
import { createRandom } from './random.js';
import { createWorld, plotAt, till, plant, water, harvest, refillCan, sleep, sellHarvest, buySeed, seasonOf, isRipe } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { drawHud } from './hud.js';
import { createParticles, burst, stepParticles } from './particles.js';
import { createAudio } from './audio.js';
import { createInventory, selectNextSeed } from './inventory.js';
import { rollWeather, forecast } from './calendar.js';
import { shopCropAt, SHOP } from './hud.js';
import { saveWorld, loadWorld } from './save.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;
const STEP = 1 / 60;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261201;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);
const world = createWorld(random);
const inventory = createInventory(world);
const particles = createParticles();
const audio = createAudio();
const renderer = createRenderer(canvas);

loadWorldSave();
world.todayWeather = rollWeather(world.day, random);

const input = createInput(canvas);
let screen = SCREEN_TITLE;
let titleAlpha = 1;
let time = 0;

function loadWorldSave() {
  const bag = {};
  if (loadWorld(bag)) {
    world.day = bag.day; world.coins = bag.coins; world.can = bag.can;
    world.seeds = bag.seeds; world.harvest = bag.harvest; world.sold = bag.sold;
    world.earned = bag.earned;
    bag.plots.forEach((p, i) => Object.assign(world.plots[i], p));
    inventory.selected = bag.selected ?? inventory.selected;
  }
}

function plotFromMouse() {
  const col = Math.floor((input.mouseX - BOARD.originX) / BOARD.tile);
  const row = Math.floor((input.mouseY - BOARD.originY) / BOARD.tile);
  return { plot: plotAt(world, col, row), col, row };
}

function hoverKind() {
  const { mouseX, mouseY } = input;
  if (mouseX > WELL.x - WELL.radius && mouseX < WELL.x + WELL.radius && mouseY > WELL.y - WELL.radius && mouseY < WELL.y + WELL.radius) return { kind: 'well' };
  if (mouseX > 1082 && mouseX < 1254 && mouseY > 672 && mouseY < 698) return { kind: 'sell' };
  if (mouseX > CANVAS.width - 210 && mouseX < CANVAS.width - 14 && mouseY > 418 && mouseY < 418 + SHOP.length * 21) {
    const id = shopCropAt(mouseY);
    if (id) return { kind: 'shop', id };
  }
  return null;
}

function act() {
  const { plot } = plotFromMouse();
  const hov = hoverKind();
  if (hov && (hov.kind === 'well' || hov.kind === 'sell' || hov.kind === 'shop')) {
    if (hov.kind === 'well') return play(refillCan(world), 'water');
    if (hov.kind === 'sell') return playEvent(sellHarvest(world), 'sell');
    return play(buySeed(world, hov.id), 'buy');
  }
  if (!plot) return false;
  let event = null;
  if (input.tool === 'hoe') event = till(world, plot);
  else if (input.tool === 'seed') event = plant(world, plot, inventory.selected);
  else if (input.tool === 'water') event = water(world, plot);
  else if (input.tool === 'hand') event = harvest(world, plot);
  const soundFor = { till: 'till', plant: 'plant', water: 'water', harvest: 'harvest', clear: 'till' };
  const x = BOARD.originX + plot.c * BOARD.tile + BOARD.tile / 2;
  const y = BOARD.originY + plot.r * BOARD.tile + BOARD.tile / 2;
  if (event) burst(particles, x, y, event === 'water' ? 'water' : event === 'harvest' ? 'harvest' : 'puff', random);
  return play(event, soundFor[event] ?? null);
}

function play(event, sound) {
  if (event && sound) audio[sound]();
  if (!event) audio.error();
  return event !== null;
}

function playEvent(event, sound) {
  if (event) audio[sound]();
  return event !== null;
}

function handleSleep() {
  const event = sleep(world);
  if (event) audio.sleep();
  saveWorld(world, inventory);
}

function announce(text) {
  status.textContent = text;
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    time += dt;
    if (screen === SCREEN_TITLE) {
      titleAlpha = Math.max(0, titleAlpha - dt);
      if (input.click || titleAlpha <= 0) { screen = SCREEN_PLAY; input.click = false; }
    } else {
      if (input.click) { act(); input.click = false; }
      if (input.seedCycle !== 0) {
        selectNextSeed(inventory, world, input.seedCycle > 0 ? 1 : -1);
        input.seedCycle = 0;
      }
      if (input.sleepClick) { handleSleep(); input.sleepClick = false; }
      if (input.sellClick) { playEvent(sellHarvest(world), 'sell'); input.sellClick = false; }
      // wasd nudges nothing — the mouse aims; keyboard only picks tools and confirms
    }
    stepParticles(particles, dt);
    const { plot } = plotFromMouse();
    const aim = { plot, x: BOARD.originX + (plot ? plot.c : 0) * BOARD.tile, y: BOARD.originY + (plot ? plot.r : 0) * BOARD.tile };
    renderer.draw(world, particles, screen, aim, world.todayWeather, time);
    drawHud(canvas.getContext('2d'), world, inventory, input, aim, forecast(world.day, random), hoverKind());
    drawTitleOverlay(canvas.getContext('2d'));
    announce(`${seasonOf(world.day)} day ${world.day}, ${world.coins} coins, tool ${input.tool}`);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function drawTitleOverlay(ctx) {
  if (titleAlpha <= 0) return;
  ctx.fillStyle = `rgba(18, 26, 16, ${titleAlpha * 0.85})`;
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.globalAlpha = titleAlpha;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3ecca';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Sunhollow Garden', CANVAS.width / 2, 260);
  ctx.font = '22px Georgia, serif';
  ctx.fillText('till, plant, water and harvest through the seasons', CANVAS.width / 2, 320);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('1-4 tools · Q/E seed · T sleep · S sell · click to act', CANVAS.width / 2, 370);
  ctx.fillStyle = '#f2b23e';
  ctx.fillText('click to begin', CANVAS.width / 2, 430);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;
}

function runShot(name) {
  const scene = stageShot(name, { world, inventory, random: createRandom(seed), audio, particles });
  let painted = 0;
  function paint() {
    const { plot } = plotFromMouse();
    const aim = { plot, x: BOARD.originX + (plot ? plot.c : 0) * BOARD.tile, y: BOARD.originY + (plot ? plot.r : 0) * BOARD.tile };
    renderer.draw(world, particles, SCREEN_PLAY, aim, world.todayWeather, 4);
    drawHud(canvas.getContext('2d'), world, inventory, input, aim, forecast(world.day, createRandom(seed + 7)), hoverKind());
    painted += 1;
    if (painted < 2) setTimeout(paint, 40);
    else window.__shotReady = true;
  }
  // a staged frame paints on a timer, not the animation clock: screenshot tabs may be hidden
  setTimeout(paint, 40);
}

if (shot) runShot(shot);
else runGame();
