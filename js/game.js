/* Lair Defense — game state, combat, economy, waves, input & UI */
(function (global) {
  'use strict';

  const L = global.LAIR;
  const TT = L.TOWER_TYPES;
  const Units = global.Units;
  const Sfx = global.Sfx;
  const Art = global.Art;
  const Skills = global.Skills;
  const Progress = global.LairProgress;
  const I18n = global.I18n;
  const $ = (id) => document.getElementById(id);

  /* Localization helpers: game data stays English; display labels go through I18n. */
  function tr(key, vars) {
    if (I18n) return I18n.t(key, vars);
    let value = key;
    if (vars) value = value.replace(/\{(\w+)\}/g, function (m, name) { return vars[name] != null ? String(vars[name]) : m; });
    return value;
  }
  function esc(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function towerLabel(type) { return I18n ? I18n.towerName(type) : TT[type].name; }
  function towerShortLabel(type) { return I18n ? I18n.towerShort(type) : TT[type].short.toLowerCase(); }
  function towerTraitLabel(type, level) { return I18n ? I18n.towerTrait(type, level) : TT[type].levels[level - 1].trait; }
  function towerBlurbLabel(type) { return I18n ? I18n.towerBlurb(type) : TT[type].blurb; }
  function eggLabel(name) { return I18n ? I18n.eggName(name) : name; }
  function waveLabel(number) { return I18n ? I18n.waveName(number) : (L.WAVES[number - 1] ? L.WAVES[number - 1].name : ''); }
  function worldName(world) { return I18n ? I18n.worldName(world) : world.name; }
  function worldTagline(world) { return I18n ? I18n.worldTagline(world) : world.tagline; }
  function worldBlurb(world) { return I18n ? I18n.worldBlurb(world) : world.blurb; }
  function levelName(level) { return I18n ? I18n.levelName(level) : level.name; }
  function levelRoute(level) { return I18n ? I18n.levelRoute(level) : level.route; }
  function skillName(key) { return I18n ? I18n.skillName(key) : Skills.DEFS[key].name; }
  function skillDesc(key) { return I18n ? I18n.skillDesc(key) : Skills.DEFS[key].desc; }
  function isKu() { return !!(I18n && I18n.lang === 'ku'); }
  function enemyWho(e) {
    const raw = I18n ? I18n.enemyName(e.type) : L.ENEMY_TYPES[e.type].name;
    if (e.elite) return tr('enemy.elite', { name: isKu() ? raw : raw.toLowerCase() });
    if (!isKu()) return (/^[aeiou]/i.test(raw) ? 'An ' : 'A ') + raw.toLowerCase();
    return raw;
  }

  const TAU = Math.PI * 2;
  const SPEEDS = [1, 2, 3];
  const MAX_PARTICLES = 480;

  const SPELL_DEFS = {
    meteor: { key: 'meteor', name: 'Meteor Storm', cooldown: 26, radius: 1.6, strikeRadius: 0.95, strikes: 9, scatter: 0.95 },
    frost: { key: 'frost', name: 'Frost Nova', cooldown: 30, freeze: 3 }
  };

  const state = {
    phase: 'menu', paused: false, speed: 1, booted: false,
    levelId: null, level: null, newlyUnlocked: null, nextLevelId: null, spawnRoute: 0,
    layoutKey: null, layout: null, board: null,
    tile: 48, ox: 0, oy: 0, boardW: 0, boardH: 0, cssW: 1, cssH: 1, dpr: 1,
    time: 0, gold: L.STARTING_GOLD, goldEarned: 0, kills: 0, wavesCleared: 0, eggsLost: 0,
    legacyEarned: 0, legacyBanked: false,
    wave: 1, waveActive: false, schedule: [], waveTotal: 0, waveResolved: 0, spawnIndex: 0, waveElapsed: 0,
    enemies: [], towers: [], towerByCell: new Map(), projectiles: [], particles: [], floats: [], eggs: [],
    buildType: null, selectedTower: null, hoverCell: null,
    spellCooldowns: { meteor: 0, frost: 0 }, spellTargeting: null, meteorStrikes: [], frostFlash: 0,
    shake: 0, dangerFlash: 0, overTimer: 0
  };

  const el = {};
  const ui = {
    gold: null, wave: null, dotsKey: null, pipsKey: null, waveBtnKey: null, progress: null,
    cardsKey: null, panelKey: null, panelAfford: null, noteKey: null, cursor: null,
    levelKey: null, themeKey: null
  };

  let canvas, ctx;
  let uid = 1;
  let lastFrame = 0;
  let toastTimer = 0, bannerTimer = 0, goldBumpTimer = 0;

  /* ------------------------------------------------------------------ */
  /* Small helpers                                                       */
  /* ------------------------------------------------------------------ */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const cellKey = (c, r) => c + ',' + r;
  const rand = (a, b) => a + Math.random() * (b - a);

  function angleLerp(current, target, t) {
    let d = (target - current) % TAU;
    if (d > Math.PI) d -= TAU;
    if (d < -Math.PI) d += TAU;
    return current + d * t;
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
    return arr;
  }

  /* ------------------------------------------------------------------ */
  /* DOM shortcuts                                                       */
  /* ------------------------------------------------------------------ */
  function cacheElements() {
    canvas = $('game');
    ctx = canvas.getContext('2d');
    el.stage = $('stage');
    el.toast = $('toast');
    el.banner = $('banner');
    el.bannerKicker = $('banner-kicker');
    el.bannerTitle = $('banner-title');
    el.towerPanel = $('tower-panel');
    el.tpClose = $('tp-close');
    el.tpPortrait = $('tp-portrait');
    el.tpName = $('tp-name');
    el.tpLevel = $('tp-level');
    el.tpDesc = $('tp-desc');
    el.tpLabels = [$('tp-stat1-label'), $('tp-stat2-label'), $('tp-stat3-label')];
    el.tpValues = [$('tp-stat1-value'), $('tp-stat2-value'), $('tp-stat3-value')];
    el.tpUpgrade = $('tp-upgrade');
    el.tpUpgradeLabel = $('tp-upgrade-label');
    el.tpUpgradeCost = $('tp-upgrade-cost');
    el.tpSell = $('tp-sell');
    el.tpSellValue = $('tp-sell-value');
    el.waveBtn = $('wave-btn');
    el.waveBtnTitle = $('wave-btn-title');
    el.waveBtnSub = $('wave-btn-sub');
    el.waveProgress = $('wave-progress');
    el.towerCards = Array.from(document.querySelectorAll('.tower-card'));
    el.dockNote = $('dock-note-text');
    el.introOverlay = $('intro-overlay');
    el.startBtn = $('start-btn');
    el.pauseOverlay = $('pause-overlay');
    el.resumeBtn = $('resume-btn');
    el.restartBtn = $('restart-btn');
    el.resultOverlay = $('result-overlay');
    el.resultCard = $('result-card');
    el.resultEmblem = $('result-emblem');
    el.resultKicker = $('result-kicker');
    el.resultTitle = $('result-title');
    el.resultSub = $('result-sub');
    el.resultWaves = $('result-waves');
    el.resultKills = $('result-kills');
    el.resultGold = $('result-gold');
    el.resultEggs = $('result-eggs');
    el.resultBtn = $('result-btn');
    el.goldValue = $('gold-value');
    el.waveValue = $('wave-value');
    el.waveDots = $('wave-dots');
    el.eggPips = Array.from(document.querySelectorAll('#egg-pips .egg-pip'));
    el.eggsValue = $('eggs-value');
    el.statGold = $('stat-gold');
    el.speedBtn = $('speed-btn');
    el.speedLabel = $('speed-label');
    el.pauseBtn = $('pause-btn');
    el.soundBtn = $('sound-btn');
    el.langBtn = $('lang-btn');
    el.langBtns = Array.from(document.querySelectorAll('.lang-toggle'));
    el.skillsBtn = $('skills-btn');
    el.introSkillsBtn = $('intro-skills-btn');
    el.introBookBtn = $('intro-book-btn');
    el.bookOverlay = $('book-overlay');
    el.bookClose = $('book-close');
    el.bookGrid = $('book-grid');
    el.bookDetail = $('book-detail');
    el.bookIllustration = $('book-illustration');
    el.bookEnemyName = $('book-enemy-name');
    el.bookEnemyDesc = $('book-enemy-desc');
    el.bookEnemyAbility = $('book-enemy-ability');
    el.pauseSkillsBtn = $('pause-skills-btn');
    el.resultSkillsBtn = $('result-skills-btn');
    el.resultLegacy = $('result-legacy');
    el.skillsOverlay = $('skills-overlay');
    el.skillsClose = $('skills-close');
    el.skillsLegacyGold = $('skills-legacy-gold');
    el.skillsWallet = el.skillsLegacyGold ? el.skillsLegacyGold.closest('.skills-wallet') : null;
    el.skillGrid = $('skill-grid');
    el.skillTiles = Array.from(document.querySelectorAll('.skill-tile'));
    el.skillDetail = $('skill-detail');
    el.skillDetailIcon = $('skill-detail-icon');
    el.skillDetailKicker = $('skill-detail-kicker');
    el.skillDetailName = $('skill-detail-name');
    el.skillDetailDesc = $('skill-detail-desc');
    el.skillCurrentStats = $('skill-current-stats');
    el.skillNextStats = $('skill-next-stats');
    el.skillNextCard = $('skill-next-card');
    el.skillUpgradeBtn = $('skill-upgrade-btn');
    el.skillUpgradeLabel = $('skill-upgrade-label');
    el.skillUpgradeCost = $('skill-upgrade-cost');
    el.skillUpgradeNote = $('skill-upgrade-note');
    el.spellBar = $('spell-bar');
    el.spellMeteor = $('spell-meteor');
    el.spellFrost = $('spell-frost');
    el.spellMeteorStatus = $('spell-meteor-status');
    el.spellFrostStatus = $('spell-frost-status');
    el.spellMeteorTimer = $('spell-meteor-timer');
    el.spellFrostTimer = $('spell-frost-timer');
    el.spellMeteorCd = $('spell-meteor-cd');
    el.spellFrostCd = $('spell-frost-cd');
    el.hudLevel = $('hud-level');
    el.hudLevelCode = $('hud-level-code');
    el.hudLevelName = $('hud-level-name');
    el.mapBtn = $('map-btn');
    el.mapOverlay = $('map-overlay');
    el.mapWorlds = $('map-worlds');
    el.mapProgressCount = $('map-progress-count');
    el.mapClose = $('map-close');
    el.pauseMapBtn = $('pause-map-btn');
    el.resultMapBtn = $('result-map-btn');
    el.resultUnlock = $('result-unlock');
  }

  /* ------------------------------------------------------------------ */
  /* Layout, board & canvas sizing                                       */
  /* ------------------------------------------------------------------ */
  function pickLayoutKey(w, h) {
    const winW = window.innerWidth || w;
    const winH = window.innerHeight || h;
    const portrait = winW <= 900 ? winH > winW : (w / Math.max(1, h) < 0.8);
    return (winW <= 700 || portrait) ? 'mobile' : 'desktop';
  }

  function fitBoard() {
    const layout = state.layout;
    if (!layout) return;
    const pad = state.layoutKey === 'mobile' ? 5 : 20;
    const availW = Math.max(40, state.cssW - pad * 2);
    const availH = Math.max(40, state.cssH - pad * 2);
    const tile = Math.max(12, Math.min(availW / layout.cols, availH / layout.rows));
    state.tile = Math.floor(tile * 100) / 100;
    state.boardW = state.tile * layout.cols;
    state.boardH = state.tile * layout.rows;
    state.ox = Math.round((state.cssW - state.boardW) / 2);
    state.oy = Math.round((state.cssH - state.boardH) / 2);
  }

  function applyLayout(key) {
    state.layoutKey = key;
    state.level = L.getLevel(state.levelId);
    state.layout = L.createLayout(key, state.levelId);
    state.board = Art.buildBoard(state.layout);
    state.towerByCell = new Map();
    state.hoverCell = null;
    fitBoard();
  }

  function handleResize() {
    if (!el.stage) return;
    const rect = el.stage.getBoundingClientRect();
    const cssW = Math.max(1, Math.round(rect.width));
    const cssH = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const changed = cssW !== state.cssW || cssH !== state.cssH || dpr !== state.dpr;
    state.cssW = cssW; state.cssH = cssH; state.dpr = dpr;
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    const key = pickLayoutKey(cssW, cssH);
    if (!state.layout || key !== state.layoutKey) {
      applyLayout(key);
      if (state.phase === 'playing') {
        const active = state.towers.length > 0 || state.waveActive || state.wavesCleared > 0;
        resetRun('playing');
        if (active) showToast(tr('toast.reshaped'), 'info', 2600);
      } else if (state.phase === 'menu') {
        resetRun('menu');
      } else {
        // Keep the result overlay on screen while the board behind it is rebuilt.
        state.enemies = []; state.towers = []; state.projectiles = []; state.particles = []; state.floats = [];
        state.towerByCell = new Map(); state.selectedTower = null; state.buildType = null;
        state.eggs = makeEggs();
        ui.pipsKey = null; ui.panelKey = null;
      }
    } else if (changed) {
      fitBoard();
    }
  }

  function makeEggs() {
    return state.layout.eggs.map((p, i) => ({
      id: i, homeX: p.x, homeY: p.y, x: p.x, y: p.y, state: 'nest', carrier: null,
      pal: L.EGG_PALETTES[i], fromX: 0, fromY: 0, rt: 0, rdur: 1
    }));
  }

  /* ------------------------------------------------------------------ */
  /* Run state                                                           */
  /* ------------------------------------------------------------------ */
  function resetRun(phase) {
    clearTimeout(state.overTimer); state.overTimer = 0;
    clearTimeout(bannerTimer); clearTimeout(toastTimer);
    state.phase = phase;
    state.paused = false;
    state.speed = 1;
    state.gold = Skills ? Skills.getStartingGold() : L.STARTING_GOLD;
    state.goldEarned = 0; state.kills = 0; state.wavesCleared = 0; state.eggsLost = 0;
    state.legacyEarned = 0; state.legacyBanked = false;
    state.newlyUnlocked = null; state.nextLevelId = null; state.spawnRoute = 0;
    state.level = L.getLevel(state.levelId);
    state.wave = 1; state.waveActive = false; state.schedule = [];
    state.waveTotal = 0; state.waveResolved = 0; state.spawnIndex = 0; state.waveElapsed = 0;
    state.enemies = []; state.towers = []; state.towerByCell = new Map();
    state.projectiles = []; state.particles = []; state.floats = [];
    state.buildType = null; state.selectedTower = null; state.hoverCell = null;
    state.spellCooldowns = { meteor: 0, frost: 0 };
    state.spellTargeting = null;
    state.meteorStrikes = [];
    state.frostFlash = 0;
    state.shake = 0; state.dangerFlash = 0;
    state.eggs = makeEggs();
    el.towerPanel.hidden = true;
    el.pauseOverlay.hidden = true;
    el.resultOverlay.hidden = true;
    el.banner.classList.remove('show');
    el.toast.classList.remove('show');
    el.pauseBtn.classList.remove('active');
    el.pauseBtn.setAttribute('aria-pressed', 'false');
    el.pauseBtn.setAttribute('aria-label', tr('hud.pauseAria'));
    ui.gold = null; ui.wave = null; ui.dotsKey = null; ui.pipsKey = null; ui.waveBtnKey = null;
    ui.progress = null; ui.panelKey = null; ui.panelAfford = null; ui.noteKey = null; ui.cardsKey = null;
    ui.levelKey = null; ui.themeKey = null;
    syncHud(true);
  }

  function startRun(silent) {
    el.introOverlay.hidden = true;
    if (el.mapOverlay) el.mapOverlay.hidden = true;
    mapUi.open = false;
    resetRun('playing');
    if (!silent) {
      const level = L.getLevel(state.levelId);
      showToast(tr('toast.levelStart', { id: level.id, name: levelName(level) }), 'info', 4200);
    }
    if (canvas && canvas.focus) canvas.focus({ preventScroll: true });
  }

  function startLevel(id, silent) {
    const level = L.getLevel(id);
    if (!level) return false;
    if (Progress && !Progress.isUnlocked(level.id)) {
      deny(tr('deny.locked', { id: level.id }));
      return false;
    }
    const changed = state.levelId !== level.id;
    state.levelId = level.id;
    state.level = level;
    if (Progress) Progress.setLastPlayed(level.id);
    if (changed || !state.layout) {
      const key = state.layoutKey || pickLayoutKey(state.cssW || window.innerWidth, state.cssH || window.innerHeight);
      applyLayout(key);
    }
    startRun(silent);
    return true;
  }

  /* ------------------------------------------------------------------ */
  /* Waves & enemies                                                     */
  /* ------------------------------------------------------------------ */
  function startWave() {
    if (state.phase !== 'playing' || state.paused || state.waveActive) return;
    if (state.wave > L.TOTAL_WAVES) return;
    Sfx.unlock();
    state.schedule = L.buildWaveSchedule(state.wave);
    state.waveTotal = state.schedule.length;
    state.waveResolved = 0;
    state.spawnIndex = 0;
    state.waveElapsed = 0;
    state.waveActive = true;
    state.buildType = null;
    state.spawnRoute = 0;
    showBanner(tr('banner.waveOf', { wave: state.wave, total: L.TOTAL_WAVES }), waveLabel(state.wave), '', 2100);
    Sfx.waveStart();
    syncHud(true);
  }

  function layoutPaths() {
    const layout = state.layout;
    return layout && layout.paths && layout.paths.length ? layout.paths : [layout];
  }

  function enemyPath(e) {
    const paths = layoutPaths();
    return paths[e.route || 0] || state.layout;
  }

  function spawnEnemy(type, elite, wave, boss) {
    const def = L.ENEMY_TYPES[type];
    const isBoss = !!(boss || def.boss);
    const levelScale = state.level && state.level.hpScale ? state.level.hpScale : 1;
    const hpMul = L.hpMultiplier(wave) * levelScale * (elite ? (L.ELITE_HP || 3.2) : 1);
    const maxHp = Math.round(def.hp * hpMul);
    const paths = layoutPaths();
    let route = 0;
    if (paths.length > 1) {
      route = isBoss ? 0 : (state.spawnRoute % paths.length);
      state.spawnRoute += 1;
    }
    const path = paths[route] || state.layout;
    const p = path.pointAt(0, isBoss ? 0 : rand(-0.22, 0.22));
    const e = {
      id: uid++, type, elite, boss: isBoss, route, radius: def.radius * (elite ? 1.2 : 1),
      hp: maxHp, maxHp, baseSpeed: def.speed, speedJitter: isBoss ? 1 : 0.96 + Math.random() * 0.08,
      reward: Math.round(def.reward * (elite ? 3 : 1)),
      slowResist: Math.min(0.85, def.slowResist + (elite ? 0.2 : 0)),
      poisonResist: Math.min(0.85, def.poisonResist + (elite ? 0.15 : 0)),
      dist: 0, dir: 1, x: p.x, y: p.y, angle: p.angle, age: 0, walk: Math.random() * 6,
      slowT: 0, slowAmt: 0, poisonT: 0, poisonDps: 0, hitFlash: 0, freezeT: 0,
      fireImmune: !!def.fireImmune, poisonImmune: !!def.poisonImmune,
      stealth: !!def.stealth, stealthT: 0,
      stealthWait: def.stealth ? 2.2 + Math.random() * 1.8 : 0,
      regenPct: def.regenPct || 0, regenFxT: 0.3, blockFxT: 0,
      carrying: null, waiting: false, dead: false, escaped: false,
      lane: isBoss ? 0 : rand(-0.34, 0.34)
    };
    state.enemies.push(e);
    if (isBoss) {
      state.shake = Math.min(0.75, state.shake + 0.5);
      fxSmoke(e.x, e.y, '#ff8a4c', 0.46, 12, 1.3, 0.8);
      fxRing(e.x, e.y, '#ffd36c', 0.38, 0.75, 0.075);
      fxRing(e.x, e.y, '#ff6a4a', 0.24, 0.55, 0.06);
      fxEmbers(e.x, e.y, '#ffb35c', 14, 2.4, 0.65);
      showBanner(tr('banner.giantKing'), tr('banner.giantKingSub'), 'danger', 2600);
      if (Sfx.bossRoar) Sfx.bossRoar();
    } else {
      fxSmoke(e.x, e.y, '#7f5ad6', e.elite ? 0.3 : 0.2, elite ? 5 : 3, 0.6, 0.45);
      if (elite) fxRing(e.x, e.y, '#ffd36c', 0.28, 0.45, 0.05);
    }
  }

  function updateWave(dt) {
    if (!state.waveActive) return;
    state.waveElapsed += dt;
    const sch = state.schedule;
    while (state.spawnIndex < sch.length && state.waveElapsed >= sch[state.spawnIndex].t) {
      const ev = sch[state.spawnIndex++];
      spawnEnemy(ev.type, ev.elite, state.wave, ev.boss);
    }
  }

  function updateEnemies(dt) {
    const layout = state.layout;
    for (const e of state.enemies) {
      if (e.dead || e.escaped) continue;
      const path = enemyPath(e);
      e.age += dt;
      if (e.blockFxT > 0) e.blockFxT = Math.max(0, e.blockFxT - dt);
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt * 4.5);
      if (e.slowT > 0) {
        e.slowT -= dt;
        if (e.slowT <= 0) { e.slowT = 0; e.slowAmt = 0; }
      }
      if (e.poisonT > 0) {
        e.poisonT -= dt;
        damageEnemy(e, e.poisonDps * dt, 'poison');
        if (e.dead) continue;
      }
      if (e.freezeT > 0) {
        e.freezeT = Math.max(0, e.freezeT - dt);
        continue;
      }

      /* Thief stealth: every few seconds slip out of sight for exactly 2 seconds. */
      if (e.stealth) {
        if (e.stealthT > 0) {
          e.stealthT = Math.max(0, e.stealthT - dt);
        } else {
          e.stealthWait -= dt;
          if (e.stealthWait <= 0) {
            e.stealthT = 2.0;
            e.stealthWait = 4.6 + Math.random() * 1.4;
            fxSmoke(e.x, e.y, '#8d86ff', 0.17, 3, 0.55, 0.4);
          }
        }
      }

      let sp = e.baseSpeed * e.speedJitter * (e.carrying ? (L.CARRY_SPEED || 0.8) : 1);
      if (e.slowT > 0) sp *= (1 - e.slowAmt);
      let moving = false;

      if (e.waiting) {
        tryPickupEgg(e);
      } else if (e.carrying) {
        e.dist -= sp * dt;
        moving = true;
        if (e.dist <= 0) {
          e.dist = 0;
          e.escaped = true;
          moving = false;
          loseEgg(e);
        }
      } else {
        e.dist += sp * dt;
        moving = true;
        if (e.dist >= path.total) {
          e.dist = path.total;
          e.waiting = true;
          moving = false;
          tryPickupEgg(e);
        }
      }
      if (e.dead || e.escaped) continue;

      if (moving) e.walk += sp * dt * 8.6;

      if (e.waiting && !e.carrying) {
        const back = 0.12 + (e.id % 5) * 0.22;
        const p = path.pointAt(Math.max(0, path.total - back), e.lane * 0.6);
        e.x = p.x; e.y = p.y;
        const want = Math.atan2(layout.nest.y - e.y, layout.nest.x - e.x);
        e.angle = angleLerp(e.angle, want, 1 - Math.exp(-9 * dt));
      } else {
        const p = path.pointAt(e.dist, e.lane * (e.carrying ? 0.35 : 0.85));
        e.x = p.x; e.y = p.y; e.dir = e.carrying ? -1 : 1;
        const want = p.angle + (e.carrying ? Math.PI : 0);
        e.angle = angleLerp(e.angle, want, 1 - Math.exp(-16 * dt));
      }

      /* Priest regeneration: heals itself continuously while walking the path. */
      if (moving && e.regenPct > 0 && e.hp < e.maxHp) {
        e.hp = Math.min(e.maxHp, e.hp + e.maxHp * e.regenPct * dt);
        e.regenFxT -= dt;
        if (e.regenFxT <= 0) {
          e.regenFxT = 0.42;
          fxStars(e.x, e.y - 0.12, '#8ef0a8', 2, 0.55, 0.4);
          addFloat(e.x + rand(-0.06, 0.06), e.y - 0.36, '+', '#9dffb0', 0.22, 0.5);
        }
      }
    }
  }

  function tryPickupEgg(e) {
    if (e.carrying || e.dead) return;
    let best = null, bd = Infinity;
    for (const g of state.eggs) {
      if (g.state !== 'nest') continue;
      const d = (g.x - e.x) * (g.x - e.x) + (g.y - e.y) * (g.y - e.y);
      if (d < bd) { bd = d; best = g; }
    }
    if (!best) return;
    best.state = 'carried';
    best.carrier = e;
    e.carrying = best;
    e.waiting = false;
    e.dir = -1;
    const path = enemyPath(e);
    e.angle = path.posAt(path.total).angle + Math.PI;
    Sfx.eggAlarm ? Sfx.eggAlarm() : Sfx.eggStolen();
    state.dangerFlash = Math.min(1, state.dangerFlash + 0.6);
    state.shake = Math.min(0.6, state.shake + 0.22);
    showToast(tr('egg.seized', { who: enemyWho(e), egg: eggLabel(best.pal.name) }), 'danger', 2900);
    fxRing(e.x, e.y - 0.2, '#ffd36c', 0.26, 0.5, 0.055);
    fxStars(e.x, e.y - 0.3, best.pal.glow, 5, 1.1, 0.5);
  }

  function releaseEgg(e) {
    const egg = e.carrying;
    if (!egg) return;
    e.carrying = null;
    egg.carrier = null;
    if (egg.state !== 'carried') return;
    egg.state = 'returning';
    egg.fromX = e.x; egg.fromY = e.y - 0.3;
    egg.x = egg.fromX; egg.y = egg.fromY;
    egg.rt = 0;
    egg.rdur = 0.95 + Math.min(0.55, Math.hypot(egg.homeX - egg.fromX, egg.homeY - egg.fromY) * 0.055);
    Sfx.eggReturn();
    showToast(tr('egg.flyingHome', { egg: eggLabel(egg.pal.name) }), 'gold', 1800);
    fxRing(e.x, e.y - 0.2, egg.pal.glow, 0.28, 0.42, 0.055);
  }

  function loseEgg(e) {
    const egg = e.carrying;
    if (!egg) return;
    e.carrying = null;
    egg.carrier = null;
    egg.state = 'lost';
    egg.x = -999; egg.y = -999;
    state.eggsLost += 1;
    state.dangerFlash = 1;
    state.shake = Math.min(0.75, state.shake + 0.55);
    Sfx.eggLost();
    addFloat(egg.homeX, egg.homeY - 0.5, tr('egg.lost', { egg: eggLabel(egg.pal.name) }), '#ff8b97', 0.42, 1.6);
    fxStars(egg.homeX, egg.homeY, egg.pal.mid, 10, 1.9, 0.85);
    showToast(tr('egg.throughGate', { egg: eggLabel(egg.pal.name), remaining: state.eggs.length - state.eggsLost }), 'danger', 3000);
    if (state.eggsLost >= state.eggs.length) endRun(false);
  }

  function updateEggs(dt) {
    const t = state.time;
    for (const egg of state.eggs) {
      if (egg.state !== 'returning') continue;
      egg.rt += dt;
      const k = clamp(egg.rt / egg.rdur, 0, 1);
      const ease = k * k * (3 - 2 * k);
      egg.x = lerp(egg.fromX, egg.homeX, ease);
      egg.y = lerp(egg.fromY, egg.homeY, ease) - Math.sin(k * Math.PI) * 0.8;
      if (Math.random() < dt * 30) {
        state.particles.push({ type: 'star', x: egg.x + rand(-0.1, 0.1), y: egg.y + rand(-0.1, 0.1), vx: rand(-0.2, 0.2), vy: rand(0.1, 0.4), color: egg.pal.glow, size: rand(0.05, 0.11), rot: rand(0, TAU), vr: rand(-3, 3), life: 0.45, maxLife: 0.45 });
      }
      if (k >= 1) {
        egg.state = 'nest';
        egg.x = egg.homeX; egg.y = egg.homeY;
        Sfx.eggHome();
        addFloat(egg.homeX, egg.homeY - 0.45, tr('egg.recovered', { egg: eggLabel(egg.pal.name) }), '#ffe08a', 0.32, 1.15);
        fxRing(egg.homeX, egg.homeY, egg.pal.glow, 0.2, 0.5, 0.05);
        fxStars(egg.homeX, egg.homeY - 0.1, egg.pal.glow, 6, 1.2, 0.6);
      }
    }
  }

  function enemyBlockedFeedback(e, key, color) {
    if (e.blockFxT > 0) return;
    e.blockFxT = 0.55;
    addFloat(e.x, e.y - 0.36, tr(key), color, 0.2, 0.68);
  }

  function damageEnemy(e, amount, kind) {
    if (e.dead) return;
    if (e.stealthT > 0) { enemyBlockedFeedback(e, 'enemy.evaded', '#c3b8ff'); return; }
    if (kind === 'fire' && e.fireImmune) { enemyBlockedFeedback(e, 'enemy.fireImmune', '#ffb347'); return; }
    if (kind === 'poison' && e.poisonImmune) { enemyBlockedFeedback(e, 'enemy.poisonImmune', '#a8ff6c'); return; }
    e.hp -= amount;
    if (kind === 'fire') e.hitFlash = Math.max(e.hitFlash, 0.16);
    else if (kind !== 'poison') e.hitFlash = Math.max(e.hitFlash, 0.05);
    if (e.hp <= 0) { killEnemy(e); return; }
    if (kind !== 'poison' && Sfx.enemyHit) Sfx.enemyHit(e.elite || e.boss);
  }

  function killEnemy(e) {
    if (e.dead) return;
    e.dead = true;
    releaseEgg(e);
    state.kills += 1;
    if (state.waveActive) state.waveResolved += 1;
    const reward = e.reward;
    state.gold += reward;
    state.goldEarned += reward;
    bumpGold();
    if (Sfx.coin) Sfx.coin(reward);
    const boss = !!e.boss;
    addFloat(e.x, e.y - (boss ? 0.85 : 0.42), '+' + reward, '#ffd36c', boss ? 0.58 : e.elite ? 0.42 : 0.33, boss ? 1.3 : 0.85);
    const typeColors = { peasant: '#d7b57a', thief: '#8e9cff', warrior: '#e8c27a', archer: '#9fe3a8', hunter: '#f0a35a', mage: '#c5a4ff', priest: '#f6e6b0', crusader: '#bcd7ff', templar: '#ffb07a', blackguard: '#b28cff', boss: '#ffb347' };
    const color = typeColors[e.type] || '#e8c27a';
    fxSmoke(e.x, e.y - 0.05, color, boss ? 0.5 : e.elite ? 0.32 : 0.22, boss ? 14 : e.elite ? 7 : 4, boss ? 1.4 : 0.8, boss ? 0.85 : 0.5);
    fxStars(e.x, e.y - 0.1, boss ? '#ffd36c' : e.elite ? '#ffd36c' : color, boss ? 18 : e.elite ? 9 : 4, boss ? 2.2 : 1.3, boss ? 0.8 : 0.55);
    if (boss) {
      fxRing(e.x, e.y - 0.05, '#ffd36c', 0.3, 0.65, 0.085);
      fxRing(e.x, e.y - 0.05, '#ff6a4a', 0.2, 0.45, 0.06);
      fxEmbers(e.x, e.y - 0.05, '#ffb35c', 20, 2.8, 0.75);
      showToast(tr('toast.giantFallen'), 'gold', 2400);
      addFloat(e.x, e.y - 1.25, tr('float.giantSlain'), '#ffe9a3', 0.46, 1.4);
    } else if (e.elite) {
      fxRing(e.x, e.y - 0.05, '#ffd36c', 0.2, 0.36, 0.06);
      fxEmbers(e.x, e.y - 0.05, '#ffb35c', 7, 2.0, 0.45);
    }
    state.shake = Math.min(boss ? 0.8 : 0.4, state.shake + (boss ? 0.45 : e.elite ? 0.16 : 0.03));
    Sfx.explosion(boss ? 1.7 : e.elite ? 0.95 : 0.5, boss ? 'fire' : e.elite ? 'fire' : 'death');
    if (boss && Sfx.bossDown) Sfx.bossDown();
    else if (Sfx.enemyDefeat) Sfx.enemyDefeat(e.elite);
    else Sfx.kill(e.elite);
  }

  function cleanupEnemies() {
    if (!state.enemies.length) return;
    let w = 0;
    for (let i = 0; i < state.enemies.length; i++) {
      const e = state.enemies[i];
      if (!e.dead && !e.escaped) state.enemies[w++] = e;
    }
    if (w !== state.enemies.length) state.enemies.length = w;
  }

  /* ------------------------------------------------------------------ */
  /* Towers                                                              */
  /* ------------------------------------------------------------------ */
  let statsCache = new Map();
  let statsCacheVersion = -1;
  function towerStats(t) {
    const base = TT[t.type].levels[t.level - 1];
    if (!Skills) return base;
    const version = Skills.version;
    if (version !== statsCacheVersion) { statsCache = new Map(); statsCacheVersion = version; }
    const key = t.type + ':' + t.level;
    const cached = statsCache.get(key);
    if (cached) return cached;
    const fx = Skills.getEffects();
    let scaled;
    if (t.type === 'fire') {
      scaled = Object.assign({}, base, {
        dmg: Math.round(base.dmg * fx.fireDmg),
        splash: Math.round(base.splash * fx.fireSplash * 100) / 100
      });
    } else if (t.type === 'ice') {
      scaled = Object.assign({}, base, {
        slow: Math.min(0.9, Math.round(base.slow * fx.iceSlow * 1000) / 1000),
        slowDur: Math.round(base.slowDur * fx.iceDuration * 100) / 100
      });
    } else {
      scaled = Object.assign({}, base, {
        dmg: Math.round(base.dmg * fx.poisonDmg),
        dps: Math.round(base.dps * fx.poisonDmg * 10) / 10,
        cd: Math.round((base.cd / fx.poisonRate) * 1000) / 1000
      });
    }
    statsCache.set(key, scaled);
    return scaled;
  }
  const towerAt = (c, r) => state.towerByCell.get(cellKey(c, r)) || null;

  function placeTower(cell, type) {
    const def = TT[type];
    if (!def) return false;
    if (towerAt(cell.c, cell.r)) return false;
    if (!state.layout.buildable.has(cellKey(cell.c, cell.r))) { deny(tr('deny.runeOnly')); return false; }
    if (state.gold < def.cost) { deny(tr('deny.notEnoughTower', { dragon: towerLabel(type), cost: def.cost })); return false; }
    state.gold -= def.cost;
    const t = {
      id: uid++, type, c: cell.c, r: cell.r, x: cell.c + 0.5, y: cell.r + 0.5,
      level: 1, cooldown: 0.25, angle: -Math.PI / 2 + rand(-0.3, 0.3), aim: -Math.PI / 2,
      recoil: 0, phase: rand(0, TAU), invested: def.cost, flash: 0, aimTarget: null
    };
    state.towers.push(t);
    state.towerByCell.set(cellKey(cell.c, cell.r), t);
    Sfx.build(type);
    state.shake = Math.min(0.3, state.shake + 0.06);
    fxRing(t.x, t.y, def.color, 0.28, 0.45, 0.06);
    fxStars(t.x, t.y - 0.15, def.glow, 7, 1.3, 0.55);
    fxSmoke(t.x, t.y, def.color, 0.22, 5, 0.8, 0.45);
    syncHud(true);
    return true;
  }

  function removeTower(t) {
    const idx = state.towers.indexOf(t);
    if (idx >= 0) state.towers.splice(idx, 1);
    if (state.towerByCell.get(cellKey(t.c, t.r)) === t) state.towerByCell.delete(cellKey(t.c, t.r));
    if (state.selectedTower === t) deselectTower();
  }

  function upgradeSelected() {
    const t = state.selectedTower;
    if (!t || state.phase !== 'playing') return;
    const def = TT[t.type];
    const lvl = def.levels[t.level - 1];
    if (!lvl || t.level >= def.levels.length) { deny(tr('deny.maxLevel')); return; }
    const cost = lvl.upgradeCost;
    if (state.gold < cost) { deny(tr('deny.upgradeGold', { cost: cost })); return; }
    state.gold -= cost;
    t.invested += cost;
    t.level += 1;
    Sfx.upgrade();
    addFloat(t.x, t.y - 0.62, tr('float.level', { level: t.level }), def.glow, 0.38, 1.05);
    fxRing(t.x, t.y, def.color, 0.34, 0.5, 0.065);
    fxRing(t.x, t.y, '#ffe08a', 0.2, 0.6, 0.045);
    fxStars(t.x, t.y - 0.2, def.glow, 10, 1.7, 0.65);
    fxEmbers(t.x, t.y - 0.1, def.glow, 6, 1.4, 0.55);
    syncHud(true);
  }

  function sellSelected() {
    const t = state.selectedTower;
    if (!t || state.phase !== 'playing') return;
    const refund = Math.floor(t.invested * L.SELL_REFUND);
    const def = TT[t.type];
    state.gold += refund;
    addFloat(t.x, t.y - 0.45, tr('float.goldGain', { amount: refund }), '#ffd36c', 0.34, 0.95);
    fxSmoke(t.x, t.y, def.color, 0.26, 7, 0.9, 0.5);
    fxStars(t.x, t.y - 0.1, '#ffd36c', 5, 1.0, 0.5);
    removeTower(t);
    Sfx.sell();
    if (Sfx.coin) Sfx.coin(refund, true);
    state.selectedTower = null;
    el.towerPanel.hidden = true;
    syncHud(true);
  }

  function findTarget(t, range) {
    let best = null, bestScore = -Infinity;
    const reach = range + 0.18;
    for (const e of state.enemies) {
      if (e.dead || e.escaped) continue;
      if (e.stealthT > 0) continue;
      if (t.type === 'fire' && e.fireImmune) continue;
      if (t.type === 'poison' && e.poisonImmune) continue;
      const dx = e.x - t.x, dy = e.y - t.y;
      if (dx * dx + dy * dy > reach * reach) continue;
      let score;
      if (e.carrying) score = 10000 - e.dist * 20;
      else if (e.waiting) score = 5000;
      else score = e.dist * 10;
      if (e.elite) score += 3;
      if (score > bestScore) { bestScore = score; best = e; }
    }
    return best;
  }

  function fireTower(t, target) {
    const def = TT[t.type];
    const s = towerStats(t);
    const ang = Math.atan2(target.y - t.y - 0.05, target.x - t.x);
    t.angle = ang;
    t.recoil = 0.001;
    const dist = 0.33 + t.level * 0.025;
    const p = {
      id: uid++, type: t.type, level: t.level,
      x: t.x + Math.cos(ang) * dist, y: t.y + Math.sin(ang) * dist - 0.08,
      tx: target.x, ty: target.y, targetRef: target, angle: ang, age: 0,
      dmg: s.dmg, splash: 0, slow: 0, slowDur: 0, dps: 0, dur: 0, spread: 0, speed: 8.5
    };
    if (t.type === 'fire') {
      p.speed = 8.8; p.splash = s.splash;
      fxSmoke(p.x, p.y, '#ffb04d', 0.15, 2, 0.7, 0.3);
      Sfx.shootFire();
    } else if (t.type === 'ice') {
      p.speed = 11.5; p.slow = s.slow; p.slowDur = s.slowDur;
      p.splash = t.level >= 3 ? 0.85 : 0;
      fxShards(p.x, p.y, '#c8f3ff', 2, 1.2, 0.3);
      Sfx.shootIce();
    } else {
      p.speed = 8.2; p.dps = s.dps; p.dur = s.dur; p.spread = s.spread || 0;
      fxBubbles(p.x, p.y, '#b6ff6a', 2, 0.5, 0.35);
      Sfx.shootPoison();
    }
    state.projectiles.push(p);
    return def;
  }

  function updateTowers(dt) {
    for (const t of state.towers) {
      if (t.recoil > 0) { t.recoil += dt / 0.24; if (t.recoil >= 1) t.recoil = 0; }
      const s = towerStats(t);
      const target = findTarget(t, s.range);
      t.aimTarget = target;
      if (target) {
        const want = Math.atan2(target.y - t.y - 0.05, target.x - t.x);
        t.angle = angleLerp(t.angle, want, 1 - Math.exp(-11 * dt));
      }
      t.cooldown -= dt;
      if (t.cooldown <= 0) {
        if (target) {
          fireTower(t, target);
          t.cooldown = s.cd;
        } else {
          t.cooldown = 0.05;
        }
      }
    }
  }

  function updateTowerFx(dt) {
    for (const t of state.towers) {
      if (t.recoil > 0) { t.recoil += dt / 0.24; if (t.recoil >= 1) t.recoil = 0; }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Projectiles                                                         */
  /* ------------------------------------------------------------------ */
  function applySlow(e, slow, dur) {
    if (e.dead || e.stealthT > 0) return;
    const eff = slow * (1 - e.slowResist);
    if (eff <= 0) return;
    if (e.slowT <= 0 || eff >= e.slowAmt) e.slowAmt = eff;
    e.slowT = Math.max(e.slowT, dur);
  }

  function applyPoison(e, dps, dur) {
    if (e.dead || e.stealthT > 0) return;
    if (e.poisonImmune) { enemyBlockedFeedback(e, 'enemy.poisonImmune', '#a8ff6c'); return; }
    const eff = dps * (1 - e.poisonResist);
    if (e.poisonT <= 0) e.poisonDps = eff;
    else e.poisonDps = Math.max(e.poisonDps, eff);
    e.poisonT = Math.max(e.poisonT, dur);
  }

  function resolveProjectile(p) {
    if (p.type === 'fire') {
      const radius = p.splash + 0.14;
      const ix = p.x, iy = p.y;
      for (const e of state.enemies) {
        if (e.dead || e.escaped) continue;
        const dx = e.x - ix, dy = e.y - iy;
        const rr = radius + e.radius * 0.6;
        if (dx * dx + dy * dy <= rr * rr) damageEnemy(e, p.dmg, 'fire');
      }
      fxRing(ix, iy, '#ffb347', 0.2 + p.splash * 0.95, 0.34, 0.07);
      fxSmoke(ix, iy, '#ff9a4d', 0.17 + p.splash * 0.38, 5, 0.9, 0.45);
      fxEmbers(ix, iy, '#ffd36c', 7, 2.1, 0.4);
      fxStars(ix, iy, '#fff0c0', 4, 1.6, 0.26);
      state.shake = Math.min(0.5, state.shake + 0.045);
      Sfx.hitFire();
    } else if (p.type === 'ice') {
      const e = p.targetRef;
      if (e && !e.dead) {
        damageEnemy(e, p.dmg, 'ice');
        applySlow(e, p.slow, p.slowDur);
      }
      if (p.splash > 0) {
        const ox = e && !e.dead ? e.x : p.x, oy = e && !e.dead ? e.y : p.y;
        for (const o of state.enemies) {
          if (o === e || o.dead || o.escaped) continue;
          const dx = o.x - ox, dy = o.y - oy;
          const rr = p.splash + o.radius * 0.5;
          if (dx * dx + dy * dy <= rr * rr) {
            damageEnemy(o, p.dmg * 0.4, 'ice');
            applySlow(o, p.slow * 0.6, p.slowDur * 0.7);
            fxShards(o.x, o.y - 0.1, '#c8f3ff', 3, 1.0, 0.35);
          }
        }
      }
      fxShards(p.x, p.y, '#aeeaff', 6, 1.8, 0.45);
      fxRing(p.x, p.y, '#7fdcff', 0.19, 0.28, 0.045);
      fxStars(p.x, p.y, '#e6fbff', 4, 1.4, 0.3);
      Sfx.hitIce();
    } else {
      const e = p.targetRef;
      if (e && !e.dead) {
        damageEnemy(e, p.dmg, 'poison');
        applyPoison(e, p.dps, p.dur);
        if (p.spread > 0) {
          const near = [];
          for (const o of state.enemies) {
            if (o === e || o.dead || o.escaped) continue;
            const dx = o.x - e.x, dy = o.y - e.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 1.7 * 1.7) near.push({ o, d2 });
          }
          near.sort((a, b) => a.d2 - b.d2);
          const n = Math.min(p.spread, near.length);
          for (let i = 0; i < n; i++) {
            const o = near[i].o;
            damageEnemy(o, p.dmg * 0.5, 'poison');
            applyPoison(o, p.dps * 0.6, p.dur * 0.8);
            fxBubbles(o.x, o.y - 0.15, '#b6ff6a', 3, 0.6, 0.5);
          }
        }
      }
      fxBubbles(p.x, p.y, '#b6ff6a', 5, 0.85, 0.55);
      fxSmoke(p.x, p.y, '#8fdc54', 0.15, 3, 0.6, 0.4);
      fxSmoke(p.x, p.y, '#d9ff8a', 0.11, 2, 0.55, 0.32);
      Sfx.hitPoison();
    }
  }

  function updateProjectiles(dt) {
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      p.age += dt;
      let remove = false;
      if (p.targetRef && !p.targetRef.dead && !p.targetRef.escaped) {
        p.tx = p.targetRef.x; p.ty = p.targetRef.y;
      }
      const dx = p.tx - p.x, dy = p.ty - p.y;
      const d = Math.hypot(dx, dy);
      const step = p.speed * dt;
      if (d <= step + 0.05) {
        if (p.type !== 'fire' && p.targetRef && !p.targetRef.dead && !p.targetRef.escaped) {
          p.x = p.targetRef.x; p.y = p.targetRef.y - 0.08;
        }
        if (d > 1e-4) p.angle = Math.atan2(dy, dx);
        resolveProjectile(p);
        remove = true;
      } else {
        p.x += (dx / d) * step;
        p.y += (dy / d) * step;
        p.angle = Math.atan2(dy, dx);
      }
      if (!remove) {
        // elemental trails streaming behind each projectile
        if (p.type === 'fire') {
          if (Math.random() < dt * 46) {
            const l = 0.2 + Math.random() * 0.16;
            pushParticle({
              type: 'smoke', x: p.x + rand(-0.04, 0.04), y: p.y + rand(-0.04, 0.04),
              vx: -Math.cos(p.angle) * 0.32 + rand(-0.1, 0.1), vy: -Math.sin(p.angle) * 0.32 + rand(-0.1, 0.1) - 0.1,
              color: Math.random() < 0.5 ? '#ff9a3c' : '#ffcf6a', size: 0.07 + Math.random() * 0.05,
              life: l, maxLife: l, drag: 1.6, grow: 0.24
            });
          }
          if (Math.random() < dt * 24) {
            const l = 0.24 + Math.random() * 0.14;
            pushParticle({
              type: 'ember', x: p.x, y: p.y,
              vx: -Math.cos(p.angle) * 0.75 + rand(-0.3, 0.3), vy: -Math.sin(p.angle) * 0.75 + rand(-0.3, 0.3) - 0.1,
              color: '#ffd36c', size: 0.018 + Math.random() * 0.01, life: l, maxLife: l, drag: 1.4, gravity: 0.2
            });
          }
        } else if (p.type === 'ice') {
          if (Math.random() < dt * 42) {
            const l = 0.24 + Math.random() * 0.18;
            pushParticle({
              type: 'star', x: p.x + rand(-0.04, 0.04), y: p.y + rand(-0.04, 0.04),
              vx: -Math.cos(p.angle) * 0.22 + rand(-0.08, 0.08), vy: -Math.sin(p.angle) * 0.22 + rand(-0.08, 0.08),
              color: Math.random() < 0.5 ? '#d9f9ff' : '#7fdcff', size: rand(0.025, 0.045),
              rot: rand(0, TAU), vr: rand(-4, 4), life: l, maxLife: l, drag: 1.6
            });
          }
        } else {
          if (Math.random() < dt * 30) {
            const l = 0.28 + Math.random() * 0.18;
            pushParticle({
              type: 'bubble', x: p.x + rand(-0.05, 0.05), y: p.y + rand(-0.05, 0.05),
              vx: -Math.cos(p.angle) * 0.2 + rand(-0.12, 0.12), vy: -Math.sin(p.angle) * 0.2 + rand(-0.12, 0.12),
              color: '#b6ff6a', size: rand(0.026, 0.048), life: l, maxLife: l, drag: 1.1, gravity: -0.25, width: 0.02
            });
          }
          if (Math.random() < dt * 16) {
            const l = 0.3 + Math.random() * 0.12;
            pushParticle({
              type: 'smoke', x: p.x, y: p.y, vx: -Math.cos(p.angle) * 0.15, vy: -Math.sin(p.angle) * 0.15,
              color: '#8fdc54', size: 0.06, life: l, maxLife: l, drag: 1.4, grow: 0.2
            });
          }
        }
      }
      if (p.age > 4) remove = true;
      if (remove) state.projectiles.splice(i, 1);
    }
  }

  function checkWaveDone() {
    if (state.phase !== 'playing' || !state.waveActive) return;
    if (state.spawnIndex < state.schedule.length || state.enemies.length > 0) return;
    completeWave();
  }

  function completeWave() {
    state.waveActive = false;
    const cleared = state.wave;
    state.wavesCleared = Math.max(state.wavesCleared, cleared);
    if (cleared >= L.TOTAL_WAVES) {
      endRun(true);
      return;
    }
    const bonus = L.waveClearBonus(cleared);
    state.gold += bonus;
    state.goldEarned += bonus;
    bumpGold();
    if (Sfx.coin) Sfx.coin(bonus, true);
    addFloat(state.layout.nest.x - 0.1, state.layout.nest.y - 1.35, tr('float.waveClear', { bonus: bonus }), '#ffe08a', 0.36, 1.35);
    showBanner(tr('banner.waveSurvived', { wave: cleared }), tr('banner.lairHolds'), 'victory', 1800);
    Sfx.waveClear();
    state.wave = cleared + 1;
    syncHud(true);
  }

  /* ------------------------------------------------------------------ */
  /* Active dragon spells                                                */
  /* ------------------------------------------------------------------ */
  function meteorDamage() {
    return Math.round(95 + 68 * (state.wave - 1));
  }

  function triggerSpell(kind) {
    if (state.phase !== 'playing' || state.paused) return false;
    if (kind === 'frost') {
      Sfx.unlock();
      return castFrostNova();
    }
    if (kind !== 'meteor') return false;
    Sfx.unlock();
    if ((state.spellCooldowns.meteor || 0) > 0) {
      Sfx.error();
      showToast(tr('toast.meteorCooling', { secs: Math.ceil(state.spellCooldowns.meteor) }), 'danger', 1500);
      return false;
    }
    if (state.spellTargeting === 'meteor') {
      state.spellTargeting = null;
      Sfx.click();
      syncHud(true);
      return false;
    }
    state.spellTargeting = 'meteor';
    state.buildType = null;
    deselectTower();
    Sfx.select();
    showToast(tr('toast.meteorTap'), 'info', 1800);
    syncHud(true);
    return true;
  }

  function castMeteor(x, y) {
    if (state.phase !== 'playing' || state.paused) return false;
    if ((state.spellCooldowns.meteor || 0) > 0) { Sfx.error(); return false; }
    const def = SPELL_DEFS.meteor;
    const layout = state.layout;
    if (!layout) return false;
    state.spellCooldowns.meteor = def.cooldown;
    state.spellTargeting = null;
    state.buildType = null;
    const dmg = meteorDamage();
    for (let i = 0; i < def.strikes; i++) {
      const ang = rand(0, TAU);
      const rad = Math.sqrt(Math.random()) * def.scatter;
      const tx = clamp(x + Math.cos(ang) * rad, 0.3, layout.cols - 0.3);
      const ty = clamp(y + Math.sin(ang) * rad, 0.3, layout.rows - 0.3);
      const delay = 0.16 + i * 0.082 + rand(0, 0.075);
      state.meteorStrikes.push({
        x: tx, y: ty, delay, total: delay,
        startX: tx + rand(-1.5, 1.5), startY: ty - rand(5.4, 7.4),
        radius: def.strikeRadius, dmg, seed: rand(0, 10)
      });
    }
    addFloat(x, Math.max(0.45, y - 0.55), tr('float.meteor'), '#ffb347', 0.36, 1.15);
    state.shake = Math.min(0.6, state.shake + 0.08);
    Sfx.meteorCast();
    showToast(tr('toast.meteorCast'), 'info', 1400);
    syncHud(true);
    return true;
  }

  function castFrostNova() {
    if (state.phase !== 'playing' || state.paused) return false;
    if ((state.spellCooldowns.frost || 0) > 0) {
      Sfx.error();
      showToast(tr('toast.frostCooling', { secs: Math.ceil(state.spellCooldowns.frost) }), 'danger', 1500);
      return false;
    }
    const def = SPELL_DEFS.frost;
    let count = 0;
    for (const e of state.enemies) {
      if (e.dead || e.escaped) continue;
      e.freezeT = Math.max(e.freezeT || 0, def.freeze);
      fxShards(e.x, e.y - 0.12, '#c8f3ff', 4, 1.25, 0.42);
      if (count < 12) fxRing(e.x, e.y, '#8fe6ff', 0.24 + e.radius * 0.5, 0.36, 0.045);
      count++;
    }
    if (count === 0) {
      Sfx.error();
      showToast(tr('toast.frostNoTargets'), 'danger', 1500);
      return false;
    }
    state.spellCooldowns.frost = def.cooldown;
    state.spellTargeting = null;
    state.frostFlash = 1;
    state.shake = Math.min(0.55, state.shake + 0.16);
    Sfx.frostNova();
    showToast(tr(count === 1 ? 'toast.frostCast.one' : 'toast.frostCast.other', { count: count, secs: def.freeze }), 'ice', 1900);
    syncHud(true);
    return true;
  }

  function impactMeteor(s) {
    for (const e of state.enemies) {
      if (e.dead || e.escaped) continue;
      const dx = e.x - s.x, dy = e.y - s.y;
      const rr = s.radius + e.radius * 0.6;
      if (dx * dx + dy * dy <= rr * rr) damageEnemy(e, s.dmg, 'fire');
    }
    fxRing(s.x, s.y, '#ffd36c', s.radius * 0.72, 0.42, 0.085);
    fxRing(s.x, s.y, '#ff7a3c', s.radius * 1.04, 0.36, 0.06);
    fxSmoke(s.x, s.y, '#ff9a4d', 0.3, 7, 1.1, 0.55);
    fxEmbers(s.x, s.y, '#ffd36c', 9, 2.4, 0.55);
    fxStars(s.x, s.y, '#fff0c0', 5, 2.0, 0.3);
    state.shake = Math.min(0.85, state.shake + 0.13);
    Sfx.explosion(0.82, 'fire');
  }

  function updateSpells(dt) {
    const cds = state.spellCooldowns;
    if (cds.meteor > 0) cds.meteor = Math.max(0, cds.meteor - dt);
    if (cds.frost > 0) cds.frost = Math.max(0, cds.frost - dt);
    if (!state.meteorStrikes.length) return;
    for (let i = state.meteorStrikes.length - 1; i >= 0; i--) {
      const s = state.meteorStrikes[i];
      s.delay -= dt;
      if (s.delay <= 0) {
        impactMeteor(s);
        state.meteorStrikes.splice(i, 1);
      }
    }
  }

  function drawSpellGroundFx(c, time) {
    if (state.phase !== 'playing') return;
    if (state.spellTargeting === 'meteor' && state.hoverCell) {
      const def = SPELL_DEFS.meteor;
      const gx = state.hoverCell.c + 0.5, gy = state.hoverCell.r + 0.5;
      c.save();
      c.strokeStyle = 'rgba(255,180,80,' + (0.66 + 0.24 * Math.sin(time * 7)) + ')';
      c.lineWidth = 0.055;
      c.setLineDash([0.18, 0.12]);
      c.lineDashOffset = -time * 0.7;
      c.beginPath(); c.arc(gx, gy, def.radius, 0, TAU); c.stroke();
      c.setLineDash([]);
      c.beginPath(); c.arc(gx, gy, 0.24, 0, TAU); c.stroke();
      c.beginPath();
      c.moveTo(gx - 0.38, gy); c.lineTo(gx + 0.38, gy);
      c.moveTo(gx, gy - 0.38); c.lineTo(gx, gy + 0.38);
      c.stroke();
      c.restore();
    }
    for (const s of state.meteorStrikes) {
      const p = clamp(1 - s.delay / s.total, 0, 1);
      c.save();
      c.globalAlpha = 0.25 + p * 0.58;
      c.strokeStyle = '#ff8a3c';
      c.lineWidth = 0.055;
      c.setLineDash([0.16, 0.11]);
      c.lineDashOffset = time * 1.3;
      c.beginPath(); c.arc(s.x, s.y, s.radius, 0, TAU); c.stroke();
      c.setLineDash([]);
      c.globalAlpha = 0.1 + p * 0.4;
      c.fillStyle = '#ff6a2c';
      c.beginPath(); c.arc(s.x, s.y, s.radius * (0.3 + p * 0.7), 0, TAU); c.fill();
      c.restore();
    }
  }

  function drawMeteors(c, time) {
    if (!state.meteorStrikes.length) return;
    for (const s of state.meteorStrikes) {
      const p = clamp(1 - s.delay / s.total, 0, 1);
      const e = p * p;
      const x = lerp(s.startX, s.x, e);
      const y = lerp(s.startY, s.y, e);
      const dx = s.x - s.startX, dy = s.y - s.startY;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i = 5; i >= 1; i--) {
        const k = i * (0.16 + e * 0.1);
        const tx = x - ux * k, ty = y - uy * k;
        const r = 0.14 + (1 - i / 5) * 0.16;
        const g = c.createRadialGradient(tx, ty, 0, tx, ty, r);
        g.addColorStop(0, 'rgba(255,196,96,0.78)');
        g.addColorStop(0.5, 'rgba(255,110,40,0.42)');
        g.addColorStop(1, 'rgba(255,60,20,0)');
        c.fillStyle = g;
        c.beginPath(); c.arc(tx, ty, r, 0, TAU); c.fill();
      }
      const core = 0.25 + Math.sin(time * 31 + s.seed) * 0.03;
      const g = c.createRadialGradient(x, y, 0, x, y, core * 2.2);
      g.addColorStop(0, '#fff7d0');
      g.addColorStop(0.34, '#ffd36c');
      g.addColorStop(0.68, '#ff7a2c');
      g.addColorStop(1, 'rgba(255,70,20,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, core * 2.2, 0, TAU); c.fill();
      c.restore();
    }
  }

  function updateSpellButton(kind, btn, statusEl, timerEl, cdEl) {
    if (!btn) return;
    const def = SPELL_DEFS[kind];
    const cd = Math.max(0, state.spellCooldowns[kind] || 0);
    const cooling = cd > 0.001;
    const targeting = kind === 'meteor' && state.spellTargeting === 'meteor';
    btn.classList.toggle('cooling', cooling);
    btn.classList.toggle('ready', !cooling);
    btn.classList.toggle('targeting', targeting);
    btn.disabled = cooling || state.paused || state.phase !== 'playing';
    if (cdEl) {
      const pct = cooling ? Math.round((cd / def.cooldown) * 1000) / 10 : 0;
      const key = String(pct);
      if (cdEl.dataset.pct !== key) {
        cdEl.dataset.pct = key;
        cdEl.style.setProperty('--cd', key);
      }
    }
    const secs = cooling ? Math.ceil(cd) : 0;
    const timerText = cooling ? tr('timer.secs', { n: secs }) : '';
    if (timerEl && timerEl.textContent !== timerText) timerEl.textContent = timerText;
    let status;
    if (cooling) status = tr('spell.recharging');
    else if (targeting) status = tr('spell.targeting');
    else status = tr('spell.ready');
    if (statusEl && statusEl.textContent !== status) statusEl.textContent = status;
    const name = tr('spell.' + kind + '.name');
    const label = cooling ? tr('spell.aria.cooling', { name: name, secs: secs })
      : targeting ? tr('spell.aria.targeting', { name: name })
      : tr('spell.aria.ready', { name: name });
    if (btn.getAttribute('aria-label') !== label) {
      btn.setAttribute('aria-label', label);
      btn.title = cooling
        ? tr('spell.title.cooling', { name: name, key: kind === 'meteor' ? 'Q' : 'E', secs: secs })
        : tr('spell.' + kind + '.titleReady');
    }
  }

  function syncSpellUi() {
    if (!el.spellBar) return;
    const show = state.phase === 'playing';
    if (el.spellBar.hidden === show) el.spellBar.hidden = !show;
    if (!show) return;
    updateSpellButton('meteor', el.spellMeteor, el.spellMeteorStatus, el.spellMeteorTimer, el.spellMeteorCd);
    updateSpellButton('frost', el.spellFrost, el.spellFrostStatus, el.spellFrostTimer, el.spellFrostCd);
  }

  /* ------------------------------------------------------------------ */
  /* Effects: particles & floating texts                                 */
  /* ------------------------------------------------------------------ */
  function pushParticle(p) {
    state.particles.push(p);
    if (state.particles.length > MAX_PARTICLES) state.particles.splice(0, state.particles.length - MAX_PARTICLES);
  }

  function fxRing(x, y, color, size, life, width) {
    const l = life || 0.4;
    pushParticle({ type: 'ring', x, y, vx: 0, vy: 0, color, size: size || 0.25, life: l, maxLife: l, width: width || 0.05, expand: 1.5 + (size || 0.25) * 1.4 });
  }

  function fxSmoke(x, y, color, size, count, speed, life) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU), s = rand(0.25, 1) * (speed || 0.8);
      const l = (life || 0.5) * rand(0.7, 1.15);
      pushParticle({ type: 'smoke', x: x + rand(-0.05, 0.05), y: y + rand(-0.05, 0.05), vx: Math.cos(a) * s * 0.5, vy: Math.sin(a) * s * 0.5 - 0.22, color, size: (size || 0.2) * rand(0.75, 1.25), life: l, maxLife: l, drag: 2.2, grow: (size || 0.2) * 0.8 });
    }
  }

  function fxEmbers(x, y, color, count, speed, life) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU), s = rand(0.35, 1) * (speed || 1.5);
      const l = (life || 0.45) * rand(0.6, 1.1);
      pushParticle({ type: 'ember', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.25, color, size: rand(0.022, 0.04), life: l, maxLife: l, drag: 1.8, gravity: 0.9 });
    }
  }

  function fxShards(x, y, color, count, speed, life) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU), s = rand(0.35, 1) * (speed || 1.6);
      const l = (life || 0.45) * rand(0.6, 1.1);
      pushParticle({ type: 'shard', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.2, color, size: rand(0.035, 0.065), rot: rand(0, TAU), vr: rand(-9, 9), life: l, maxLife: l, drag: 1.7, gravity: 2.2 });
    }
  }

  function fxStars(x, y, color, count, speed, life) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU), s = rand(0.3, 1) * (speed || 1.2);
      const l = (life || 0.55) * rand(0.65, 1.1);
      pushParticle({ type: 'star', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.25, color, size: rand(0.05, 0.1), rot: rand(0, TAU), vr: rand(-5, 5), life: l, maxLife: l, drag: 2.0, gravity: 0.5 });
    }
  }

  function fxBubbles(x, y, color, count, speed, life) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, TAU), s = rand(0.2, 1) * (speed || 0.7);
      const l = (life || 0.55) * rand(0.65, 1.1);
      pushParticle({ type: 'bubble', x: x + rand(-0.08, 0.08), y: y + rand(-0.08, 0.08), vx: Math.cos(a) * s * 0.6, vy: Math.sin(a) * s * 0.5 - 0.35, color, size: rand(0.028, 0.06), life: l, maxLife: l, drag: 1.0, gravity: -0.5, width: 0.024 });
    }
  }

  function fxConfetti(x, y, count) {
    const colors = ['#ffd36c', '#ff7a55', '#7fe4ff', '#b78bff', '#8ff0a8', '#fff0c2'];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + rand(-1.15, 1.15), s = rand(0.8, 2.4);
      const l = rand(0.9, 1.6);
      pushParticle({ type: 'confetti', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color: colors[i % colors.length], size: rand(0.03, 0.055), rot: rand(0, TAU), vr: rand(-8, 8), life: l, maxLife: l, drag: 1.0, gravity: 2.4 });
    }
  }

  function updateParticles(dt) {
    const list = state.particles;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.life -= dt;
      if (p.life <= 0) { list[i] = list[list.length - 1]; list.pop(); continue; }
      p.x += (p.vx || 0) * dt;
      p.y += (p.vy || 0) * dt;
      if (p.gravity) p.vy += p.gravity * dt;
      if (p.drag) { const f = Math.exp(-p.drag * dt); p.vx *= f; if (p.type === 'ember') p.vy *= f; }
      if (p.vr) p.rot = (p.rot || 0) + p.vr * dt;
      if (p.grow) p.size += p.grow * dt;
      if (p.expand) p.size += p.expand * dt;
    }
  }

  function addFloat(x, y, text, color, size, life) {
    const l = life || 0.9;
    state.floats.push({ x, y, text, color, size: size || 0.34, life: l, maxLife: l, vy: -0.55 });
    if (state.floats.length > 48) state.floats.shift();
  }

  function updateFloats(dt) {
    const list = state.floats;
    for (let i = list.length - 1; i >= 0; i--) {
      const f = list[i];
      f.life -= dt;
      if (f.life <= 0) { list.splice(i, 1); continue; }
      f.y += f.vy * dt;
      f.vy *= Math.exp(-1.5 * dt);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Simulation                                                          */
  /* ------------------------------------------------------------------ */
  function simulate(dt, live) {
    state.time += dt;
    updateEggs(dt);
    updateParticles(dt);
    updateFloats(dt);
    if (!live) { updateTowerFx(dt); return; }
    updateWave(dt);
    updateEnemies(dt);
    if (state.phase === 'playing') updateSpells(dt);
    cleanupEnemies();
    if (state.phase !== 'playing') return;
    updateTowers(dt);
    updateProjectiles(dt);
    cleanupEnemies();
    checkWaveDone();
    state.shake = Math.max(0, state.shake - dt * 1.9);
    state.dangerFlash = Math.max(0, state.dangerFlash - dt * 1.15);
    state.frostFlash = Math.max(0, state.frostFlash - dt * 1.35);
  }

  /* ------------------------------------------------------------------ */
  /* End states                                                          */
  /* ------------------------------------------------------------------ */
  const EMBLEM_WIN = '<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="emWinBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2b52"/><stop offset="1" stop-color="#1c1028"/></linearGradient><linearGradient id="emWinEgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c2"/><stop offset=".45" stop-color="#ffc15a"/><stop offset="1" stop-color="#c75c1f"/></linearGradient></defs><path d="M48 6 84 19v27c0 21-15 35-36 44C27 81 12 67 12 46V19z" fill="url(#emWinBg)" stroke="#ffd77a" stroke-width="3"/><path d="M29 40l6-20 13 10 13-10 6 20-8 5H37z" fill="#ffd25e" stroke="#5a2c0a" stroke-width="2.6" stroke-linejoin="round"/><path d="M48 39c11 0 19 10 19 22 0 12-9 20-19 20s-19-8-19-20c0-12 8-22 19-22z" fill="url(#emWinEgg)" stroke="#3a1320" stroke-width="2.6"/><path d="M39 55c2.6-1.8 5.2-1.8 8 0M57 55c-2.6-1.8-5.2-1.8-8 0" fill="none" stroke="#3a1320" stroke-width="2.4" stroke-linecap="round"/><path d="M42 68c4 3 8 3 12 0" fill="none" stroke="#3a1320" stroke-width="2.2" stroke-linecap="round"/><circle cx="30" cy="24" r="2.6" fill="#fff2c9" opacity=".7"/><circle cx="67" cy="28" r="1.8" fill="#fff2c9" opacity=".55"/></svg>';
  const EMBLEM_LOSE = '<svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="emLoseEgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4258"/><stop offset=".5" stop-color="#4a2238"/><stop offset="1" stop-color="#22101f"/></linearGradient></defs><path d="M48 12c18 0 30 19 30 37 0 19-13 31-30 31S18 68 18 49c0-18 12-37 30-37z" fill="url(#emLoseEgg)" stroke="#1c0d18" stroke-width="3"/><path d="M49 13l-7 19 11 8-9 14 10 9-5 18" fill="none" stroke="#150912" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M35 34l-8-6M62 48l10-5M38 66l-8 7" fill="none" stroke="#150912" stroke-width="2.4" stroke-linecap="round"/><path d="M22 78 74 24" stroke="#ff5b68" stroke-width="4.5" stroke-linecap="round" opacity=".85"/><circle cx="34" cy="24" r="2.4" fill="#ffc9d2" opacity=".5"/></svg>';

  function endRun(won) {
    if (state.phase !== 'playing') return;
    state.phase = won ? 'won' : 'lost';
    state.waveActive = false;
    state.paused = false;
    state.buildType = null;
    state.spellTargeting = null;
    state.meteorStrikes.length = 0;
    deselectTower();
    if (!state.legacyBanked) {
      state.legacyBanked = true;
      state.legacyEarned = Skills ? Skills.addBattleGold(state.goldEarned) : 0;
    }
    state.projectiles.length = 0;
    clearTimeout(state.overTimer);
    state.newlyUnlocked = null;
    state.nextLevelId = null;
    if (won) {
      if (Progress) {
        const res = Progress.completeLevel(state.levelId);
        state.newlyUnlocked = res.newlyUnlocked;
        state.nextLevelId = res.nextId;
      }
      Sfx.victory();
      showBanner(tr('banner.victory'), tr('banner.lairHolds'), 'victory', 1600);
      const nest = state.layout.nest;
      fxConfetti(nest.x, nest.y - 0.4, 36);
      fxStars(nest.x, nest.y - 0.3, '#ffe08a', 14, 2.4, 1.0);
    } else {
      Sfx.defeat();
      showBanner(tr('banner.defeat'), tr('banner.eggsGone'), 'danger', 1600);
    }
    state.overTimer = setTimeout(showResult, won ? 1300 : 1050);
    syncHud(true);
  }

  function showResult() {
    const won = state.phase === 'won';
    const level = L.getLevel(state.levelId);
    const nextLevel = state.nextLevelId ? L.getLevel(state.nextLevelId) : null;
    el.resultCard.classList.toggle('defeat', !won);
    el.resultEmblem.innerHTML = won ? EMBLEM_WIN : EMBLEM_LOSE;
    const lname = levelName(level);
    el.resultKicker.textContent = tr('result.kicker', { result: tr(won ? 'result.victory' : 'result.defeat'), id: level.id });
    el.resultTitle.textContent = tr(won ? 'result.winTitle' : 'result.loseTitle');
    el.resultSub.textContent = tr(won ? 'result.winSub' : 'result.loseSub', { level: lname });
    el.resultWaves.textContent = (won ? L.TOTAL_WAVES : state.wavesCleared) + ' / ' + L.TOTAL_WAVES;
    el.resultKills.textContent = String(state.kills);
    el.resultGold.textContent = String(Math.round(state.goldEarned));
    el.resultEggs.textContent = (state.eggs.length - state.eggsLost) + ' / ' + state.eggs.length;
    if (el.resultLegacy) el.resultLegacy.textContent = '+' + (state.legacyEarned || 0);
    if (el.resultUnlock) {
      if (won && state.newlyUnlocked) {
        const unlocked = L.getLevel(state.newlyUnlocked);
        el.resultUnlock.textContent = tr('result.newUnlock', { id: unlocked.id, name: levelName(unlocked) });
        el.resultUnlock.hidden = false;
        el.resultUnlock.classList.add('new');
      } else if (won && nextLevel) {
        el.resultUnlock.textContent = tr('result.nextLevel', { id: nextLevel.id, name: levelName(nextLevel) });
        el.resultUnlock.hidden = false;
        el.resultUnlock.classList.remove('new');
      } else if (won) {
        el.resultUnlock.textContent = tr('result.allCleared');
        el.resultUnlock.hidden = false;
        el.resultUnlock.classList.remove('new');
      } else {
        el.resultUnlock.hidden = true;
        el.resultUnlock.textContent = '';
        el.resultUnlock.classList.remove('new');
      }
    }
    const nextPlayable = won && nextLevel && (!Progress || Progress.isUnlocked(nextLevel.id));
    el.resultBtn.textContent = tr(nextPlayable ? 'result.next' : 'result.playAgain');
    el.resultBtn.dataset.action = nextPlayable ? 'next' : 'again';
    renderSkills();
    el.resultOverlay.hidden = false;
    if (el.resultBtn && el.resultBtn.focus) el.resultBtn.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */
  function render() {
    const c = ctx;
    const W = state.cssW, H = state.cssH, dpr = state.dpr, time = state.time;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);

    const theme = (state.layout && state.layout.theme) || 'stone';
    const bgStops = theme === 'ice' ? ['#102a44', '#071522', '#030912']
      : theme === 'lava' ? ['#2c130f', '#160807', '#050203']
      : ['#171128', '#0b0815', '#04030a'];
    const bg = c.createRadialGradient(W * 0.5, H * 0.44, Math.min(W, H) * 0.08, W * 0.5, H * 0.5, Math.max(W, H) * 0.76);
    bg.addColorStop(0, bgStops[0]);
    bg.addColorStop(0.55, bgStops[1]);
    bg.addColorStop(1, bgStops[2]);
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);

    const layout = state.layout;
    if (!layout || !state.board) return;

    let shx = 0, shy = 0;
    if (state.shake > 0.005) {
      const amp = state.shake * Math.min(13, state.tile * 0.22);
      shx = (Math.random() - 0.5) * 2 * amp;
      shy = (Math.random() - 0.5) * 2 * amp;
    }

    c.save();
    c.translate(state.ox + shx, state.oy + shy);
    c.scale(state.tile, state.tile);

    // static dungeon board
    c.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in c) c.imageSmoothingQuality = 'high';
    c.drawImage(state.board.canvas, 0, 0, layout.cols, layout.rows);

    // animated lava fissures & glowing nest aura
    if (state.board.lavaCracks && Art.drawLavaCracks) Art.drawLavaCracks(c, state.board.lavaCracks, time);
    if (Art.drawNestAura) Art.drawNestAura(c, layout, time);

    // animated torch flames
    const torches = state.board.torches;
    for (let i = 0; i < torches.length; i++) {
      const tc = torches[i];
      Units.drawFlame(c, tc.x, tc.y + 0.02, tc.size * 0.62, time, tc.phase);
    }

    // build tiles + ghost preview
    if (state.buildType && state.phase === 'playing') {
      const def = TT[state.buildType];
      const canAfford = state.gold >= def.cost;
      for (const cell of layout.buildableList) {
        if (state.towerByCell.has(cellKey(cell.c, cell.r))) continue;
        const hovered = !!state.hoverCell && state.hoverCell.c === cell.c && state.hoverCell.r === cell.r;
        Units.drawBuildTile(c, cell, def.color, time, hovered, canAfford);
      }
      const hc = state.hoverCell;
      if (hc && layout.buildable.has(cellKey(hc.c, hc.r)) && !towerAt(hc.c, hc.r)) {
        const gx = hc.c + 0.5, gy = hc.r + 0.5;
        const first = def.levels[0];
        Units.drawRangeRing(c, gx, gy, first.range, def.color, time, canAfford ? 0.85 : 0.35);
        Units.drawTower(c, { type: state.buildType, x: gx, y: gy, level: 1, time, phase: 0, ghost: true, alpha: canAfford ? 0.74 : 0.4, angle: -Math.PI / 2 });
      }
    }

    // spell targeting reticle & meteor impact warnings
    drawSpellGroundFx(c, time);

    // selected / hovered tower range
    if (state.selectedTower && state.phase === 'playing' && state.towers.indexOf(state.selectedTower) >= 0) {
      const t = state.selectedTower;
      Units.drawRangeRing(c, t.x, t.y, towerStats(t).range, TT[t.type].color, time, 0.95);
    } else if (state.hoverCell && state.phase === 'playing' && !state.buildType) {
      const ht = towerAt(state.hoverCell.c, state.hoverCell.r);
      if (ht) Units.drawRangeRing(c, ht.x, ht.y, towerStats(ht).range, TT[ht.type].color, time, 0.45);
    }

    // eggs resting in the nest (or their remains)
    for (const egg of state.eggs) {
      if (egg.state === 'nest') {
        Units.drawEgg(c, egg.x, egg.y, 0.56, egg.pal, time, { bob: Math.sin(time * 1.9 + egg.id * 2.1) * 0.022, phase: egg.id * 2.1, glow: 1 });
      } else if (egg.state === 'lost') {
        Units.drawBrokenEgg(c, egg.homeX, egg.homeY, 0.56, egg.pal);
      }
    }

    // towers
    for (const t of state.towers) {
      Units.drawTower(c, { type: t.type, x: t.x, y: t.y, level: t.level, time, phase: t.phase, angle: t.angle, recoil: t.recoil });
    }

    // invaders, back to front
    const enemies = state.enemies.length > 1 ? state.enemies.slice().sort((a, b) => a.y - b.y) : state.enemies;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      Units.drawEnemy(c, {
        type: e.type, x: e.x, y: e.y, angle: e.angle, radius: e.radius, elite: e.elite, boss: e.boss, age: e.age,
        walk: e.walk, time, waiting: e.waiting, slow: e.slowT > 0, poison: e.poisonT > 0, frozen: e.freezeT > 0,
        hitFlash: e.hitFlash, carryPalette: e.carrying ? e.carrying.pal : null,
        stealth: e.stealthT > 0, healing: e.regenPct > 0 && e.hp < e.maxHp - 0.5
      });
      if (e.hp < e.maxHp - 0.5 || e.carrying || e.elite || e.boss || e.waiting) {
        const S = (e.radius / 0.26) * (e.elite ? 1.13 : 1) * Math.min(1, 0.45 + e.age * 3.2);
        const barW = 0.46 * S;
        const edgeW = barW * (e.boss ? 1.24 : e.elite ? 1.28 : 1) / 2 + 0.08;
        const barX = clamp(e.x, edgeW, state.layout.cols - edgeW);
        let barY = e.y - (e.carrying ? 0.86 : e.boss ? 0.7 : 0.48) * S;
        barY = Math.max(e.boss ? 0.34 : 0.16, barY);
        Units.drawHealthBar(c, barX, barY, e.hp / e.maxHp, barW, { elite: e.elite, boss: e.boss, carried: !!e.carrying });
      }
    }

    // eggs flying back home
    for (const egg of state.eggs) {
      if (egg.state !== 'returning') continue;
      Units.drawEgg(c, egg.x, egg.y, 0.5, egg.pal, time, { glow: 1.1, ring: true, outline: true, rot: Math.sin(egg.rt * 7 + egg.id) * 0.16, shadow: false });
    }

    // projectiles
    for (let i = 0; i < state.projectiles.length; i++) Units.drawProjectile(c, state.projectiles[i], time);

    // descending meteors
    drawMeteors(c, time);

    // particles
    for (let i = 0; i < state.particles.length; i++) Units.drawParticle(c, state.particles[i]);

    // floating combat text
    if (state.floats.length) {
      c.save();
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      if ('direction' in c) c.direction = isKu() ? 'rtl' : 'ltr';
      const floatFamily = isKu() ? '"Noto Sans Arabic", Tahoma, sans-serif' : '"Nunito Sans", system-ui, sans-serif';
      for (let i = 0; i < state.floats.length; i++) {
        const f = state.floats[i];
        const a = clamp(f.life / (f.maxLife * 0.42), 0, 1);
        c.globalAlpha = a;
        c.font = '800 ' + f.size + 'px ' + floatFamily;
        c.lineWidth = f.size * 0.26;
        c.strokeStyle = 'rgba(8,5,14,0.92)';
        c.strokeText(f.text, f.x, f.y);
        c.fillStyle = f.color;
        c.fillText(f.text, f.x, f.y);
      }
      c.restore();
    }

    c.restore();

    // red danger vignette
    if (state.dangerFlash > 0.01) {
      const a = Math.min(0.5, state.dangerFlash * 0.46);
      const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.28, W / 2, H / 2, Math.max(W, H) * 0.72);
      g.addColorStop(0, 'rgba(255,40,60,0)');
      g.addColorStop(0.66, 'rgba(255,40,60,' + (a * 0.4) + ')');
      g.addColorStop(1, 'rgba(255,28,52,' + a + ')');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
    }

    // frost nova screen flash & expanding ring
    if (state.frostFlash > 0.01) {
      const f = state.frostFlash;
      const fg = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.12, W / 2, H / 2, Math.max(W, H) * 0.72);
      fg.addColorStop(0, 'rgba(180,240,255,0)');
      fg.addColorStop(0.62, 'rgba(130,220,255,' + (0.16 * f) + ')');
      fg.addColorStop(1, 'rgba(170,242,255,' + (0.46 * f) + ')');
      c.fillStyle = fg;
      c.fillRect(0, 0, W, H);
      const t = 1 - f;
      c.save();
      c.strokeStyle = 'rgba(216,250,255,' + (f * 0.82) + ')';
      c.lineWidth = 2 + f * 7;
      c.beginPath();
      c.arc(W / 2, H / 2, t * Math.max(W, H) * 0.62, 0, TAU);
      c.stroke();
      c.restore();
    }
  }

  /* ------------------------------------------------------------------ */
  /* UI messages                                                         */
  /* ------------------------------------------------------------------ */
  const COIN_HTML = '<svg class="coin-inline" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#ffc64f" stroke="#8b4511" stroke-width="1.4"/><circle cx="10" cy="10" r="5.2" fill="#f39a2c"/></svg>';

  function showToast(message, kind, duration) {
    clearTimeout(toastTimer);
    el.toast.textContent = message;
    el.toast.className = 'show' + (kind ? ' ' + kind : '');
    toastTimer = setTimeout(() => { el.toast.classList.remove('show'); }, duration || 2000);
  }

  function showBanner(kicker, title, variant, duration) {
    clearTimeout(bannerTimer);
    el.bannerKicker.textContent = kicker;
    el.bannerTitle.textContent = title;
    el.banner.className = 'show' + (variant ? ' ' + variant : '');
    bannerTimer = setTimeout(() => { el.banner.classList.remove('show'); }, duration || 1900);
  }

  function deny(msg) {
    Sfx.error();
    showToast(msg, 'danger', 1800);
  }

  function bumpGold() {
    el.statGold.classList.remove('bump');
    void el.statGold.offsetWidth;
    el.statGold.classList.add('bump');
    clearTimeout(goldBumpTimer);
    goldBumpTimer = setTimeout(() => el.statGold.classList.remove('bump'), 400);
  }

  /* ------------------------------------------------------------------ */
  /* HUD sync                                                            */
  /* ------------------------------------------------------------------ */
  function buildWaveDots() {
    el.waveDots.innerHTML = '';
    for (let i = 0; i < L.TOTAL_WAVES; i++) el.waveDots.appendChild(document.createElement('i'));
  }

  function buildCards() {
    for (const card of el.towerCards) {
      const cv = card.querySelector('.portrait-canvas');
      if (cv) Units.drawTowerPortrait(cv, card.dataset.tower, 2);
    }
  }

  function towerStatLines(t) {
    const s = towerStats(t);
    const dmg = tr('panel.damage');
    const rate = tr('panel.rate');
    const range = tr('panel.range');
    if (t.type === 'fire') return [[dmg, String(s.dmg)], [rate, (1 / s.cd).toFixed(2) + '/s'], [range, s.range.toFixed(2)]];
    if (t.type === 'ice') return [[dmg, String(s.dmg)], [tr('panel.slow'), Math.round(s.slow * 100) + '%'], [range, s.range.toFixed(2)]];
    return [[dmg, String(s.dmg)], [tr('panel.venom'), s.dps + '/s · ' + s.dur + 's'], [range, s.range.toFixed(2)]];
  }

  function towerDesc(t) {
    const s = towerStats(t);
    const trait = towerTraitLabel(t.type, t.level);
    if (t.type === 'fire') return tr('tower.desc.fire', { trait: trait, splash: s.splash.toFixed(2) });
    if (t.type === 'ice') {
      return tr('tower.desc.ice', {
        trait: trait,
        rate: (1 / s.cd).toFixed(2),
        area: t.level >= 3 ? tr('tower.desc.iceArea') : ''
      });
    }
    return tr('tower.desc.poison', {
      trait: trait,
      rate: (1 / s.cd).toFixed(2),
      spread: t.level >= 3 ? tr('tower.desc.poisonSpread') : ''
    });
  }

  function deselectTower() {
    state.selectedTower = null;
    ui.panelKey = null;
    ui.panelAfford = null;
    if (el.towerPanel) el.towerPanel.hidden = true;
  }

  function selectTower(t) {
    if (state.buildType) state.buildType = null;
    if (state.spellTargeting) state.spellTargeting = null;
    state.selectedTower = t;
    ui.panelKey = null;
    ui.panelAfford = null;
    Sfx.select();
    syncHud(true);
  }

  function refreshTowerPanel() {
    const t = state.selectedTower;
    const show = !!(t && state.phase === 'playing' && state.towers.indexOf(t) >= 0);
    if (el.towerPanel.hidden === show) el.towerPanel.hidden = !show;
    if (!show) return;
    const def = TT[t.type];
    const key = t.id + ':' + t.level;
    if (ui.panelKey !== key) {
      ui.panelKey = key;
      ui.panelAfford = null;
      el.towerPanel.style.setProperty('--pc', def.color);
      el.tpName.textContent = towerLabel(t.type);
      el.tpLevel.textContent = tr('panel.level', { level: t.level });
      el.tpDesc.textContent = towerDesc(t);
      const lines = towerStatLines(t);
      for (let i = 0; i < 3; i++) {
        el.tpLabels[i].textContent = lines[i][0];
        el.tpValues[i].textContent = lines[i][1];
      }
      Units.drawTowerPortrait(el.tpPortrait, t.type, t.level);
    }
    const maxed = t.level >= def.levels.length;
    const cost = maxed ? 0 : def.levels[t.level - 1].upgradeCost;
    const affordKey = (maxed ? 'max' : cost) + ':' + (state.gold >= cost);
    if (ui.panelAfford !== affordKey) {
      ui.panelAfford = affordKey;
      el.tpUpgrade.disabled = maxed || state.gold < cost;
      el.tpUpgradeLabel.textContent = maxed ? tr('panel.fullyGrown') : tr('panel.upgrade');
      el.tpUpgradeCost.innerHTML = maxed ? tr('panel.max') : COIN_HTML + cost;
      el.tpUpgrade.title = maxed ? tr('panel.fullyGrownTitle') : tr('panel.upgradeTitle', { level: t.level + 1, cost: cost });
      el.tpUpgrade.setAttribute('aria-label', maxed ? tr('panel.fullyGrownAria') : tr('panel.upgradeAria', { level: t.level + 1, cost: cost }));
      const refund = Math.floor(t.invested * L.SELL_REFUND);
      el.tpSellValue.textContent = '+' + refund;
      el.tpSell.title = tr('panel.sellTitle', { refund: refund });
      el.tpSell.setAttribute('aria-label', tr('panel.sellAria', { refund: refund }));
    }
  }

  function syncHud(force) {
    if (!el.goldValue) return;

    const level = L.getLevel(state.levelId);
    const levelKey = level.id + '|' + levelName(level) + '|' + (I18n ? I18n.lang : 'en');
    if (levelKey !== ui.levelKey) {
      ui.levelKey = levelKey;
      if (el.hudLevelCode) el.hudLevelCode.textContent = tr('hud.levelCode', { id: level.id });
      if (el.hudLevelName) el.hudLevelName.textContent = levelName(level);
      if (el.hudLevel) {
        el.hudLevel.dataset.theme = level.theme;
        el.hudLevel.title = tr('hud.levelFull', { id: level.id, name: levelName(level), world: worldName(L.getWorld(level.world)) });
      }
    }

    const gold = Math.floor(state.gold);
    const goldKey = gold + '|' + (I18n ? I18n.lang : 'en');
    if (goldKey !== ui.gold) {
      ui.gold = goldKey;
      el.goldValue.textContent = String(gold);
      el.statGold.title = tr('stat.goldFull', { gold: gold });
    }

    const waveShown = clamp(state.wave, 1, L.TOTAL_WAVES);
    if (waveShown !== ui.wave) {
      ui.wave = waveShown;
      el.waveValue.textContent = String(waveShown);
    }

    const dotsKey = state.phase + ':' + state.wave;
    if (dotsKey !== ui.dotsKey) {
      ui.dotsKey = dotsKey;
      const dots = el.waveDots.children;
      for (let i = 0; i < dots.length; i++) {
        const done = state.phase === 'won' || i < state.wave - 1;
        const current = !done && i === state.wave - 1 && state.phase !== 'won';
        dots[i].className = done ? 'done' : current ? 'current' : '';
      }
    }

    const pipsKey = state.eggs.map((g) => g.state).join(',') + ':' + state.eggsLost;
    if (pipsKey !== ui.pipsKey) {
      ui.pipsKey = pipsKey;
      const colors = ['ruby', 'amethyst', 'emerald'];
      for (let i = 0; i < el.eggPips.length; i++) {
        const st = state.eggs[i] ? state.eggs[i].state : 'nest';
        const extra = st === 'carried' ? ' carried' : st === 'returning' ? ' returning' : st === 'lost' ? ' lost' : '';
        el.eggPips[i].className = 'egg-pip ' + colors[i] + extra;
      }
      el.eggsValue.textContent = String(state.eggs.length - state.eggsLost);
    }

    const alive = state.enemies.length;
    const pending = Math.max(0, state.waveTotal - state.spawnIndex);
    const remaining = alive + pending;
    const def = L.WAVES[clamp(state.wave, 1, L.TOTAL_WAVES) - 1];
    const defName = waveLabel(clamp(state.wave, 1, L.TOTAL_WAVES));
    let count = 0;
    for (const g of def.groups) count += g.count;
    let title, sub, disabled, inProgress;
    if (state.phase === 'menu') {
      title = tr('wave.gatheringTitle'); sub = tr('wave.gatheringSub'); disabled = true; inProgress = true;
    } else if (state.phase === 'won') {
      title = tr('wave.victoryTitle'); sub = tr('wave.victorySub'); disabled = true; inProgress = true;
    } else if (state.phase === 'lost') {
      title = tr('wave.defeatTitle'); sub = tr('wave.defeatSub'); disabled = true; inProgress = true;
    } else if (state.waveActive) {
      title = tr('wave.activeTitle', { wave: state.wave, name: defName });
      sub = tr(remaining === 1 ? 'wave.remaining.one' : 'wave.remaining.other', { count: remaining });
      disabled = true; inProgress = true;
    } else {
      title = tr('wave.startTitle', { wave: state.wave });
      sub = tr('wave.startSub', { count: count, name: defName });
      disabled = false; inProgress = false;
    }
    const btnKey = [title, sub, disabled, inProgress].join('|');
    if (btnKey !== ui.waveBtnKey) {
      ui.waveBtnKey = btnKey;
      el.waveBtnTitle.textContent = title;
      el.waveBtnSub.textContent = sub;
      el.waveBtn.disabled = disabled;
      el.waveBtn.classList.toggle('in-progress', inProgress);
      el.waveBtn.setAttribute('aria-label', title + ' — ' + sub);
    }

    let pct = 0;
    if (state.phase === 'won') pct = 100;
    else if (state.waveActive && state.waveTotal > 0) pct = clamp(state.waveResolved / state.waveTotal, 0, 1) * 100;
    const pctInt = Math.round(pct);
    if (pctInt !== ui.progress) {
      ui.progress = pctInt;
      el.waveProgress.style.width = pctInt + '%';
    }

    let cardsKey = state.phase + '|' + (state.buildType || '-');
    for (const card of el.towerCards) {
      const type = card.dataset.tower;
      const afford = state.gold >= TT[type].cost;
      cardsKey += '|' + type + (afford ? 'a' : 'u') + (state.buildType === type ? 's' : 'n');
    }
    if (cardsKey !== ui.cardsKey) {
      ui.cardsKey = cardsKey;
      for (const card of el.towerCards) {
        const type = card.dataset.tower;
        const afford = state.gold >= TT[type].cost;
        const sel = state.buildType === type;
        card.classList.toggle('unaffordable', state.phase === 'playing' && !afford);
        card.classList.toggle('selected', sel);
        card.setAttribute('aria-pressed', sel ? 'true' : 'false');
      }
    }

    const sp = state.speed + '×';
    const spKey = sp + '|' + (I18n ? I18n.lang : 'en');
    if (ui.speedKey !== spKey) {
      ui.speedKey = spKey;
      el.speedLabel.textContent = sp;
      el.speedBtn.setAttribute('aria-label', tr('speed.aria', { speed: sp }));
      el.speedBtn.title = tr('speed.title', { speed: sp });
    }

    let note;
    if (state.buildType) {
      const bd = TT[state.buildType];
      note = tr('dock.note.build', { type: towerShortLabel(state.buildType), cost: bd.cost });
    } else if (state.selectedTower) {
      note = state.selectedTower.level >= TT[state.selectedTower.type].levels.length
        ? tr('dock.note.selectedMax')
        : tr('dock.note.selected');
    } else if (state.phase === 'playing' && !state.waveActive) {
      note = tr('dock.note.place', { wave: state.wave });
    } else {
      note = tr('dock.note.default');
    }
    if (note !== ui.noteKey) {
      ui.noteKey = note;
      el.dockNote.innerHTML = note;
    }

    refreshTowerPanel();
    syncSpellUi();

    let cursor = 'default';
    if (state.phase === 'playing' && !state.paused) {
      if (state.spellTargeting === 'meteor') {
        cursor = 'crosshair';
      } else if (state.buildType) {
        const hc = state.hoverCell;
        cursor = hc && state.layout.buildable.has(cellKey(hc.c, hc.r)) && !towerAt(hc.c, hc.r) ? 'copy' : 'crosshair';
      } else if (state.hoverCell && towerAt(state.hoverCell.c, state.hoverCell.r)) {
        cursor = 'pointer';
      }
    }
    if (cursor !== ui.cursor) {
      ui.cursor = cursor;
      canvas.style.cursor = cursor;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Input                                                               */
  /* ------------------------------------------------------------------ */
  function worldFromEvent(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    return { x: (clientX - r.left - state.ox) / state.tile, y: (clientY - r.top - state.oy) / state.tile };
  }

  function cellFromWorld(w) {
    const c = Math.floor(w.x), r = Math.floor(w.y);
    const layout = state.layout;
    if (!layout || c < 0 || r < 0 || c >= layout.cols || r >= layout.rows) return null;
    return { c, r };
  }

  function updateHover(clientX, clientY) {
    if (state.phase !== 'playing') {
      if (state.hoverCell) state.hoverCell = null;
      return;
    }
    const cell = cellFromWorld(worldFromEvent(clientX, clientY));
    const prev = state.hoverCell;
    if (!cell) {
      if (prev) state.hoverCell = null;
      return;
    }
    if (!prev || prev.c !== cell.c || prev.r !== cell.r) state.hoverCell = cell;
  }

  function handleTap(clientX, clientY) {
    if (state.phase !== 'playing' || state.paused) return;
    Sfx.unlock();
    const world = worldFromEvent(clientX, clientY);
    const layout = state.layout;
    if (state.spellTargeting === 'meteor') {
      if (layout && world.x >= 0 && world.y >= 0 && world.x <= layout.cols && world.y <= layout.rows) {
        castMeteor(world.x, world.y);
      } else {
        Sfx.error();
        showToast(tr('toast.chooseMeteorSpot'), 'danger', 1600);
      }
      return;
    }
    const cell = cellFromWorld(world);
    if (!cell) {
      if (!state.buildType && state.selectedTower) { deselectTower(); Sfx.click(); syncHud(true); }
      return;
    }
    const tower = towerAt(cell.c, cell.r);
    if (state.buildType) {
      if (tower) { state.buildType = null; selectTower(tower); return; }
      const type = state.buildType;
      const def = TT[type];
      const ok = placeTower(cell, type);
      if (ok && state.gold < def.cost) state.buildType = null;
      syncHud(true);
      return;
    }
    if (tower) {
      if (state.selectedTower === tower) upgradeSelected();
      else selectTower(tower);
      return;
    }
    if (state.selectedTower) { deselectTower(); Sfx.click(); syncHud(true); }
  }

  function toggleBuild(type) {
    if (state.phase !== 'playing' || state.paused) return;
    const def = TT[type];
    if (!def) return;
    state.spellTargeting = null;
    if (state.buildType === type) {
      state.buildType = null;
      Sfx.click();
    } else {
      state.buildType = type;
      deselectTower();
      if (state.gold < def.cost) {
        showToast(tr('toast.towerCost', { dragon: towerLabel(type), cost: def.cost, missing: def.cost - Math.floor(state.gold) }), 'danger', 2000);
        Sfx.error();
      } else {
        Sfx.select();
      }
    }
    syncHud(true);
  }

  /* ------------------------------------------------------------------ */
  /* Pause & sound                                                       */
  /* ------------------------------------------------------------------ */
  function setPaused(v) {
    if (state.phase !== 'playing') v = false;
    state.paused = !!v;
    el.pauseOverlay.hidden = !state.paused;
    el.pauseBtn.classList.toggle('active', state.paused);
    el.pauseBtn.setAttribute('aria-pressed', state.paused ? 'true' : 'false');
    el.pauseBtn.setAttribute('aria-label', state.paused ? tr('pause.resumeAria') : tr('hud.pauseAria'));
    el.pauseBtn.title = state.paused ? tr('pause.resumeTitle') : tr('hud.pauseTitle');
    if (state.paused) {
      state.hoverCell = null;
      state.spellTargeting = null;
      if (el.resumeBtn && el.resumeBtn.focus) el.resumeBtn.focus({ preventScroll: true });
    }
    syncHud(true);
  }

  function togglePause() {
    if (state.phase !== 'playing') return;
    Sfx.unlock();
    Sfx.click();
    setPaused(!state.paused);
  }

  function updateSoundButton() {
    const muted = Sfx.isMuted();
    el.soundBtn.classList.toggle('muted', muted);
    el.soundBtn.setAttribute('aria-label', muted ? tr('sound.unmuteAria') : tr('sound.muteAria'));
    el.soundBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    el.soundBtn.title = muted ? tr('sound.offTitle') : tr('sound.onTitle');
  }

  /* ------------------------------------------------------------------ */
  /* Skills & Upgrades                                                   */
  /* ------------------------------------------------------------------ */
  const skillsUi = { open: false, selected: 'startingGold', fromPause: false };

  function pctText(value) {
    const n = Math.round(value * 10) / 10;
    return (n > 0 ? '+' : '') + n + '%';
  }

  function skillStatRows(key, stats) {
    if (key === 'startingGold') return [[tr('skill.stat.startingGold'), String(stats.gold)]];
    if (key === 'fireMastery') return [
      [tr('skill.stat.fireDamage'), pctText(stats.damagePct)],
      [tr('skill.stat.splashRadius'), pctText(stats.splashPct)]
    ];
    if (key === 'iceMastery') return [
      [tr('skill.stat.slowStrength'), pctText(stats.slowPct)],
      [tr('skill.stat.freezeDuration'), pctText(stats.durationPct)]
    ];
    return [
      [tr('skill.stat.poisonDamage'), pctText(stats.damagePct)],
      [tr('skill.stat.attackSpeed'), pctText(stats.ratePct)]
    ];
  }

  function setSkillRows(container, rows) {
    if (!container) return;
    let html = '';
    for (const row of rows) {
      html += '<div class="skill-stat-row"><span>' + esc(row[0]) + '</span><strong>' + esc(row[1]) + '</strong></div>';
    }
    container.innerHTML = html;
  }

  function renderSkills() {
    if (!Skills || !el.skillsOverlay) return;
    const legacy = Skills.getLegacy();
    if (el.skillsLegacyGold) el.skillsLegacyGold.textContent = String(legacy);
    const selected = Skills.DEFS[skillsUi.selected] ? skillsUi.selected : 'startingGold';
    skillsUi.selected = selected;

    let selectedTile = null;
    for (const tile of el.skillTiles) {
      const key = tile.dataset.skill;
      const level = Skills.getLevel(key);
      const active = key === selected;
      if (active) selectedTile = tile;
      tile.classList.toggle('selected', active);
      tile.setAttribute('aria-selected', active ? 'true' : 'false');
      tile.setAttribute('aria-label', tr('skills.tileAria', { name: skillName(key), level: level, max: Skills.MAX_LEVEL }));
      const nameEl = tile.querySelector('.skill-tile-name');
      if (nameEl) nameEl.textContent = skillName(key);
      const lvlEl = tile.querySelector('.skill-tile-level');
      if (lvlEl) lvlEl.textContent = level + ' / ' + Skills.MAX_LEVEL;
      const bar = tile.querySelector('.skill-progress i');
      if (bar) bar.style.setProperty('--pct', Math.round((level / Skills.MAX_LEVEL) * 100) + '%');
    }

    const level = Skills.getLevel(selected);
    const maxed = level >= Skills.MAX_LEVEL;
    const current = Skills.getStats(selected, level);
    const next = maxed ? current : Skills.getStats(selected, level + 1);

    if (el.skillDetail) el.skillDetail.dataset.skill = selected;
    if (el.skillDetailIcon && selectedTile) {
      const icon = selectedTile.querySelector('.skill-tile-icon');
      if (icon) el.skillDetailIcon.innerHTML = icon.innerHTML;
    }
    if (el.skillDetailKicker) {
      el.skillDetailKicker.textContent = maxed
        ? tr('skills.masteredKicker', { level: level, max: Skills.MAX_LEVEL })
        : tr('skills.levelOf', { level: level, max: Skills.MAX_LEVEL });
    }
    if (el.skillDetailName) el.skillDetailName.textContent = skillName(selected);
    if (el.skillDetailDesc) el.skillDetailDesc.textContent = skillDesc(selected);
    setSkillRows(el.skillCurrentStats, skillStatRows(selected, current));
    if (maxed) {
      if (el.skillNextCard) el.skillNextCard.classList.add('maxed');
      setSkillRows(el.skillNextStats, [[tr('skills.statusLabel'), tr('skills.statusMaxed')]]);
    } else {
      if (el.skillNextCard) el.skillNextCard.classList.remove('maxed');
      setSkillRows(el.skillNextStats, skillStatRows(selected, next));
    }

    const cost = Skills.getCost(selected);
    const note = el.skillUpgradeNote;
    if (maxed || cost == null) {
      el.skillUpgradeBtn.disabled = true;
      el.skillUpgradeLabel.textContent = tr('skills.fullyMastered');
      el.skillUpgradeCost.innerHTML = '';
      if (note) {
        note.textContent = tr(selected === 'startingGold' ? 'skills.note.startingGoldMax' : 'skills.note.masteryMax');
        note.className = 'skill-upgrade-note ok';
      }
    } else {
      const affordable = legacy >= cost;
      el.skillUpgradeBtn.disabled = !affordable;
      el.skillUpgradeLabel.textContent = tr('skills.upgrade');
      el.skillUpgradeCost.innerHTML = COIN_HTML + '<span>' + cost + '</span>';
      if (note) {
        if (affordable) {
          note.textContent = tr(selected === 'startingGold' ? 'skills.note.startingGoldApply' : 'skills.note.masteryApply');
          note.className = 'skill-upgrade-note';
        } else {
          note.textContent = tr('skills.note.needLegacy', { n: cost - legacy });
          note.className = 'skill-upgrade-note warn';
        }
      }
    }
  }

  function openSkills() {
    if (!Skills || !el.skillsOverlay || skillsUi.open) return;
    Sfx.unlock();
    Sfx.click();
    skillsUi.open = true;
    skillsUi.fromPause = state.phase === 'playing' && state.paused;
    if (state.phase === 'playing' && !state.paused) setPaused(true);
    renderSkills();
    el.skillsOverlay.hidden = false;
    if (el.skillsClose && el.skillsClose.focus) el.skillsClose.focus({ preventScroll: true });
  }

  function closeSkills() {
    if (!skillsUi.open) return;
    skillsUi.open = false;
    el.skillsOverlay.hidden = true;
    Sfx.click();
    if (state.phase === 'playing' && state.paused && !skillsUi.fromPause) {
      setPaused(false);
    } else if (state.phase === 'playing' && state.paused && el.pauseSkillsBtn) {
      el.pauseSkillsBtn.focus({ preventScroll: true });
    }
  }

  function upgradeSkill(key) {
    if (!Skills) return { ok: false, reason: 'missing' };
    const result = Skills.upgrade(key);
    if (result.ok) {
      Sfx.upgrade();
      if (el.skillsWallet) {
        el.skillsWallet.classList.remove('bump');
        void el.skillsWallet.offsetWidth;
        el.skillsWallet.classList.add('bump');
      }
    } else {
      Sfx.error();
    }
    renderSkills();
    return result;
  }

  /* ------------------------------------------------------------------ */
  /* Enemy Book                                                          */
  /* ------------------------------------------------------------------ */
  const BOOK_ENEMIES = ['peasant', 'thief', 'hunter', 'mage', 'priest'];
  const bookUi = { open: false, selected: 'peasant', built: false };

  function bookEnemyName(type) {
    return I18n ? I18n.enemyName(type) : L.ENEMY_TYPES[type].name;
  }

  function buildBookGrid() {
    if (!el.bookGrid) return;
    if (!bookUi.built) {
      let html = '';
      for (const type of BOOK_ENEMIES) {
        html += '<button class="book-portrait" type="button" role="tab" data-enemy="' + type + '" aria-selected="false">' +
          '<span class="book-portrait-frame"><canvas width="260" height="270" aria-hidden="true"></canvas></span>' +
          '<span class="book-portrait-name"></span>' +
          '</button>';
      }
      el.bookGrid.innerHTML = html;
      bookUi.built = true;
    }
    const buttons = el.bookGrid.querySelectorAll('.book-portrait');
    for (const btn of buttons) {
      const type = btn.dataset.enemy;
      const name = bookEnemyName(type);
      const label = btn.querySelector('.book-portrait-name');
      if (label) label.textContent = name;
      btn.setAttribute('aria-label', tr('book.portraitAria', { name: name }));
      const selected = type === bookUi.selected;
      btn.classList.toggle('selected', selected);
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.tabIndex = selected ? 0 : -1;
      const cv = btn.querySelector('canvas');
      if (cv && !btn.dataset.drawn && Units && Units.drawEnemyPortrait) {
        Units.drawEnemyPortrait(cv, type);
        btn.dataset.drawn = '1';
      }
    }
  }

  function renderBookDetail() {
    const type = bookUi.selected;
    const def = L.ENEMY_TYPES[type];
    if (!def) return;
    if (el.bookEnemyName) el.bookEnemyName.textContent = bookEnemyName(type);
    if (el.bookEnemyDesc) el.bookEnemyDesc.textContent = tr('book.desc.' + type);
    if (el.bookEnemyAbility) el.bookEnemyAbility.textContent = tr('book.ability.' + type);
    if (el.bookDetail) el.bookDetail.dataset.enemy = type;
    if (el.bookIllustration && Units && Units.drawEnemyPortrait) {
      Units.drawEnemyPortrait(el.bookIllustration, type, { large: true });
    }
  }

  function renderBook() {
    buildBookGrid();
    renderBookDetail();
  }

  function selectBookEnemy(type) {
    if (!L.ENEMY_TYPES[type] || BOOK_ENEMIES.indexOf(type) < 0) return;
    if (bookUi.selected === type) {
      renderBook();
      return;
    }
    bookUi.selected = type;
    Sfx.unlock();
    Sfx.select();
    renderBook();
  }

  function openBook() {
    if (!el.bookOverlay || bookUi.open) return;
    Sfx.unlock();
    Sfx.click();
    bookUi.open = true;
    el.bookOverlay.hidden = false;
    renderBook();
    const active = el.bookGrid && el.bookGrid.querySelector('.book-portrait.selected');
    if (active && active.focus) active.focus({ preventScroll: true });
  }

  function closeBook() {
    if (!bookUi.open) return;
    bookUi.open = false;
    el.bookOverlay.hidden = true;
    Sfx.click();
    if (el.introBookBtn && el.introBookBtn.focus) el.introBookBtn.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------------ */
  /* Level map & campaign progression                                    */
  /* ------------------------------------------------------------------ */
  const mapUi = { open: false, fromPaused: false };

  const LEVEL_EMBLEMS = {
    stone: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6 54 15v18c0 13-9 22-22 27C19 55 10 46 10 33V15z" fill="#2b2144" stroke="#c8a6ff" stroke-width="2.6"/><path d="M32 18c7 0 12 7 12 15 0 7-5 13-12 13s-12-6-12-13c0-8 5-15 12-15z" fill="#6b4bb8" stroke="#e6d8ff" stroke-width="2"/><path d="M25 32c2-2 4-2 6 0M39 32c-2-2-4-2-6 0" fill="none" stroke="#fff4d6" stroke-width="2.2" stroke-linecap="round"/><path d="M27 40c3 2 7 2 10 0" fill="none" stroke="#fff4d6" stroke-width="2" stroke-linecap="round"/></svg>',
    ice: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#102f4d" stroke="#8fe6ff" stroke-width="2.6"/><g fill="none" stroke="#c8f5ff" stroke-width="2.6" stroke-linecap="round"><path d="M32 12v40M14 22l36 20M50 22 14 42"/><path d="M32 18l-5-4M32 18l5-4M32 46l-5 4M32 46l5 4"/></g><path d="M32 23l8 4.6v9.2L32 41.4 24 36.8v-9.2z" fill="#63d6ff" stroke="#0b4666" stroke-width="2"/><path d="M32 27l4.5 2.6v5.2L32 37.4 27.5 34.8v-5.2z" fill="#e8fcff" opacity=".85"/></svg>',
    lava: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="#34140f" stroke="#ffb072" stroke-width="2.6"/><path d="M35 10c2 9 14 14 14 26 0 10-8 18-18 18s-18-8-18-19c0-6 3-11 7-16 1 5 2 8 5 10 0-8 2-14 10-19z" fill="#ff6a28" stroke="#4a1308" stroke-width="2.4" stroke-linejoin="round"/><path d="M33 28c2 5 7 8 7 14 0 5-4 9-8 9s-8-4-8-9c0-3 1-5 3-8 1 2 2 3 3 4 0-4 1-7 3-10z" fill="#ffd66f"/><path d="M32 39c1.6 1.6 2.4 3.4 2.4 5.6 0 1.8-1 3.4-2.4 3.4s-2.4-1.6-2.4-3.4c0-2.2.8-4 2.4-5.6z" fill="#fff4c4"/></svg>'
  };

  function levelEmblem(level) {
    return LEVEL_EMBLEMS[level.theme] || LEVEL_EMBLEMS.stone;
  }

  function renderMap() {
    if (!el.mapWorlds || !el.mapOverlay) return;
    const snap = Progress ? Progress.snapshot() : { unlocked: L.LEVELS.map((l) => l.id), completed: [], lastPlayed: state.levelId };
    if (el.mapProgressCount) el.mapProgressCount.textContent = snap.completed.length + ' / ' + L.LEVELS.length;
    let html = '';
    for (const world of L.WORLDS) {
      const levels = L.LEVELS.filter((l) => l.world === world.index);
      const cleared = levels.filter((l) => snap.completed.indexOf(l.id) >= 0).length;
      const wName = worldName(world);
      html += '<section class="map-world theme-' + world.id + '" data-world="' + world.id + '" aria-label="' + esc(wName) + '">';
      html += '<header class="world-head">';
      html += '<span class="world-roman" aria-hidden="true">' + esc(world.roman) + '</span>';
      html += '<div class="world-copy"><p class="world-kicker">' + esc(tr('map.worldLabel', { roman: world.roman, tagline: worldTagline(world) })) + '</p><h3>' + esc(wName) + '</h3><p class="world-blurb">' + esc(worldBlurb(world)) + '</p></div>';
      html += '<span class="world-badge">' + esc(tr('map.clearedCount', { cleared: cleared, total: levels.length })) + '</span>';
      html += '</header><div class="world-levels">';
      for (const level of levels) {
        const unlocked = snap.unlocked.indexOf(level.id) >= 0;
        const completed = snap.completed.indexOf(level.id) >= 0;
        const current = level.id === state.levelId;
        const last = level.id === snap.lastPlayed;
        const cls = ['level-card', 'theme-' + level.theme];
        if (!unlocked) cls.push('locked');
        if (completed) cls.push('completed');
        if (current) cls.push('current');
        if (last) cls.push('last-played');
        const stateText = !unlocked ? tr('map.state.locked') : completed ? tr('map.state.completed') : current ? tr('map.state.current') : tr('map.state.open');
        const ariaState = !unlocked ? tr('map.aria.locked') : completed ? tr('map.aria.completed') : tr('map.aria.ready');
        const aria = tr('map.aria', { id: level.id, name: levelName(level), state: ariaState });
        let pips = '';
        for (let d = 1; d <= 5; d++) pips += '<i class="diff-pip' + (d <= level.difficulty ? ' on' : '') + '"></i>';
        html += '<button class="' + cls.join(' ') + '" type="button" data-level="' + level.id + '"' + (unlocked ? '' : ' disabled') + ' aria-label="' + esc(aria) + '">';
        html += '<span class="level-top"><span class="level-code">' + esc(tr('hud.levelCode', { id: level.id })) + '</span><span class="level-state">' + esc(stateText) + '</span></span>';
        html += '<span class="level-emblem" aria-hidden="true">' + levelEmblem(level) + '</span>';
        html += '<strong class="level-name">' + esc(levelName(level)) + '</strong>';
        html += '<span class="level-route">' + esc(levelRoute(level)) + '</span>';
        html += '<span class="level-foot"><span class="level-waves">' + esc(tr('map.routeWaves')) + '</span><span class="level-diff" aria-label="' + esc(tr('map.difficultyAria', { d: level.difficulty })) + '">' + pips + '</span></span>';
        if (last && unlocked) html += '<span class="level-resume">' + esc(tr('map.lastPlayed')) + '</span>';
        html += '</button>';
      }
      html += '</div></section>';
    }
    el.mapWorlds.innerHTML = html;
    const cards = el.mapWorlds.querySelectorAll('.level-card');
    for (const card of cards) {
      card.addEventListener('click', () => {
        if (card.disabled) return;
        Sfx.unlock();
        Sfx.click();
        startLevel(card.dataset.level, false);
      });
    }
  }

  function openMap() {
    if (!el.mapOverlay || mapUi.open) return;
    if (skillsUi.open) closeSkills();
    Sfx.unlock();
    Sfx.click();
    mapUi.open = true;
    mapUi.fromPaused = state.phase === 'playing' && state.paused;
    if (state.phase === 'playing' && !state.paused) setPaused(true);
    renderMap();
    el.mapOverlay.hidden = false;
    if (el.mapClose && el.mapClose.focus) el.mapClose.focus({ preventScroll: true });
  }

  function closeMap(silent) {
    if (!mapUi.open) return;
    mapUi.open = false;
    el.mapOverlay.hidden = true;
    if (!silent) Sfx.click();
    if (state.phase === 'playing' && state.paused && !mapUi.fromPaused) setPaused(false);
  }

  /* ------------------------------------------------------------------ */
  /* Language switching                                                  */
  /* ------------------------------------------------------------------ */
  function handleLanguageChange() {
    if (state.layout && Art) state.board = Art.buildBoard(state.layout);
    ui.levelKey = null; ui.gold = null; ui.panelKey = null; ui.panelAfford = null;
    ui.noteKey = null; ui.waveBtnKey = null; ui.cardsKey = null; ui.speedKey = null;
    ui.dotsKey = null; ui.pipsKey = null;
    updateSoundButton();
    if (el.pauseBtn) {
      el.pauseBtn.setAttribute('aria-label', state.paused ? tr('pause.resumeAria') : tr('hud.pauseAria'));
      el.pauseBtn.title = state.paused ? tr('pause.resumeTitle') : tr('hud.pauseTitle');
    }
    renderSkills();
    if (bookUi.open) renderBook();
    if (mapUi.open) renderMap();
    if (state.booted) {
      syncHud(true);
      if (el.resultOverlay && !el.resultOverlay.hidden) showResult();
    }
  }

  function bindEvents() {
    for (const btn of el.langBtns) {
      btn.addEventListener('click', () => {
        Sfx.unlock();
        Sfx.click();
        if (I18n) I18n.toggleLang();
      });
    }
    window.addEventListener('lair:language', handleLanguageChange);
    canvas.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType === 'mouse' && ev.button !== 0) return;
      ev.preventDefault();
      handleTap(ev.clientX, ev.clientY);
    });
    canvas.addEventListener('pointermove', (ev) => {
      if (ev.pointerType === 'mouse') updateHover(ev.clientX, ev.clientY);
    });
    canvas.addEventListener('pointerleave', () => { state.hoverCell = null; });
    canvas.addEventListener('pointercancel', () => { state.hoverCell = null; });
    canvas.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      if (state.phase !== 'playing') return;
      if (state.spellTargeting) { state.spellTargeting = null; Sfx.click(); }
      else if (state.buildType) { state.buildType = null; Sfx.click(); }
      else if (state.selectedTower) { deselectTower(); Sfx.click(); }
      syncHud(true);
    });

    for (const card of el.towerCards) {
      card.addEventListener('click', () => {
        Sfx.unlock();
        toggleBuild(card.dataset.tower);
      });
    }

    el.startBtn.addEventListener('click', () => {
      Sfx.unlock();
      Sfx.click();
      openMap();
    });
    if (el.mapBtn) el.mapBtn.addEventListener('click', openMap);
    if (el.pauseMapBtn) el.pauseMapBtn.addEventListener('click', openMap);
    if (el.resultMapBtn) el.resultMapBtn.addEventListener('click', openMap);
    if (el.mapClose) el.mapClose.addEventListener('click', () => closeMap(false));
    if (el.mapOverlay) {
      el.mapOverlay.addEventListener('click', (ev) => {
        if (ev.target === el.mapOverlay) closeMap(false);
      });
    }
    el.waveBtn.addEventListener('click', () => {
      if (state.phase !== 'playing' || state.paused || state.waveActive) return;
      Sfx.unlock();
      startWave();
    });
    el.speedBtn.addEventListener('click', () => {
      Sfx.unlock();
      const i = SPEEDS.indexOf(state.speed);
      state.speed = SPEEDS[(i + 1) % SPEEDS.length];
      Sfx.click();
      syncHud(true);
    });
    el.pauseBtn.addEventListener('click', togglePause);
    el.soundBtn.addEventListener('click', () => {
      Sfx.unlock();
      const next = !Sfx.isMuted();
      Sfx.setMuted(next);
      updateSoundButton();
      if (!next) Sfx.click();
    });

    if (el.spellMeteor) el.spellMeteor.addEventListener('click', () => { Sfx.unlock(); triggerSpell('meteor'); });
    if (el.spellFrost) el.spellFrost.addEventListener('click', () => { Sfx.unlock(); triggerSpell('frost'); });
    if (el.skillsBtn) el.skillsBtn.addEventListener('click', openSkills);
    if (el.introSkillsBtn) el.introSkillsBtn.addEventListener('click', openSkills);
    if (el.introBookBtn) el.introBookBtn.addEventListener('click', openBook);
    if (el.bookClose) el.bookClose.addEventListener('click', closeBook);
    if (el.bookOverlay) {
      el.bookOverlay.addEventListener('click', (ev) => {
        if (ev.target === el.bookOverlay) closeBook();
      });
    }
    if (el.bookGrid) {
      el.bookGrid.addEventListener('click', (ev) => {
        const btn = ev.target.closest ? ev.target.closest('.book-portrait') : null;
        if (!btn) return;
        selectBookEnemy(btn.dataset.enemy);
      });
      el.bookGrid.addEventListener('keydown', (ev) => {
        const navKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
        if (navKeys.indexOf(ev.key) < 0) return;
        ev.preventDefault();
        const idx = BOOK_ENEMIES.indexOf(bookUi.selected);
        const rtl = document.documentElement.dir === 'rtl';
        let next = idx;
        if (ev.key === 'Home') next = 0;
        else if (ev.key === 'End') next = BOOK_ENEMIES.length - 1;
        else if (ev.key === 'ArrowLeft') next = idx + (rtl ? 1 : -1);
        else if (ev.key === 'ArrowRight') next = idx + (rtl ? -1 : 1);
        else if (ev.key === 'ArrowUp') next = idx - 2;
        else if (ev.key === 'ArrowDown') next = idx + 2;
        next = ((next % BOOK_ENEMIES.length) + BOOK_ENEMIES.length) % BOOK_ENEMIES.length;
        selectBookEnemy(BOOK_ENEMIES[next]);
        const tab = el.bookGrid.querySelector('.book-portrait.selected');
        if (tab && tab.focus) tab.focus({ preventScroll: true });
      });
    }
    if (el.pauseSkillsBtn) el.pauseSkillsBtn.addEventListener('click', openSkills);
    if (el.resultSkillsBtn) el.resultSkillsBtn.addEventListener('click', openSkills);
    if (el.skillsClose) el.skillsClose.addEventListener('click', closeSkills);
    if (el.skillsOverlay) {
      el.skillsOverlay.addEventListener('click', (ev) => {
        if (ev.target === el.skillsOverlay) closeSkills();
      });
    }
    for (const tile of el.skillTiles) {
      tile.addEventListener('click', () => {
        if (skillsUi.selected === tile.dataset.skill) return;
        skillsUi.selected = tile.dataset.skill;
        Sfx.unlock();
        Sfx.select();
        renderSkills();
      });
    }
    if (el.skillUpgradeBtn) {
      el.skillUpgradeBtn.addEventListener('click', () => {
        Sfx.unlock();
        upgradeSkill(skillsUi.selected);
      });
    }

    el.tpClose.addEventListener('click', () => {
      deselectTower();
      Sfx.click();
      syncHud(true);
    });
    el.tpUpgrade.addEventListener('click', () => {
      Sfx.unlock();
      upgradeSelected();
    });
    el.tpSell.addEventListener('click', () => {
      Sfx.unlock();
      sellSelected();
    });

    el.resumeBtn.addEventListener('click', () => { setPaused(false); Sfx.click(); });
    el.restartBtn.addEventListener('click', () => {
      Sfx.unlock();
      Sfx.click();
      startRun(false);
    });
    el.resultBtn.addEventListener('click', () => {
      Sfx.unlock();
      Sfx.click();
      const wantsNext = el.resultBtn.dataset.action === 'next' && state.nextLevelId
        && (!Progress || Progress.isUnlocked(state.nextLevelId));
      if (wantsNext && startLevel(state.nextLevelId, false)) return;
      startRun(false);
    });

    window.addEventListener('keydown', (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const key = ev.key;
      if (bookUi.open) {
        if (key === 'Escape') { ev.preventDefault(); closeBook(); return; }
        if (key === 'Tab' && el.bookOverlay) {
          const focusables = Array.from(el.bookOverlay.querySelectorAll('button:not([disabled])'))
            .filter((btn) => btn.tabIndex >= 0 && btn.offsetParent !== null);
          if (focusables.length) {
            ev.preventDefault();
            const i = focusables.indexOf(document.activeElement);
            const next = ev.shiftKey
              ? (i <= 0 ? focusables.length - 1 : i - 1)
              : (i < 0 || i >= focusables.length - 1 ? 0 : i + 1);
            focusables[next].focus({ preventScroll: true });
          }
        }
        return;
      }
      if (mapUi.open) {
        if (key === 'Escape' || key === 'l' || key === 'L') { ev.preventDefault(); closeMap(false); }
        return;
      }
      if (skillsUi.open) {
        if (key === 'Escape' || key === 's' || key === 'S') { ev.preventDefault(); closeSkills(); }
        return;
      }
      if (state.phase === 'menu') {
        if (key === 's' || key === 'S') { ev.preventDefault(); openSkills(); return; }
        if (key === 'l' || key === 'L') { ev.preventDefault(); openMap(); return; }
        if (key === 'Enter' || key === ' ') { ev.preventDefault(); el.startBtn.click(); }
        return;
      }
      if (state.phase === 'won' || state.phase === 'lost') {
        if (key === 's' || key === 'S') { ev.preventDefault(); openSkills(); return; }
        if (key === 'l' || key === 'L') { ev.preventDefault(); openMap(); return; }
        if ((key === 'Enter' || key === ' ') && !el.resultOverlay.hidden) { ev.preventDefault(); el.resultBtn.click(); }
        return;
      }
      if (state.phase !== 'playing') return;
      const k = key.toLowerCase();
      if (k === 'escape') {
        if (state.spellTargeting) { state.spellTargeting = null; Sfx.click(); syncHud(true); }
        else if (state.paused) setPaused(false);
        else if (state.buildType) { state.buildType = null; syncHud(true); }
        else if (state.selectedTower) { deselectTower(); syncHud(true); }
        else setPaused(true);
      } else if (k === 'q') {
        ev.preventDefault();
        triggerSpell('meteor');
      } else if (k === 'e') {
        ev.preventDefault();
        triggerSpell('frost');
      } else if (k === 'p') {
        ev.preventDefault();
        togglePause();
      } else if (k === 'f') {
        el.speedBtn.click();
      } else if (k === 'm') {
        el.soundBtn.click();
      } else if (k === 's') {
        ev.preventDefault();
        openSkills();
      } else if (k === 'l') {
        ev.preventDefault();
        openMap();
      } else if (k === '1' || k === '2' || k === '3') {
        if (!state.paused) toggleBuild(L.TOWER_ORDER[Number(k) - 1]);
      } else if (k === 'enter' || k === ' ') {
        if (state.paused) { ev.preventDefault(); setPaused(false); }
        else if (!state.waveActive) { ev.preventDefault(); Sfx.unlock(); startWave(); }
      } else if (k === 'u') {
        if (!state.paused) upgradeSelected();
      } else if (k === 'x') {
        if (!state.paused) sellSelected();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.phase === 'playing' && !state.paused) setPaused(true);
    });

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', () => setTimeout(handleResize, 150));
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => handleResize());
      ro.observe(el.stage);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Main loop & init                                                    */
  /* ------------------------------------------------------------------ */
  function frame(ts) {
    requestAnimationFrame(frame);
    if (!state.booted) return;
    let raw = (ts - lastFrame) / 1000;
    lastFrame = ts;
    if (!(raw > 0)) raw = 0;
    if (raw > 0.05) raw = 0.05;
    if (state.phase === 'playing' && !state.paused) {
      let rem = raw * state.speed;
      let guard = 0;
      while (rem > 1e-4 && guard++ < 10 && state.phase === 'playing' && !state.paused) {
        const step = Math.min(rem, 1 / 60);
        simulate(step, true);
        rem -= step;
      }
    } else {
      simulate(raw, false);
    }
    syncHud(false);
    render();
  }

  function init() {
    cacheElements();
    if (Progress) state.levelId = Progress.getLastPlayed();
    if (!state.levelId || !L.getLevel(state.levelId)) state.levelId = L.LEVELS[0].id;
    state.level = L.getLevel(state.levelId);
    buildWaveDots();
    buildCards();
    bindEvents();
    updateSoundButton();
    renderSkills();
    state.booted = true;
    lastFrame = performance.now();
    handleResize();
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* Small hook used by automated checks; harmless during normal play. */
  global.__LAIR_DEBUG__ = {
    state,
    startRun, startLevel, startWave, placeTower, upgradeSelected, sellSelected, selectTower, deselectTower, toggleBuild,
    openMap, closeMap, renderMap, mapUi, progress: Progress,
    setPaused, showResult, startWaveDebug: startWave,
    openSkills, closeSkills, renderSkills, upgradeSkill, skillsUi, towerStats,
    openBook, closeBook, selectBookEnemy, renderBook, bookUi,
    BOOK_ENEMIES,
    triggerSpell, castMeteor, castFrostNova, SPELL_DEFS,
    spawnEnemy, damageEnemy, applyPoison, applySlow, findTarget,
    simulateTick(dt) { simulate(dt || 1 / 60, state.phase === 'playing' && !state.paused); },
    syncHud() { syncHud(true); }
  };
})(window);
