/* Lair Defense — tiny procedural sound engine (no audio files needed) */
(function (global) {
  'use strict';

  const Sfx = (function () {
    let ctx = null, master = null, noiseBuffer = null;
    let muted = false;
    const lastPlayed = {};
    // Procedural dungeon soundtrack state (no external files).
    let musicGain = null, musicArpBus = null, musicTimer = null;
    let musicStep = 0, nextMusicTime = 0;
    const BGM_BPM = 84;
    const BGM_STEP = 60 / BGM_BPM / 2; // eighth notes
    const BGM_BARS = [
      { root: 73.42, fifth: 110.00, chord: [146.83, 174.61, 220.00, 293.66] }, // D minor
      { root: 58.27, fifth: 87.31,  chord: [116.54, 146.83, 174.61, 233.08] }, // Bb major
      { root: 98.00, fifth: 146.83, chord: [196.00, 233.08, 293.66, 392.00] }, // G minor
      { root: 110.00, fifth: 164.81, chord: [220.00, 277.18, 329.63, 440.00] } // A major (V)
    ];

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

    /* ---------------- retro fantasy dungeon soundtrack ---------------- */
    function initMusicGraph() {
      if (!ctx || musicGain) return;
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.72;
      musicGain.connect(master);

      // A small dungeon echo on the harp arpeggio; no external assets.
      const echo = ctx.createDelay(1);
      echo.delayTime.value = 0.34;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.24;
      const wet = ctx.createGain();
      wet.gain.value = 0.27;
      musicArpBus = ctx.createGain();
      musicArpBus.gain.value = 1;
      musicArpBus.connect(musicGain);
      musicArpBus.connect(echo);
      echo.connect(feedback);
      feedback.connect(echo);
      echo.connect(wet);
      wet.connect(musicGain);
    }

    function bgmNote(freq, when, dur, opts) {
      if (!ctx || !musicGain) return;
      const o = opts || {};
      const osc = ctx.createOscillator();
      osc.type = o.type || 'triangle';
      osc.frequency.setValueAtTime(Math.max(20, freq), when);
      if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), when + (o.glide || dur));
      if (o.detune) osc.detune.setValueAtTime(o.detune, when);
      let out = osc;
      if (o.lp) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(o.lp, when);
        filter.Q.value = o.q == null ? 0.7 : o.q;
        osc.connect(filter);
        out = filter;
      }
      const g = ctx.createGain();
      const vol = Math.max(0.0002, o.vol || 0.05);
      const attack = o.attack || 0.012;
      const hold = o.hold || 0;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(vol, when + attack);
      if (hold > 0 && when + attack + hold < when + dur - 0.05) {
        g.gain.setValueAtTime(vol, when + attack + hold);
      }
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      out.connect(g);
      g.connect(o.bus || musicGain);
      osc.start(when);
      osc.stop(when + dur + 0.05);
    }

    function bgmNoise(when, dur, opts) {
      if (!ctx || !musicGain) return;
      const o = opts || {};
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = o.type || 'bandpass';
      filter.frequency.setValueAtTime(Math.max(30, o.freq || 1200), when);
      if (o.to) filter.frequency.exponentialRampToValueAtTime(Math.max(30, o.to), when + dur);
      filter.Q.value = o.q == null ? 0.7 : o.q;
      const g = ctx.createGain();
      const vol = Math.max(0.0002, o.vol || 0.02);
      const attack = o.attack || 0.004;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(vol, when + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      src.connect(filter);
      filter.connect(g);
      g.connect(o.bus || musicGain);
      src.start(when, Math.random());
      src.stop(when + dur + 0.05);
    }

    function scheduleBgmStep(step, when) {
      const barIdx = Math.floor(step / 8) % BGM_BARS.length;
      const s = step % 8;
      const bar = BGM_BARS[barIdx];
      const barDur = BGM_STEP * 8;

      if (s === 0) {
        // Soft war-drum heartbeat and a low brass-like pad under each bar.
        bgmNote(58, when, 0.26, { type: 'sine', to: 35, vol: 0.14, attack: 0.006 });
        bgmNoise(when, 0.12, { type: 'lowpass', freq: 200, to: 70, vol: 0.032 });
        const padNotes = [bar.chord[0], bar.chord[2], bar.chord[3]];
        padNotes.forEach((f, i) => {
          bgmNote(f, when, barDur * 0.96, {
            type: 'sawtooth', lp: 760, q: 0.7, vol: 0.019,
            attack: 0.34, hold: barDur * 0.52, detune: (i - 1) * 4
          });
        });
      }

      if (s === 0 || s === 4) {
        const f = s === 0 ? bar.root : bar.fifth;
        // Warm sub + retro low-passed pulse bass on beats 1 and 3.
        bgmNote(f, when, 0.58, { type: 'triangle', vol: 0.074, attack: 0.012, hold: 0.2 });
        bgmNote(f, when, 0.44, { type: 'square', lp: 230, q: 0.8, vol: 0.032, attack: 0.01, hold: 0.12 });
        if (s === 4) bgmNote(56, when, 0.24, { type: 'sine', to: 34, vol: 0.085, attack: 0.006 });
      }

      // Plucked dungeon-harp arpeggio with an occasional high celesta glint.
      const arp = [0, 1, 2, 3, 2, 1, 2, 1];
      const note = bar.chord[arp[s]];
      bgmNote(note, when, 0.38, {
        type: 'triangle', vol: s === 0 ? 0.054 : 0.044,
        attack: 0.004, bus: musicArpBus, detune: (s % 2 ? 3 : -3)
      });
      bgmNote(note * 2, when, 0.22, {
        type: 'sine', vol: 0.014, attack: 0.004, bus: musicArpBus
      });
      if (s === 7 && barIdx % 2 === 1) {
        bgmNote(bar.chord[3] * 2, when, 0.72, {
          type: 'sine', vol: 0.022, attack: 0.006, bus: musicArpBus
        });
      }
      if (s === 2 || s === 6) {
        bgmNoise(when, 0.045, { type: 'highpass', freq: 5600, vol: 0.008 });
      }
    }

    function pumpBgm() {
      if (!ctx || !musicGain) return;
      if (nextMusicTime < ctx.currentTime - 0.35) nextMusicTime = ctx.currentTime + 0.07;
      const horizon = ctx.currentTime + 0.95;
      while (nextMusicTime < horizon) {
        scheduleBgmStep(musicStep, nextMusicTime);
        musicStep += 1;
        nextMusicTime += BGM_STEP;
      }
    }

    function startBgm() {
      if (!ctx || musicTimer) return;
      initMusicGraph();
      nextMusicTime = ctx.currentTime + 0.08;
      musicStep = 0;
      pumpBgm();
      musicTimer = setInterval(pumpBgm, 150);
    }

    function unlock() {
      init();
      startBgm();
      if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (ctx && ctx.state === 'running') pumpBgm();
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

    // A throaty summoning roar for a newly placed dragon, colored by element.
    function playRoar(type) {
      const base = type === 'fire' ? 86 : type === 'ice' ? 98 : 78;
      // Chest growl with a rising snarl and falling release.
      tone(base * 1.45, 0.16, { type: 'sawtooth', vol: 0.095, to: base * 2.15, attack: 0.04 });
      tone(base * 2.15, 0.44, { type: 'sawtooth', vol: 0.105, to: base * 0.78, attack: 0.05, delay: 0.14 });
      tone(base * 0.62, 0.72, { type: 'sine', vol: 0.16, to: base * 0.36, attack: 0.05, delay: 0.02 });
      tone(base * 1.05, 0.52, { type: 'triangle', vol: 0.07, to: base * 0.55, attack: 0.07, delay: 0.03 });
      noise(0.62, { type: 'bandpass', freq: 640, to: 240, q: 0.95, vol: 0.12, attack: 0.055 });
      noise(0.4, { type: 'lowpass', freq: 330, to: 110, vol: 0.085, attack: 0.06, delay: 0.08 });
      if (type === 'fire') {
        noise(0.22, { type: 'highpass', freq: 3300, vol: 0.035, delay: 0.15 });
        for (let i = 0; i < 3; i++) {
          noise(0.06, { type: 'bandpass', freq: 1500 + i * 500, q: 1.2, vol: 0.045, delay: 0.22 + i * 0.055 });
        }
        tone(base * 3, 0.26, { type: 'triangle', vol: 0.035, to: base * 1.4, delay: 0.14 });
      } else if (type === 'ice') {
        tone(1396.9, 0.28, { type: 'triangle', vol: 0.06, to: 2093, delay: 0.12 });
        tone(1864.7, 0.34, { type: 'sine', vol: 0.045, to: 2793, delay: 0.18 });
        noise(0.32, { type: 'highpass', freq: 4800, vol: 0.035, delay: 0.16 });
      } else {
        for (let i = 0; i < 3; i++) {
          tone(170 - i * 22, 0.16, { type: 'sine', vol: 0.05, to: 82 + i * 14, delay: 0.1 + i * 0.055 });
        }
        noise(0.25, { type: 'bandpass', freq: 500, to: 140, q: 2.1, vol: 0.055, delay: 0.12 });
      }
    }

    function playDefeat(elite) {
      if (!ok('kill', 38)) return;
      // Armored grunt/collapse, then a bright reward chime.
      tone(elite ? 152 : 214, 0.2, { type: 'sawtooth', vol: 0.056, to: elite ? 68 : 94, attack: 0.008 });
      noise(0.12, { type: 'bandpass', freq: 650, to: 200, q: 1.15, vol: 0.055 });
      clank(elite ? 620 : 520, elite ? 0.06 : 0.04, 0.01);
      tone(elite ? 1046.5 : 880, 0.07, { type: 'triangle', vol: 0.085 });
      tone(elite ? 1568 : 1318.5, 0.13, { type: 'triangle', vol: elite ? 0.09 : 0.075, delay: 0.055 });
      if (elite) tone(2093, 0.16, { type: 'triangle', vol: 0.065, delay: 0.11 });
    }

    function playEggAlarm() {
      if (!ok('eggStolen', 320)) return;
      // Urgent two-tone dungeon klaxon: three rising/falling pulses.
      for (let i = 0; i < 3; i++) {
        const d = i * 0.17;
        tone(932.3, 0.115, { type: 'triangle', vol: 0.095, delay: d, attack: 0.005 });
        tone(466.2, 0.115, { type: 'sawtooth', vol: 0.045, delay: d, attack: 0.005 });
        tone(622.3, 0.115, { type: 'triangle', vol: 0.08, delay: d + 0.085, attack: 0.005 });
        tone(155.6, 0.15, { type: 'sawtooth', vol: 0.045, delay: d, to: 124.5 });
      }
      noise(0.42, { type: 'bandpass', freq: 1700, to: 1200, q: 1.3, vol: 0.03, delay: 0.02 });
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
        if (!ok('build', 70)) return;
        playRoar(type);
      },
      roar(type) {
        if (!ok('roar', 90)) return;
        playRoar(type);
      },
      coin(value, bigJingle) {
        const force = !!bigJingle;
        if (!ok(force ? 'coinBig' : 'coin', force ? 140 : 58)) return;
        const big = force || (value || 0) >= 120;
        const base = big ? 1567.98 : 1760;
        const vol = big ? 0.1 : 0.075;
        // Bright clinking gold: quick high partials and a tiny metallic scratch.
        tone(base, 0.085, { type: 'triangle', vol, to: base * 1.004 });
        tone(base * 2.02, 0.12, { type: 'sine', vol: vol * 0.62, delay: 0.01 });
        tone(base * 1.335, 0.07, { type: 'sine', vol: vol * 0.35, delay: 0.018 });
        noise(0.035, { type: 'highpass', freq: 6200, vol: 0.038 });
        if (big) {
          tone(base * 1.25, 0.1, { type: 'triangle', vol: vol * 0.85, delay: 0.075 });
          tone(base * 1.5, 0.15, { type: 'sine', vol: vol * 0.62, delay: 0.15 });
        }
      },
      enemyHit(heavy) {
        if (!ok('enemyHit', 55)) return;
        const v = heavy ? 1 : 0.72;
        // Short armored thud + tiny grunt; throttled so splash hits never stack harshly.
        noise(0.055, { type: 'bandpass', freq: heavy ? 430 : 760, to: 210, q: 1.1, vol: 0.075 * v });
        tone(heavy ? 140 : 212, 0.085, { type: 'triangle', vol: 0.058 * v, to: heavy ? 82 : 126 });
        clank(heavy ? 305 : 470, 0.03 * v, 0.008);
      },
      enemyDefeat(elite) {
        playDefeat(elite);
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
      // --- active dragon spells ---
      meteorCast() {
        if (!ok('meteorCast', 600)) return;
        // distant heavenly rumble followed by falling whistles
        tone(68, 1.0, { type: 'sawtooth', vol: 0.11, to: 34, attack: 0.16 });
        tone(102, 0.82, { type: 'triangle', vol: 0.08, to: 48, attack: 0.14, delay: 0.05 });
        noise(1.15, { type: 'lowpass', freq: 780, to: 130, q: 0.7, vol: 0.16, attack: 0.2 });
        for (let i = 0; i < 5; i++) {
          noise(0.22, { type: 'bandpass', freq: 1500 - i * 140, to: 380, q: 1.4, vol: 0.05, delay: 0.14 + i * 0.11 });
          tone(620 - i * 70, 0.18, { type: 'triangle', vol: 0.028, to: 170, delay: 0.16 + i * 0.12 });
        }
      },
      frostNova() {
        if (!ok('frostNova', 500)) return;
        // deep freeze boom, glassy eruption and falling ice chimes
        blast(0.95, 'ice', 0);
        tone(122, 0.62, { type: 'sine', vol: 0.17, to: 46, attack: 0.008 });
        noise(0.85, { type: 'highpass', freq: 2400, to: 5600, vol: 0.085, attack: 0.025 });
        chord([1046.5, 1318.5, 1568, 2093], 0.055, { type: 'triangle', vol: 0.055, dur: 0.48, delay: 0.04 });
        for (let i = 0; i < 5; i++) {
          tone(2450 + i * 280, 0.22, { type: 'sine', vol: 0.03, to: 1180, delay: 0.09 + i * 0.05 });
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
        playDefeat(elite);
      },
      eggAlarm() {
        playEggAlarm();
      },
      eggStolen() {
        playEggAlarm();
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
