/* Lair Defense — persistent level unlock & completion progress */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'lair-defense-progress-v1';
  const L = global.LAIR || {};
  const ORDER = (L.LEVELS || []).map((level) => level.id);
  const FIRST_ID = ORDER[0] || '1-1';

  let memory = null;

  function hasStorage() {
    try {
      const probe = '__lair_progress_probe__';
      global.localStorage.setItem(probe, '1');
      global.localStorage.removeItem(probe);
      return true;
    } catch (e) {
      return false;
    }
  }

  const storageOk = hasStorage();

  function cleanList(list) {
    const out = [];
    if (!Array.isArray(list)) return out;
    for (const id of list) {
      if (typeof id === 'string' && ORDER.indexOf(id) >= 0 && out.indexOf(id) < 0) out.push(id);
    }
    return out;
  }

  function normalize(raw) {
    const safe = raw && typeof raw === 'object' ? raw : {};
    const completed = cleanList(safe.completed);
    const unlocked = cleanList(safe.unlocked);
    if (unlocked.indexOf(FIRST_ID) < 0) unlocked.unshift(FIRST_ID);
    // Completing a level always unlocks the next one, even if old data was partial.
    for (const id of completed) {
      const next = nextOf(id);
      if (next && unlocked.indexOf(next) < 0) unlocked.push(next);
    }
    // Keep levels in campaign order for predictable display and debugging.
    unlocked.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    completed.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    const last = typeof safe.lastPlayed === 'string' && unlocked.indexOf(safe.lastPlayed) >= 0 ? safe.lastPlayed : FIRST_ID;
    return { unlocked, completed, lastPlayed: last };
  }

  function load() {
    if (!storageOk) return normalize(memory);
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return normalize(null);
      return normalize(JSON.parse(raw));
    } catch (e) {
      return normalize(null);
    }
  }

  function save() {
    memory = state;
    if (!storageOk) return;
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      /* storage can be full or blocked — keep progress for this session */
    }
  }

  let state = load();

  function nextOf(id) {
    const i = ORDER.indexOf(id);
    return i >= 0 && i < ORDER.length - 1 ? ORDER[i + 1] : null;
  }

  function isUnlocked(id) {
    return state.unlocked.indexOf(id) >= 0;
  }

  function isCompleted(id) {
    return state.completed.indexOf(id) >= 0;
  }

  function getNextLevelId(id) {
    return nextOf(id);
  }

  function getLastPlayed() {
    return state.lastPlayed;
  }

  function setLastPlayed(id) {
    if (ORDER.indexOf(id) < 0 || !isUnlocked(id)) return false;
    if (state.lastPlayed === id) return true;
    state.lastPlayed = id;
    save();
    return true;
  }

  function completeLevel(id) {
    if (ORDER.indexOf(id) < 0) return { ok: false, newlyUnlocked: null, nextId: null };
    const nextId = nextOf(id);
    let newlyUnlocked = null;
    if (state.completed.indexOf(id) < 0) state.completed.push(id);
    if (nextId && state.unlocked.indexOf(nextId) < 0) {
      state.unlocked.push(nextId);
      state.unlocked.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
      newlyUnlocked = nextId;
    }
    state.lastPlayed = id;
    save();
    return { ok: true, newlyUnlocked, nextId };
  }

  function snapshot() {
    return {
      unlocked: state.unlocked.slice(),
      completed: state.completed.slice(),
      lastPlayed: state.lastPlayed
    };
  }

  function reset() {
    state = normalize(null);
    save();
    return snapshot();
  }

  function unlockAll() {
    state.unlocked = ORDER.slice();
    save();
    return snapshot();
  }

  global.LairProgress = {
    STORAGE_KEY,
    isUnlocked,
    isCompleted,
    getNextLevelId,
    getLastPlayed,
    setLastPlayed,
    completeLevel,
    snapshot,
    reset,
    unlockAll
  };
})(window);
