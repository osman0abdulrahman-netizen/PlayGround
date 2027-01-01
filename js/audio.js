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

    function clank(base, vol, delay) {
      const b = base || 520;
      tone(b, 0.09, { type: 'triangle', vol: (vol || 0.06), delay: delay || 0, to: b * 0.82 });
      tone(b * 1.51, 0.12, { type: 'square', vol: (vol || 0.06) * 0.32, delay: (delay || 0) + 0.004, to: b * 1.3 });
      tone(b * 2.37, 0.07, { type: 'sine', vol: (vol || 0.06) * 0.55, delay: (delay || 0) + 0.008 });
      noise(0.06, { type: 'highpass', freq: 4200, q: 0.7, vol: (vol || 0.06) * 0.45, delay: (delay || 0) + 0.003 });
    }

    // Shared explosion body: sub boom, pressure wave, crackle and debris.
    function blast(strength, kind, delay) {
      const st = Math.max(0.25, strength || 1);
      const d = delay || 0;
      const isIce = kind === 'ice';
      const isPoison = kind === 'poison';
      const isDeath = kind === 'death' || kind === 'dark';
      // low pressure boom
      tone(isIce ? 190 : 86, 0.42 * st + 0.12, { type: 'sine', vol: 0.22 * st, to: isIce ? 70 : 30, delay: d, attack: 0.004 });
      tone(isIce ? 420 : 132, 0.24 * st + 0.06, { type: 'triangle', vol: 0.1 * st, to: isIce ? 160 : 46, delay: d + 0.008 });
      // main body noise sweep
      noise(0.34 * st + 0.1, {
        type: isIce ? 'highpass' : 'lowpass',
        freq: isIce ? 5200 : 1900,
        to: isIce ? 1500 : 150,
        q: isIce ? 0.8 : 0.7,
        vol: (isIce ? 0.1 : 0.2) * st,
        delay: d
      });
      // initial crack / crunch transient
      noise(0.09, { type: 'bandpass', freq: isIce ? 2800 : 1250, to: 420, q: 1.1, vol: 0.12 * st, delay: d });
      if (isIce) {
        // twinkling shards flying apart
        for (let i = 0; i < 4; i++) {
          tone(1500 + i * 370 + Math.random() * 300, 0.14, {
            type: 'triangle', vol: 0.045 * st, to: 900 + i * 180, delay: d + 0.015 + i * 0.035
          });
        }
        noise(0.28, { type: 'highpass', freq: 5600, vol: 0.035 * st, delay: d + 0.03 });
      } else if (isPoison) {
        // bubbling hiss and wet pops
        noise(0.32, { type: 'bandpass', freq: 520, to: 180, q: 1.8, vol: 0.075 * st, delay: d + 0.015 });
        for (let i = 0; i < 4; i++) {
          tone(240 - i * 28, 0.11, { type: 'sine', vol: 0.055 * st, to: 90 + i * 12, delay: d + 0.03 + i * 0.045 });
        }
      } else {
        // fire / death debris crackle
        const sparks = isDeath ? 4 : 6;
        for (let i = 0; i < sparks; i++) {
          noise(0.05, {
            type: 'bandpass', freq: 1300 + Math.random() * 2200, q: 1.2,
            vol: 0.05 * st, delay: d + 0.04 + i * 0.032 + Math.random() * 0.02
          });
        }
        if (isDeath) clank(460 + Math.random() * 160, 0.045 * st, d + 0.04);
      }
    }

    function explosionNow(key, strength, kind) {
      if (!ok(key, 55)) return;
      blast(strength, kind, 0);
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
      // --- dragon attacks: each element has a distinct layered signature ---
      attack(type) {
        if (type === 'fire') this.shootFire();
        else if (type === 'ice') this.shootIce();
        else this.shootPoison();
      },
      shootFire() {
        if (!ok('shootFire', 50)) return;
        // ignited exhale: sharp whoosh, rolling flame body, deep thump and ember crackle
        noise(0.26, { type: 'bandpass', freq: 1500, to: 260, q: 0.6, vol: 0.2, attack: 0.004 });
        noise(0.2, { type: 'lowpass', freq: 700, to: 140, vol: 0.12, delay: 0.02 });
        tone(190, 0.24, { type: 'sine', vol: 0.17, to: 48 });
        tone(88, 0.2, { type: 'triangle', vol: 0.1, to: 42, delay: 0.015 });
        for (let i = 0; i < 3; i++) {
          noise(0.045, { type: 'highpass', freq: 3400 + i * 700, vol: 0.035, delay: 0.04 + i * 0.035 });
        }
      },
      shootIce() {
        if (!ok('shootIce', 50)) return;
        // crystalline launch: airy hiss, glassy chime cluster and falling shard tail
        noise(0.2, { type: 'highpass', freq: 2600, to: 5600, vol: 0.075, attack: 0.004 });
        tone(2050, 0.13, { type: 'triangle', vol: 0.075, to: 1120 });
        tone(2860, 0.1, { type: 'sine', vol: 0.045, to: 2040, delay: 0.018 });
        tone(1520, 0.16, { type: 'triangle', vol: 0.05, to: 860, delay: 0.035 });
        noise(0.12, { type: 'bandpass', freq: 4200, to: 2300, q: 2.4, vol: 0.05, delay: 0.03 });
        clank(1180, 0.026, 0.01);
      },
      shootPoison() {
        if (!ok('shootPoison', 65)) return;
        // wet venom spit: guttural burst, bubbling gurgle and acidic hiss
        tone(140, 0.17, { type: 'square', vol: 0.065, to: 62 });
        tone(235, 0.12, { type: 'sine', vol: 0.055, to: 105, delay: 0.03 });
        noise(0.22, { type: 'bandpass', freq: 620, to: 180, q: 1.6, vol: 0.13, attack: 0.005 });
        noise(0.16, { type: 'highpass', freq: 2300, vol: 0.035, delay: 0.045 });
        for (let i = 0; i < 2; i++) {
          tone(190 - i * 25, 0.08, { type: 'sine', vol: 0.04, to: 115 + i * 12, delay: 0.06 + i * 0.04 });
        }
      },
      // --- impacts and explosions ---
      explosion(strength, kind) {
        explosionNow('explosion:' + (kind || 'fire'), strength, kind || 'fire');
      },
      hitFire() {
        if (!ok('hitFire', 45)) return;
        blast(1.05, 'fire', 0);
        // extra bright air crack
        noise(0.12, { type: 'highpass', freq: 3600, vol: 0.06, delay: 0.01 });
        tone(260, 0.16, { type: 'triangle', vol: 0.08, to: 70, delay: 0.006 });
      },
      hitIce() {
        if (!ok('hitIce', 45)) return;
        blast(0.62, 'ice', 0);
        tone(2300, 0.1, { type: 'sine', vol: 0.045, to: 1250, delay: 0.02 });
      },
      hitPoison() {
        if (!ok('hitPoison', 65)) return;
        blast(0.62, 'poison', 0);
        tone(190, 0.14, { type: 'sine', vol: 0.07, to: 85, delay: 0.01 });
      },
      kill(elite) {
        if (!ok('kill', 38)) return;
        tone(elite ? 1046.5 : 880, 0.07, { type: 'triangle', vol: 0.085 });
        tone(elite ? 1568 : 1318.5, 0.13, { type: 'triangle', vol: elite ? 0.09 : 0.075, delay: 0.055 });
        if (elite) tone(2093, 0.16, { type: 'triangle', vol: 0.065, delay: 0.11 });
        clank(elite ? 620 : 520, elite ? 0.06 : 0.04, 0.01);
        noise(0.09, { type: 'bandpass', freq: 520, to: 180, q: 0.7, vol: 0.05 });
      },
      eggStolen() {
        if (!ok('eggStolen', 350)) return;
        tone(587, 0.17, { type: 'sawtooth', vol: 0.07, to: 440 });
        tone(440, 0.22, { type: 'sawtooth', vol: 0.075, to: 294, delay: 0.16 });
      },
      eggLost() {
        if (!ok('eggLost', 400)) return;
        blast(1.3, 'dark', 0);
        tone(120, 0.65, { type: 'sine', vol: 0.28, to: 42 });
        tone(170, 0.5, { type: 'sawtooth', vol: 0.08, to: 60, delay: 0.05 });
        noise(0.55, { type: 'lowpass', freq: 620, to: 80, vol: 0.2, delay: 0.03 });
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
      bossRoar() {
        if (!ok('bossRoar', 800)) return;
        // war horn + beast growl + approaching tremor
        tone(98, 0.95, { type: 'sawtooth', vol: 0.12, to: 72, attack: 0.08 });
        tone(146.8, 0.82, { type: 'sawtooth', vol: 0.07, to: 108, delay: 0.06, attack: 0.08 });
        tone(55, 1.15, { type: 'sine', vol: 0.25, to: 36, delay: 0.05, attack: 0.05 });
        noise(1.0, { type: 'lowpass', freq: 420, to: 130, vol: 0.16, attack: 0.12 });
        chord([196, 261.6, 392], 0.085, { type: 'triangle', vol: 0.06, dur: 0.5, delay: 0.28 });
        for (let i = 0; i < 3; i++) {
          tone(48 - i * 3, 0.3, { type: 'sine', vol: 0.13, to: 30, delay: 0.1 + i * 0.24, attack: 0.01 });
        }
      },
      bossDown() {
        if (!ok('bossDown', 500)) return;
        blast(1.9, 'fire', 0);
        tone(72, 1.25, { type: 'sine', vol: 0.3, to: 28, delay: 0.08 });
        noise(1.3, { type: 'lowpass', freq: 900, to: 70, vol: 0.2, delay: 0.1 });
        for (let i = 0; i < 5; i++) {
          noise(0.12, { type: 'bandpass', freq: 1100 - i * 140, q: 1.4, vol: 0.09, delay: 0.14 + i * 0.11 });
        }
        chord([392, 493.9, 587.3, 784, 987.8], 0.1, { type: 'triangle', vol: 0.11, dur: 0.5, delay: 0.55 });
        noise(0.8, { type: 'highpass', freq: 3200, vol: 0.05, delay: 0.55 });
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
