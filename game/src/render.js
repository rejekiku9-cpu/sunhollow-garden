// The garden painter: grass board, plots with soil and crops drawn stage by stage, the well,
// weather sky and growing grass tufts. Crops are original sprites built from canvas shapes —
// every crop keeps its own silhouette from sprout to bloom.
import { BOARD, CANVAS, WELL, COLORS } from './config.js';
import { cropById, STAGES } from './crops.js';
import { cropStage, isRipe, SOIL_TILLED } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';

export function createRenderer(canvas) {
  canvas.width = CANVAS.width;
  canvas.height = CANVAS.height;
  const ctx = canvas.getContext('2d');

  function draw(world, particles, screen, aim, weatherName, time) {
    drawSky(ctx, weatherName, time);
    drawBoard(ctx, world, time);
    drawWell(ctx, time);
    drawPlots(ctx, world);
    drawParticles(ctx, particles);
    if (screen === SCREEN_PLAY) drawAim(ctx, aim, world);
  }

  return { draw };
}

function drawSky(ctx, weather, time) {
  const t = weather === 'rain' ? 0.7 : weather === 'snow' ? 0.85 : weather === 'cloudy' ? 0.35 : 0;
  ctx.fillStyle = mix('#7ec4e8', '#9aa8b8', t);
  ctx.fillRect(0, 0, CANVAS.width, BOARD.originY - 20);
  // sun or moon arc
  const sunX = 200 + Math.sin(time * 0.05) * 8;
  ctx.fillStyle = weather === 'heat' ? '#f2c23e' : '#ffe9a8';
  ctx.beginPath();
  ctx.arc(sunX, 52, 24, 0, Math.PI * 2);
  ctx.fill();
  if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(200,220,240,0.7)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 97 + time * 320) % CANVAS.width;
      const y = ((i * 53 + time * 420) % (BOARD.originY - 10));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4, y + 12);
      ctx.stroke();
    }
  }
  if (weather === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 34; i += 1) {
      const x = (i * 113 + Math.sin(time + i) * 20 + time * 40) % CANVAS.width;
      const y = (i * 61 + time * 60) % (BOARD.originY - 10);
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBoard(ctx, world, time) {
  for (let y = BOARD.originY - 20; y < CANVAS.height; y += 26) {
    for (let x = 0; x < CANVAS.width; x += 26) {
      const shade = (x / 26 + y / 26) % 2 === 0 ? COLORS.grassA : COLORS.grassB;
      ctx.fillStyle = shade;
      ctx.fillRect(x + ((y / 26) % 2) * 13, y, 26, 26);
    }
  }
  // scattered tufts and flowers so the lawn is not flat
  ctx.fillStyle = 'rgba(255, 240, 180, 0.5)';
  for (let i = 0; i < 14; i += 1) {
    const fx = 60 + i * 92 + Math.sin(i * 7) * 18;
    const fy = 610 + (i % 3) * 26;
    ctx.beginPath();
    ctx.arc(fx, fy, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWell(ctx, time) {
  const { x, y, radius } = WELL;
  ctx.fillStyle = '#6b5a48';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4f86c9';
  ctx.beginPath();
  ctx.arc(x, y, radius - 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(x - 8, y - 8, 10, 5, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a3a';
  ctx.fillRect(x - 6, y - radius - 34, 12, 40);
  ctx.fillStyle = '#c94f3a';
  ctx.beginPath();
  ctx.moveTo(x - 30, y - radius - 26);
  ctx.lineTo(x, y - radius - 44);
  ctx.lineTo(x + 30, y - radius - 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL', x, y + 5);
}

function drawPlots(ctx, world) {
  for (const plot of world.plots) {
    const x = BOARD.originX + plot.c * BOARD.tile;
    const y = BOARD.originY + plot.r * BOARD.tile;
    drawPlot(ctx, plot, x, y);
  }
}

function drawPlot(ctx, plot, x, y) {
  const pad = 5;
  const size = BOARD.tile - pad * 2;
  const wet = plot.moisture > 0.01;
  if (plot.soil === SOIL_TILLED) {
    ctx.fillStyle = wet ? COLORS.tilledWet : COLORS.tilledDry;
    ctx.fillRect(x + pad, y + pad, size, size);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    for (let i = 1; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + pad, y + pad + (size / 4) * i);
      ctx.lineTo(x + pad + size, y + pad + (size / 4) * i);
      ctx.stroke();
    }
  } else if (plot.soil === 'dry') {
    ctx.fillStyle = COLORS.soilDry;
    ctx.fillRect(x + pad, y + pad, size, size);
  } else {
    ctx.fillStyle = wet ? '#4f8a4a' : '#3f7a3c';
    ctx.fillRect(x + pad, y + pad, size, size);
  }
  if (plot.withered) drawWithered(ctx, x, y, size);
  else if (plot.crop) drawCrop(ctx, plot, x, y, size);
  if (plot.weed) drawWeed(ctx, x, y, size);
  // moisture shine
  if (wet && plot.soil !== SOIL_TILLED) {
    ctx.fillStyle = 'rgba(80, 130, 200, 0.14)';
    ctx.fillRect(x + pad, y + pad, size, size);
  }
}

function drawCrop(ctx, plot, x, y, size) {
  const crop = cropById(plot.crop);
  const stage = cropStage(plot);
  const cx = x + BOARD.tile / 2;
  const base = y + size + 2;
  const sway = Math.sin((x + y) * 0.05) * 2;
  const p = crop.palette;
  ctx.strokeStyle = p.stem;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (STAGES[stage] === 'seed') {
    // a sown bed: soil mound with the seed peeking out and a green tip
    ctx.fillStyle = '#5e4626';
    ctx.beginPath();
    ctx.ellipse(cx, base - 4, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7a5a34';
    ctx.beginPath();
    ctx.arc(cx, base - 8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7fae5a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, base - 10);
    ctx.quadraticCurveTo(cx + 2, base - 16, cx + sway, base - 20);
    ctx.stroke();
  } else if (STAGES[stage] === 'sprout') {
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.quadraticCurveTo(cx + sway, base - 10, cx + sway, base - 18);
    ctx.stroke();
    ctx.fillStyle = p.stem;
    ctx.beginPath();
    ctx.ellipse(cx - 8 + sway, base - 20, 9, 5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 8 + sway, base - 20, 9, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (STAGES[stage] === 'young') {
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.quadraticCurveTo(cx + sway * 2, base - 18, cx + sway * 2, base - 30);
    ctx.stroke();
    ctx.fillStyle = p.stem;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + side * 12 + sway, base - 24, 12, 5, side * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (STAGES[stage] === 'mature') {
    ctx.beginPath();
    ctx.moveTo(cx, base);
    ctx.quadraticCurveTo(cx + sway * 2, base - 26, cx + sway * 3, base - 44);
    ctx.stroke();
    ctx.fillStyle = p.stem;
    for (const [dx, dy] of [[-16, -30], [16, -34], [-12, -16], [14, -14]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx + sway, base + dy, 15, 6, dx * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    drawBloom(ctx, crop, cx, base, sway, x, y, size);
  }
}

function drawBloom(ctx, crop, cx, base, sway, x, y, size) {
  const p = crop.palette;
  ctx.strokeStyle = p.stem;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + sway * 2, base - 30, cx + sway * 3, base - 52);
  ctx.stroke();
  ctx.fillStyle = p.stem;
  for (const [dx, dy] of [[-20, -22], [20, -26], [-16, -10], [18, -8]]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx + sway, base + dy, 17, 7, dx * 0.04, 0, Math.PI * 2);
    ctx.fill();
  }
  // the bloom itself: petals around a heart, colour per crop
  const by = base - 58;
  ctx.fillStyle = p.bloom;
  for (let i = 0; i < 6; i += 1) {
    const angle = (Math.PI / 3) * i;
    ctx.beginPath();
    ctx.ellipse(cx + sway + Math.cos(angle) * 11, by + Math.sin(angle) * 11, 8, 5, angle, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = p.bloom2;
  ctx.beginPath();
  ctx.arc(cx + sway, by, 7, 0, Math.PI * 2);
  ctx.fill();
  if (p.fruit) {
    ctx.fillStyle = p.fruit;
    ctx.beginPath();
    ctx.arc(cx - 14 + sway, base - 36, 9, 0, Math.PI * 2);
    ctx.arc(cx + 15 + sway, base - 40, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // ripe sparkle so the harvestable plots read at a glance
  ctx.fillStyle = 'rgba(255,255,220,0.9)';
  ctx.beginPath();
  ctx.arc(x + 16, y + 16, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawWithered(ctx, x, y, size) {
  const cx = x + BOARD.tile / 2;
  const base = y + size + 2;
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + 6, base - 20, cx - 8, base - 34);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx - 8, base - 14, cx + 8, base - 22);
  ctx.stroke();
  ctx.fillStyle = '#a89878';
  ctx.beginPath();
  ctx.ellipse(cx - 10, base - 36, 9, 4, 0.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawWeed(ctx, x, y, size) {
  ctx.strokeStyle = '#2f5a2c';
  ctx.lineWidth = 3;
  const bx = x + 18;
  const base = y + size - 8;
  for (const [dx, dy] of [[-6, -18], [0, -24], [7, -16]]) {
    ctx.beginPath();
    ctx.moveTo(bx, base);
    ctx.quadraticCurveTo(bx + dx / 2, base + dy / 2, bx + dx, base + dy);
    ctx.stroke();
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles.list) {
    const fade = 1 - p.age / p.life;
    if (p.kind === 'water') {
      ctx.fillStyle = `rgba(120, 180, 240, ${0.8 * fade})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'harvest') {
      ctx.fillStyle = `rgba(255, 224, 110, ${fade})`;
      ctx.fillRect(p.x - 2, p.y - 2, 5, 5);
    } else {
      ctx.fillStyle = `rgba(200, 210, 190, ${0.7 * fade})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4 * fade + 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawAim(ctx, aim, world) {
  if (!aim.plot) return;
  const { x, y } = aim;
  ctx.strokeStyle = '#fff6d8';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 4, y - 4, BOARD.tile + 4, BOARD.tile + 4);
  if (isRipe(aim.plot)) {
    ctx.fillStyle = '#fff6d8';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('harvest!', x + BOARD.tile / 2, y - 12);
  }
}

function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}
