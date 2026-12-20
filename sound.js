/* Allt ljud syntetiseras med WebAudio – inga ljudfiler behövs. */
const Snd = (() => {
  let ctx = null, master = null, on = true, drone = null, musicTimer = null;
  try { on = localStorage.getItem('s2sound') !== '0'; } catch (e) {}

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = on ? 0.8 : 0;
    master.connect(ctx.destination);
  }

  function tone(f, dur, { type = 'sine', vol = 0.2, to = null, delay = 0, detune = 0, attack = 0.005 } = {}) {
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); o.detune.value = detune;
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  let noiseBuf = null;
  function noise(dur, { vol = 0.3, filter = 'lowpass', f = 1000, fTo = null, q = 1, delay = 0 } = {}) {
    if (!ctx) return;
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t0 = ctx.currentTime + delay;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const fl = ctx.createBiquadFilter(); fl.type = filter; fl.frequency.setValueAtTime(f, t0); fl.Q.value = q;
    if (fTo) fl.frequency.exponentialRampToValueAtTime(fTo, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(fl).connect(g).connect(master);
    s.start(t0, Math.random()); s.stop(t0 + dur + 0.05);
  }

  // Speldosa i moll som plingar lite då och då
  const SCALE = [220, 246.9, 261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3];
  function startAmbience() {
    if (!ctx || drone) return;
    drone = ctx.createGain(); drone.gain.value = 0.035; drone.connect(master);
    [55, 55.6, 82.4].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = i === 2 ? 'triangle' : 'sine'; o.frequency.value = f;
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 0.07 + i * 0.05; lg.gain.value = 0.6;
      lfo.connect(lg).connect(o.frequency); lfo.start();
      o.connect(drone); o.start();
    });
    const plink = () => {
      const n = 1 + (Math.random() * 3 | 0);
      for (let i = 0; i < n; i++) {
        const f = SCALE[Math.random() * SCALE.length | 0] * 2;
        tone(f, 1.6, { type: 'triangle', vol: 0.035, delay: i * 0.38, detune: (Math.random() - 0.5) * 30 });
        tone(f * 2.01, 0.8, { type: 'sine', vol: 0.012, delay: i * 0.38 });
      }
      musicTimer = setTimeout(plink, 3500 + Math.random() * 5000);
    };
    musicTimer = setTimeout(plink, 2000);
  }

  return {
    init,
    get on() { return on; },
    toggle() {
      on = !on;
      try { localStorage.setItem('s2sound', on ? '1' : '0'); } catch (e) {}
      if (master) master.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.05);
      return on;
    },
    select() { tone(700, 0.07, { type: 'triangle', vol: 0.08 }); tone(1050, 0.06, { type: 'sine', vol: 0.04, delay: 0.03 }); },
    move() { noise(0.07, { vol: 0.25, filter: 'bandpass', f: 900, q: 3 }); tone(170, 0.1, { type: 'triangle', vol: 0.12, to: 110 }); },
    leap() { tone(300, 0.18, { type: 'sine', vol: 0.08, to: 900 }); noise(0.12, { vol: 0.12, filter: 'highpass', f: 2000 }); },
    capture() {
      tone(320, 0.32, { type: 'sawtooth', vol: 0.12, to: 55 });
      noise(0.22, { vol: 0.35, filter: 'lowpass', f: 1600, fTo: 200 });
      tone(90, 0.25, { type: 'sine', vol: 0.25, to: 40, delay: 0.04 });
    },
    mirror() {
      [880, 1175, 1568, 2093].forEach((f, i) => tone(f, 0.5, { type: 'sine', vol: 0.05, delay: i * 0.05, detune: (i % 2 ? 12 : -12) }));
      tone(440, 0.6, { type: 'triangle', vol: 0.04, to: 1760, attack: 0.05 });
    },
    ghost() { tone(520, 1.1, { type: 'sine', vol: 0.05, to: 260, attack: 0.2 }); tone(530, 1.1, { type: 'sine', vol: 0.04, to: 255, attack: 0.25 }); },
    boom() {
      noise(1.1, { vol: 0.9, filter: 'lowpass', f: 900, fTo: 60 });
      tone(90, 0.8, { type: 'sine', vol: 0.6, to: 25 });
      noise(0.25, { vol: 0.3, filter: 'highpass', f: 2500, delay: 0.02 });
    },
    promote() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, { type: 'triangle', vol: 0.07, delay: i * 0.07 })); },
    danger() { tone(140, 0.4, { type: 'square', vol: 0.03, to: 120 }); tone(147, 0.4, { type: 'square', vol: 0.03, to: 125, delay: 0.2 }); },
    win() {
      [392, 523, 659, 784, 659, 784, 1046].forEach((f, i) => {
        tone(f, 0.7, { type: 'triangle', vol: 0.09, delay: i * 0.15, detune: 8 });
        tone(f / 2, 0.7, { type: 'sine', vol: 0.05, delay: i * 0.15 });
      });
    },
    lose() {
      [392, 370, 311, 262, 196].forEach((f, i) => tone(f, 0.9, { type: 'triangle', vol: 0.09, delay: i * 0.32, detune: -15 }));
      tone(65, 2.5, { type: 'sawtooth', vol: 0.05, delay: 0.2, to: 40 });
    },
    laugh() { [0, 1, 2, 3].forEach(i => tone(240 - i * 12, 0.11, { type: 'square', vol: 0.04, delay: i * 0.13, to: 180 - i * 10 })); },
  };
})();
