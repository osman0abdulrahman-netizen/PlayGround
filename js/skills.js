/* Lair Defense — persistent Skills & Upgrades (saved locally, no external assets) */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'lair-defense-skills-v1';
  const MAX_LEVEL = 15;
  const LEGACY_RATE = 0.25;
  const BASE_STARTING_GOLD = (global.LAIR && global.LAIR.STARTING_GOLD) || 250;
  const ORDER = ['startingGold', 'fireMastery', 'iceMastery', 'poisonMastery'];

  function costAt(level) {
    if (level >= MAX_LEVEL) return null;
    return Math.max(5, Math.round((45 * Math.pow(1.24, level - 1)) / 5) * 5);
  }

  const DEFS = {
    startingGold: {
      key: 'startingGold',
      name: 'Starting Gold',
      short: 'Starting Gold',
      color: '#ffd36c',
      desc: 'Ancient tribute hidden beneath the nest. Each rank adds 25 gold to your treasury whenever a new run begins.',
      cost(level) { return costAt(level); },
      stats(level) { return { gold: BASE_STARTING_GOLD + (level - 1) * 25 }; }
    },
    fireMastery: {
      key: 'fireMastery',
      name: 'Fire Dragon Mastery',
      short: 'Fire Mastery',
      color: '#ff864c',
      desc: 'Kindle the ancient furnace within your fire dragons. Each rank increases their fireball damage and explosion splash radius.',
      cost(level) { return costAt(level); },
      stats(level) {
        const bonus = level - 1;
        return { damagePct: bonus * 7, splashPct: bonus * 3 };
      }
    },
    iceMastery: {
      key: 'iceMastery',
      name: 'Ice Dragon Mastery',
      short: 'Ice Mastery',
      color: '#65d8ff',
      desc: 'Deepen the glacial breath of your ice dragons. Each rank strengthens their slow effect and extends how long chilled invaders remain frozen.',
      cost(level) { return costAt(level); },
      stats(level) {
        const bonus = level - 1;
        return { slowPct: bonus * 1.5, durationPct: bonus * 5 };
      }
    },
    poisonMastery: {
      key: 'poisonMastery',
      name: 'Poison Dragon Mastery',
      short: 'Poison Mastery',
      color: '#9aee62',
      desc: 'Brew deadlier venom in the lair’s deepest pits. Each rank raises poison damage and speeds up your poison dragons’ attack rate.',
      cost(level) { return costAt(level); },
      stats(level) {
        const bonus = level - 1;
        return { damagePct: bonus * 6, ratePct: bonus * 2.5 };
      }
    }
  };

  const state = {
    legacyGold: 0,
    levels: { startingGold: 1, fireMastery: 1, iceMastery: 1, poisonMastery: 1 }
  };

  function clampLevel(v) {
    v = Math.floor(Number(v));
    if (!isFinite(v)) return 1;
    return Math.max(1, Math.min(MAX_LEVEL, v));
  }

  function load() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return;
      const g = Math.floor(Number(data.legacyGold));
      state.legacyGold = isFinite(g) && g > 0 ? g : 0;
      if (data.levels && typeof data.levels === 'object') {
        for (const key of ORDER) state.levels[key] = clampLevel(data.levels[key]);
      }
    } catch (err) {
      // Local storage can be blocked in private browsing; keep an in-memory profile.
    }
  }

  function save() {
    try {
      if (!global.localStorage) return;
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        legacyGold: state.legacyGold,
        levels: state.levels
      }));
    } catch (err) {
      // Ignore storage quota / privacy mode failures.
    }
  }

  const api = {
    STORAGE_KEY,
    MAX_LEVEL,
    LEGACY_RATE,
    ORDER,
    DEFS,
    version: 0,

    getLegacy() { return state.legacyGold; },
    getLevel(key) { return state.levels[key] || 1; },
    getCost(key) { return DEFS[key] ? DEFS[key].cost(state.levels[key] || 1) : null; },
    getStats(key, level) {
      const lvl = clampLevel(level == null ? state.levels[key] : level);
      return DEFS[key] ? DEFS[key].stats(lvl) : {};
    },
    getStartingGold() {
      return BASE_STARTING_GOLD + (state.levels.startingGold - 1) * 25;
    },
    canUpgrade(key) {
      const cost = api.getCost(key);
      return !!(DEFS[key] && cost != null && state.legacyGold >= cost);
    },
    upgrade(key) {
      const def = DEFS[key];
      if (!def) return { ok: false, reason: 'missing' };
      const lvl = state.levels[key] || 1;
      if (lvl >= MAX_LEVEL) return { ok: false, reason: 'maxed' };
      const cost = def.cost(lvl);
      if (state.legacyGold < cost) return { ok: false, reason: 'gold', cost, missing: cost - state.legacyGold };
      state.legacyGold -= cost;
      state.levels[key] = lvl + 1;
      api.version += 1;
      save();
      return { ok: true, key, level: state.levels[key], cost };
    },
    addBattleGold(goldEarned) {
      const amount = Math.max(0, Math.round((Number(goldEarned) || 0) * LEGACY_RATE));
      if (amount <= 0) return 0;
      state.legacyGold += amount;
      save();
      return amount;
    },
    getEffects() {
      const f = state.levels.fireMastery - 1;
      const i = state.levels.iceMastery - 1;
      const p = state.levels.poisonMastery - 1;
      return {
        startingGold: api.getStartingGold(),
        fireDmg: 1 + 0.07 * f,
        fireSplash: 1 + 0.03 * f,
        iceSlow: 1 + 0.015 * i,
        iceDuration: 1 + 0.05 * i,
        poisonDmg: 1 + 0.06 * p,
        poisonRate: 1 + 0.025 * p
      };
    },
    resetAll() {
      state.legacyGold = 0;
      for (const key of ORDER) state.levels[key] = 1;
      api.version += 1;
      save();
    }
  };

  load();
  global.Skills = api;
})(window);
