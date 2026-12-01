// Original synth sounds, no samples: a WebAudio blip per action and a soft two-note day chime.
// Every tone is generated here from oscillators, so nothing is loaded from anywhere.
export function createAudio() {
  let context = null;
  function ensure() {
    if (context === null) {
      const Ctx = window.AudioContext ?? window.webkitAudioContext;
      if (Ctx) context = new Ctx();
    }
    return context;
  }
  function tone(freq, duration, type = 'sine', gain = 0.12, when = 0) {
    const ctx = ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const start = ctx.currentTime + when;
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }
  return {
    till: () => { tone(180, 0.12, 'square', 0.08); tone(120, 0.15, 'triangle', 0.06, 0.03); },
    plant: () => { tone(520, 0.09, 'sine'); tone(660, 0.09, 'sine', 0.1, 0.06); },
    water: () => { tone(880, 0.05, 'sine', 0.05); tone(720, 0.07, 'sine', 0.04, 0.04); tone(940, 0.05, 'sine', 0.03, 0.09); },
    harvest: () => { tone(660, 0.08, 'triangle'); tone(880, 0.1, 'triangle', 0.12, 0.07); tone(1100, 0.12, 'triangle', 0.1, 0.14); },
    sell: () => { tone(740, 0.09, 'sine'); tone(988, 0.14, 'sine', 0.12, 0.08); },
    buy: () => { tone(500, 0.08, 'square', 0.07); tone(400, 0.1, 'square', 0.06, 0.05); },
    sleep: () => { tone(392, 0.2, 'sine', 0.1); tone(294, 0.3, 'sine', 0.1, 0.18); },
    error: () => { tone(160, 0.15, 'sawtooth', 0.06); },
  };
}
