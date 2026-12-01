// The HUD painter: tool rack with the held tool highlighted (the watering can shows its
// charges), seed pouch + harvest basket inventory, the season calendar with weather forecast,
// the market stall, coins and the day log. Panels sit at the edges and leave the beds the hero.
import { CANVAS, CAN, TOOLS, COLORS } from './config.js';
import { cropById } from './crops.js';
import { seasonOf, dayOfSeason } from './calendar.js';

const SHOP_ROW_H = 21;
export const SHOP = ['dewgrain', 'emberbell', 'sunspice', 'cloudberry', 'goldroot', 'frostleaf', 'moongourd', 'rainpetal'];

export function shopRowAt(mouseY) {
  return Math.floor((mouseY - 418) / SHOP_ROW_H);
}

export function shopCropAt(mouseY) {
  const row = shopRowAt(mouseY);
  return row >= 0 && row < SHOP.length ? SHOP[row] : null;
}

export function drawHud(ctx, world, inventory, input, aim, forecastDays, hover) {
  drawTopBar(ctx, world);
  drawToolRack(ctx, input, world);
  drawSeedPouch(ctx, world, inventory);
  drawBasket(ctx, world);
  drawCalendar(ctx, world, forecastDays);
  drawLog(ctx, world);
  drawStall(ctx, world, hover);
  drawHint(ctx, world, aim);
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(28, 41, 27, 0.94)';
  ctx.strokeStyle = 'rgba(233, 220, 174, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();
  if (title) {
    ctx.fillStyle = '#e9dcae';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 12, y + 21);
  }
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = 'rgba(20, 30, 18, 0.85)';
  ctx.beginPath();
  ctx.roundRect(190, 12, 420, 44, 10);
  ctx.fill();
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${seasonOf(world.day)} ${dayOfSeason(world.day)} · Day ${world.day}`, 208, 40);
  ctx.fillStyle = COLORS.accent;
  ctx.fillText(`◉ ${world.coins} coins`, 360, 40);
  ctx.fillStyle = COLORS.text;
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`weather: ${world.todayWeather}`, 598, 40);
  ctx.textAlign = 'left';
}

function drawToolRack(ctx, input, world) {
  const x = 14;
  const y = 96;
  panel(ctx, x, y, 150, TOOLS.length * 62 + 30, 'TOOLS');
  TOOLS.forEach((tool, i) => {
    const ty = y + 40 + i * 62;
    const held = input.tool === tool.id;
    ctx.fillStyle = held ? COLORS.accent : 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.roundRect(x + 10, ty, 130, 50, 8);
    ctx.fill();
    ctx.fillStyle = held ? '#3a2c10' : COLORS.text;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`${tool.key}  ${tool.label}`, x + 20, ty + 20);
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = held ? '#4a3a18' : 'rgba(243,236,202,0.7)';
    ctx.fillText(tool.hint, x + 20, ty + 36);
    if (tool.id === 'water') {
      drawWateringCan(ctx, x + 112, ty + 30, held ? '#2c5a8f' : '#4f86c9');
      ctx.fillStyle = held ? '#3a2c10' : '#bfe4ff';
      for (let c = 0; c < CAN.capacity; c += 1) {
        ctx.beginPath();
        ctx.arc(x + 104 + c * 9, ty + 8, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = c < world.can ? 'rgba(120,190,255,0.95)' : 'rgba(255,255,255,0.18)';
        ctx.fill();
      }
    }
  });
}

function drawWateringCan(ctx, x, y, body) {
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(x - 12, y - 12, 24, 22, 5);
  ctx.fill();
  ctx.strokeStyle = body;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 10, y - 4);
  ctx.lineTo(x + 20, y - 14);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - 2, y - 14, 8, Math.PI, Math.PI * 2);
  ctx.stroke();
}

function drawSeedPouch(ctx, world, inventory) {
  const x = 14;
  const y = 388;
  panel(ctx, x, y, 196, 142, 'SEED POUCH');
  const owned = Object.keys(world.seeds).filter((id) => world.seeds[id] > 0);
  if (owned.length === 0) {
    ctx.fillStyle = COLORS.text;
    ctx.font = '13px Georgia, serif';
    ctx.fillText('empty — buy seeds at the', x + 14, y + 50);
    ctx.fillText('market stall →', x + 14, y + 68);
  }
  owned.slice(0, 4).forEach((id, i) => {
    const crop = cropById(id);
    const held = inventory.selected === id;
    const row = y + 42 + i * 23;
    if (held) {
      ctx.fillStyle = 'rgba(242,178,62,0.3)';
      ctx.beginPath();
      ctx.roundRect(x + 8, row - 15, 180, 22, 5);
      ctx.fill();
    }
    drawSeedPacket(ctx, x + 20, row - 6, crop.palette);
    ctx.fillStyle = COLORS.text;
    ctx.font = held ? 'bold 13px Georgia, serif' : '13px Georgia, serif';
    ctx.fillText(crop.name, x + 34, row + 2);
    ctx.textAlign = 'right';
    ctx.fillText(`× ${world.seeds[id]}`, x + 182, row + 2);
    ctx.textAlign = 'left';
  });
  if (owned.length > 4) {
    ctx.fillStyle = 'rgba(243,236,202,0.65)';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(`+${owned.length - 4} more · Q/E`, x + 182, y + 134);
    ctx.textAlign = 'left';
  }
}

function drawBasket(ctx, world) {
  const x = 14;
  const y = 540;
  panel(ctx, x, y, 196, 168, 'HARVEST BASKET');
  const ids = Object.keys(world.harvest).filter((id) => (world.harvest[id] ?? 0) > 0);
  if (ids.length === 0) {
    ctx.fillStyle = 'rgba(243,236,202,0.65)';
    ctx.font = '12px Georgia, serif';
    ctx.fillText('empty — harvest ripe crops', x + 14, y + 50);
  }
  ids.slice(0, 5).forEach((id, i) => {
    const crop = cropById(id);
    const row = y + 46 + i * 22;
    drawSeedPacket(ctx, x + 20, row - 6, crop.palette, true);
    ctx.fillStyle = COLORS.text;
    ctx.font = '13px Georgia, serif';
    ctx.fillText(crop.name, x + 34, row + 2);
    ctx.textAlign = 'right';
    ctx.fillText(`× ${world.harvest[id]}`, x + 182, row + 2);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = 'rgba(243,236,202,0.55)';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('sell at the stall · S', x + 14, y + 156);
}

function drawSeedPacket(ctx, x, y, palette, fruit = false) {
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.roundRect(x - 8, y - 10, 18, 20, 3);
  ctx.fill();
  ctx.fillStyle = fruit ? palette.fruit ?? palette.bloom : palette.bloom;
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawCalendar(ctx, world, forecastDays) {
  const x = CANVAS.width - 210;
  const y = 12;
  panel(ctx, x, y, 196, 214, `${seasonOf(world.day).toUpperCase()} CALENDAR`);
  ctx.fillStyle = COLORS.text;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`Day ${dayOfSeason(world.day)} of 16`, x + 14, y + 44);
  for (let d = 1; d <= 16; d += 1) {
    const dx = x + 14 + ((d - 1) % 8) * 22;
    const dy = y + 54 + Math.floor((d - 1) / 8) * 22;
    const today = d === dayOfSeason(world.day);
    ctx.fillStyle = today ? COLORS.accent : 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.roundRect(dx, dy, 18, 18, 4);
    ctx.fill();
    ctx.fillStyle = today ? '#3a2c10' : 'rgba(243,236,202,0.85)';
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), dx + 9, dy + 13);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#e9dcae';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('FORECAST', x + 14, y + 118);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = COLORS.text;
  forecastDays.forEach((f, i) => {
    ctx.fillText(`day +${i + 1}  ${f.weather}`, x + 14, y + 138 + i * 18);
  });
}

function drawLog(ctx, world) {
  const x = CANVAS.width - 210;
  const y = 236;
  panel(ctx, x, y, 196, 116);
  ctx.fillStyle = 'rgba(243,236,202,0.85)';
  ctx.font = '11px Georgia, serif';
  world.log.slice(0, 5).forEach((line, i) => {
    ctx.globalAlpha = 1 - i * 0.13;
    ctx.fillText(line.slice(0, 38), x + 12, y + 22 + i * 19);
  });
  ctx.globalAlpha = 1;
}

function drawStall(ctx, world, hover) {
  const x = CANVAS.width - 210;
  const y = 360;
  panel(ctx, x, y, 196, 350, 'MARKET STALL');
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = 'rgba(243,236,202,0.8)';
  ctx.fillText(`${seasonOf(world.day)} crops sell ×1.5`, x + 12, y + 38);
  SHOP.forEach((id, i) => {
    const crop = cropById(id);
    const row = 418 + i * SHOP_ROW_H;
    const affordable = world.coins >= crop.seedCost;
    const hovered = hover && hover.kind === 'shop' && hover.id === id;
    if (hovered) {
      ctx.fillStyle = 'rgba(242,178,62,0.3)';
      ctx.beginPath();
      ctx.roundRect(x + 8, row - 14, 180, 20, 4);
      ctx.fill();
    }
    drawSeedPacket(ctx, x + 20, row - 5, crop.palette);
    ctx.fillStyle = affordable ? COLORS.text : 'rgba(240,230,200,0.4)';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(`${crop.name} ${crop.seedCost}c`, x + 34, row + 1);
    ctx.textAlign = 'right';
    ctx.fillStyle = crop.season === seasonOf(world.day) ? COLORS.accent : 'rgba(240,230,200,0.5)';
    ctx.fillText(`${crop.growDays}d ${crop.season.slice(0, 3)}`, x + 182, row + 1);
    ctx.textAlign = 'left';
  });
  const sellHover = hover && hover.kind === 'sell';
  ctx.fillStyle = sellHover ? COLORS.accent : 'rgba(242,178,62,0.4)';
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 312, 172, 26, 6);
  ctx.fill();
  ctx.fillStyle = sellHover ? '#3a2c10' : COLORS.text;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SELL BASKET  (S)', x + 98, y + 330);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(243,236,202,0.6)';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('press T to sleep to the next day', x + 12, y + 300);
}

function drawHint(ctx, world, aim) {
  if (!aim.plot) return;
  const plot = aim.plot;
  const crop = plot.crop ? cropById(plot.crop) : null;
  const parts = [];
  if (plot.withered) parts.push('withered — clear with the hoe');
  else if (crop) parts.push(`${crop.name} · ${Math.round(plot.progress * 100)}% grown · ${crop.season} crop`);
  else if (plot.soil === 'tilled') parts.push('tilled soil — plant a seed');
  else parts.push('grass — till it with the hoe');
  if (plot.moisture <= 0.01 && plot.soil === 'tilled') parts.push('dry, water it');
  const y = 118;
  const text = parts.join(' · ');
  ctx.font = '13px Georgia, serif';
  const w = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(20,30,18,0.85)';
  ctx.beginPath();
  ctx.roundRect(190, y - 16, w + 24, 24, 6);
  ctx.fill();
  ctx.fillStyle = COLORS.text;
  ctx.fillText(text, 202, y);
}
