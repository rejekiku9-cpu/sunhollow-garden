// Little frame effects: water droplets, harvest sparkles, sell chime bursts and weed puffs.
// Particles carry no rules — world.js decides, this file draws them fading.
export function createParticles() {
  return { list: [] };
}

export function burst(particles, x, y, kind, random) {
  const count = kind === 'water' ? 10 : kind === 'harvest' ? 14 : 8;
  for (let i = 0; i < count; i += 1) {
    particles.list.push({
      x: x + random.next() * 24 - 12,
      y: y + random.next() * 16 - 8,
      vx: (random.next() - 0.5) * (kind === 'water' ? 30 : 90),
      vy: kind === 'water' ? 40 + random.next() * 50 : -60 - random.next() * 70,
      life: 0.5 + random.next() * 0.4,
      age: 0,
      kind,
    });
  }
}

export function stepParticles(particles, dt) {
  const alive = [];
  for (const p of particles.list) {
    p.age += dt;
    if (p.age < p.life) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind !== 'water') p.vy += 160 * dt;
      alive.push(p);
    }
  }
  particles.list = alive;
}
