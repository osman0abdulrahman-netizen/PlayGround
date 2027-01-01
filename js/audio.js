/* Lair Defense — tiny procedural sound engine (no audio files needed) */
(function (global) {
  'use strict';

  const Sfx = (function () {
    let ctx = null, master = null, noiseBuffer = null;
    let muted = false;
    const lastPlayed = {};

    function supported() {
      return !!(global.AudioContext || global.webkitAudioContext);
    }

    function init() {
      if (ctx || !supported()) return;
      const AC = global.AudioContext || global.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 18;
      comp.ratio.value = 5;
      comp.attack.value = 0.003;
      comp.release.value = 0.2;
      master.connect(comp);
      comp.connect(ctx.destination);

      const len = Math.floor(ctx.sampleRate * 1.2);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }

    function unlock() {
      init();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    }

    function ok(key, minGap) {
      if (!ctx || muted) return false;
      const t = ctx.currentTime;
      if (key) {
        if (lastPlayed[key] && (t - lastPlayed[key]) * 1000 < (minGap || 30)) return false;
        lastPlayed[key] = t;
      }
      return true;
    }

    function tone(freq, dur, opts) {
      const o = opts || {};
      const t = ctx.currentTime + (o.delay || 0);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(Math.max(20, freq), t);
      const to = o.to || freq;
      if (to !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
      const vol = Math.max(0.0002, o.vol || 0.1);
      const attack = o.attack || 0.008;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + dur + 0.04);
    }

    function noise(dur, opts) {
      const o = opts || {};
      const t = ctx.currentTime + (o.delay || 0);
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = o.type || 'bandpass';
      filter.frequency.setValueAtTime(Math.max(30, o.freq || 800), t);
      if (o.to) filter.frequency.exponentialRampToValueAtTime(Math.max(30, o.to), t + dur);
      filter.Q.value = o.q == null ? 0.8 : o.q;
      const g = ctx.createGain();
      const vol = Math.max(0.0002, o.vol || 0.15);
      const attack = o.attack || 0.006;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(master);
      src.start(t, Math.random());
      src.stop(t + dur + 0.04);
    }

    function chord(notes, step, opts) {
      notes.forEach((f, i) => tone(f, opts.dur || 0.16, Object.assign({}, opts, { delay: i * step })));
    }

    const api = {
      unlock,
      setMuted(v) {
        muted = !!v;
        if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.03);
      },
      isMuted() { return muted; },

      click() {
        if (!ok('click', 30)) return;
        tone(520, 0.06, { type: 'triangle', vol: 0.07, to: 680 });
      },
      select() {
        if (!ok('select', 40)) return;
        tone(392, 0.08, { type: 'triangle', vol: 0.08, to: 587 });
        tone(784, 0.07, { type: 'sine', vol: 0.045, delay: 0.05 });
      },
      error() {
        if (!ok('error', 120)) return;
        tone(185, 0.14, { type: 'sawtooth', vol: 0.07, to: 120 });
        tone(150, 0.16, { type: 'square', vol: 0.035, to: 100, delay: 0.06 });
      },
      build(type) {
        if (!ok('build', 60)) return;
        const base = type === 'fire' ? 349.2 : type === 'ice' ? 440 : 329.6;
        chord([base, base * 1.25, base * 1.5, base * 2], 0.065, { type: 'triangle', vol: 0.1, dur: 0.22 });
        noise(0.3, { type: 'highpass', freq: 3000, vol: 0.045 });
      },
      upgrade() {
        if (!ok('upgrade', 60)) return;
        chord([523.3, 659.3, 784, 1046.5], 0.07, { type: 'triangle', vol: 0.1, dur: 0.24 });
        noise(0.35, { type: 'highpass', freq: 4200, vol: 0.05 });
      },
      sell() {
        if (!ok('sell', 60)) return;
        tone(988, 0.09, { type: 'triangle', vol: 0.09 });
        tone(740, 0.12, { type: 'triangle', vol: 0.08, delay: 0.07 });
      },
      shootFire() {
        if (!ok('shootFire', 55)) return;
        noise(0.2, { type: 'bandpass', freq: 820, to: 180, q: 0.7, vol: 0.16 });
        tone(160, 0.2, { type: 'sine', vol: 0.15, to: 55 });
      },
      shootIce() {
        if (!ok('shootIce', 55)) return;
        tone(1700, 0.11, { type: 'triangle', vol: 0.06, to: 950 });
        tone(2500, 0.06, { type: 'sine', vol: 0.035, to: 2000, delay: 0.02 });
        noise(0.08, { type: 'highpass', freq: 3500, vol: 0.035 });
      },
      shootPoison() {
        if (!ok('shootPoison', 70)) return;
        tone(125, 0.15, { type: 'square', vol: 0.05, to: 72 });
        noise(0.14, { type: 'bandpass', freq: 380, to: 220, q: 1.3, vol: 0.09 });
      },
      hitFire() {
        if (!ok('hitFire', 45)) return;
        noise(0.28, { type: 'lowpass', freq: 1100, to: 110, vol: 0.24 });
        tone(95, 0.26, { type: 'sine', vol: 0.22, to: 38 });
      },
      hitIce() {
        if (!ok('hitIce', 45)) return;
        tone(1900, 0.08, { type: 'triangle', vol: 0.055, to: 1300 });
        noise(0.09, { type: 'highpass', freq: 2800, vol: 0.045 });
      },
      hitPoison() {
        if (!ok('hitPoison', 70)) return;
        tone(170, 0.14, { type: 'sine', vol: 0.07, to: 85 });
        noise(0.12, { type: 'bandpass', freq: 420, q: 2, vol: 0.05 });
      },
      kill() {
        if (!ok('kill', 38)) return;
        tone(880, 0.07, { type: 'triangle', vol: 0.085 });
        tone(1318.5, 0.12, { type: 'triangle', vol: 0.075, delay: 0.055 });
        noise(0.09, { type: 'bandpass', freq: 520, to: 180, q: 0.7, vol: 0.055 });
      },
      eggStolen() {
        if (!ok('eggStolen', 350)) return;
        tone(587, 0.17, { type: 'sawtooth', vol: 0.07, to: 440 });
        tone(440, 0.22, { type: 'sawtooth', vol: 0.075, to: 294, delay: 0.16 });
      },
      eggLost() {
        if (!ok('eggLost', 400)) return;
        tone(120, 0.65, { type: 'sine', vol: 0.3, to: 42 });
        tone(170, 0.5, { type: 'sawtooth', vol: 0.08, to: 60, delay: 0.05 });
        noise(0.55, { type: 'lowpass', freq: 620, to: 80, vol: 0.2 });
        tone(660, 0.22, { type: 'sawtooth', vol: 0.06, to: 440, delay: 0.1 });
        tone(440, 0.3, { type: 'sawtooth', vol: 0.06, to: 330, delay: 0.32 });
      },
      eggReturn() {
        if (!ok('eggReturn', 120)) return;
        chord([659.3, 880, 1318.5], 0.06, { type: 'triangle', vol: 0.085, dur: 0.2 });
      },
      eggHome() {
        if (!ok('eggHome', 120)) return;
        tone(880, 0.18, { type: 'sine', vol: 0.06, to: 1320 });
        noise(0.24, { type: 'highpass', freq: 4500, vol: 0.035 });
      },
      waveStart() {
        if (!ok('waveStart', 400)) return;
        const dur = 0.75;
        [130.8, 196, 261.6].forEach((f, i) => {
          tone(f, dur - i * 0.08, { type: 'sawtooth', vol: i === 0 ? 0.085 : 0.055, delay: i * 0.06, attack: 0.05 });
        });
        noise(0.5, { type: 'bandpass', freq: 260, q: 0.5, vol: 0.05, attack: 0.1 });
        tone(523.3, 0.5, { type: 'triangle', vol: 0.055, delay: 0.42, attack: 0.02 });
      },
      waveClear() {
        if (!ok('waveClear', 300)) return;
        chord([523.3, 659.3, 784, 1046.5, 1318.5], 0.085, { type: 'triangle', vol: 0.095, dur: 0.32 });
        noise(0.45, { type: 'highpass', freq: 4000, vol: 0.035, delay: 0.1 });
      },
      victory() {
        if (!ok('victory', 600)) return;
        const seq = [523.3, 659.3, 784, 1046.5, 1318.5, 1568];
        seq.forEach((f, i) => {
          tone(f, 0.34, { type: 'triangle', vol: 0.11, delay: i * 0.12 });
          tone(f / 2, 0.34, { type: 'sine', vol: 0.08, delay: i * 0.12 });
        });
        chord([523.3, 659.3, 784, 1046.5], 0.01, { type: 'triangle', vol: 0.1, dur: 1.1, delay: 0.75 });
        noise(0.9, { type: 'highpass', freq: 3500, vol: 0.045, delay: 0.75 });
      },
      defeat() {
        if (!ok('defeat', 600)) return;
        const seq = [392, 349.2, 293.7, 220, 164.8];
        seq.forEach((f, i) => {
          tone(f, 0.42, { type: 'sawtooth', vol: 0.075, delay: i * 0.24, attack: 0.03 });
          tone(f / 2, 0.42, { type: 'sine', vol: 0.11, delay: i * 0.24 });
        });
        tone(70, 1.0, { type: 'sine', vol: 0.22, to: 38, delay: 0.7 });
      }
    };
    return api;
  })();

  global.Sfx = Sfx;
})(window);
