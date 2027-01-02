/* Lair Defense — game data, layouts and balancing */
(function (global) {
  'use strict';

  const STARTING_GOLD = 250;
  const SELL_REFUND = 0.7;
  const TOTAL_WAVES = 15;
  const ELITE_HP = 3.3;
  const CARRY_SPEED = 0.85;

  const EGG_PALETTES = [
    { name: 'Ruby', light: '#ffb3c7', mid: '#ff4d79', dark: '#8e1748', glow: '#ff648d', speck: '#ffe1a8' },
    { name: 'Amethyst', light: '#e3c8ff', mid: '#a46bff', dark: '#4a268f', glow: '#b987ff', speck: '#ffe6a3' },
    { name: 'Emerald', light: '#c4ffd9', mid: '#3fe0a0', dark: '#0d6a57', glow: '#5cf0b7', speck: '#fff0a8' }
  ];

  const TOWER_ORDER = ['fire', 'ice', 'poison'];

  const TOWER_TYPES = {
    fire: {
      key: 'fire', name: 'Fire Dragon', short: 'Fire', role: 'Single-target burst',
      blurb: 'Hurls explosive fireballs. Massive single-target damage.',
      cost: 70, color: '#ff6b3a', glow: '#ffc15a', accent: '#ffe39a', dark: '#7c2418',
      projectile: 'fireball',
      levels: [
        { dmg: 27, cd: 0.95, range: 2.55, splash: 0.28, upgradeCost: 85,  trait: 'Fireball' },
        { dmg: 43, cd: 0.86, range: 2.75, splash: 0.38, upgradeCost: 140, trait: 'Blazing fireball' },
        { dmg: 66, cd: 0.76, range: 3.00, splash: 0.55, trait: 'Inferno fireball' }
      ]
    },
    ice: {
      key: 'ice', name: 'Ice Dragon', short: 'Ice', role: 'Slows invaders',
      blurb: 'Looses ice shards that chill and slow invaders.',
      cost: 80, color: '#49c9ff', glow: '#b3eeff', accent: '#f0fcff', dark: '#164a7e',
      projectile: 'ice',
      levels: [
        { dmg: 16, cd: 0.80, range: 2.45, slow: 0.42, slowDur: 2.0, upgradeCost: 90,  trait: 'Chilling shard' },
        { dmg: 26, cd: 0.74, range: 2.65, slow: 0.52, slowDur: 2.3, upgradeCost: 150, trait: 'Deep-freeze shard' },
        { dmg: 38, cd: 0.68, range: 2.85, slow: 0.62, slowDur: 2.6, trait: 'Glacial shard' }
      ]
    },
    poison: {
      key: 'poison', name: 'Poison Dragon', short: 'Poison', role: 'Damage over time',
      blurb: 'Spits venom that deals heavy poison damage over time.',
      cost: 90, color: '#82e554', glow: '#d1ff6e', accent: '#f1ffc0', dark: '#255a22',
      projectile: 'venom',
      levels: [
        { dmg: 10, cd: 1.05, range: 2.40, dps: 14, dur: 4.0, upgradeCost: 105, trait: 'Venom spit' },
        { dmg: 16, cd: 0.98, range: 2.60, dps: 24, dur: 4.5, upgradeCost: 160, trait: 'Potent venom' },
        { dmg: 24, cd: 0.90, range: 2.80, dps: 38, dur: 5.0, spread: 2, upgradeCost: 0, trait: 'Plague venom · spreads' }
      ]
    }
  };

  const ENEMY_TYPES = {
    peasant: { key: 'peasant', name: 'Peasant', hp: 40,  speed: 1.12, reward: 5,  radius: 0.23, slowResist: 0,    poisonResist: 0 },
    thief:   { key: 'thief',   name: 'Thief',   hp: 58,  speed: 1.96, reward: 10, radius: 0.23, slowResist: 0.05, poisonResist: 0.05, stealth: true },
    warrior: { key: 'warrior', name: 'Warrior', hp: 86,  speed: 1.08, reward: 8,  radius: 0.27, slowResist: 0,    poisonResist: 0 },
    archer:  { key: 'archer',  name: 'Archer',  hp: 58,  speed: 1.50, reward: 9,  radius: 0.24, slowResist: 0.08, poisonResist: 0 },
    hunter:  { key: 'hunter',  name: 'Hunter',  hp: 82,  speed: 1.48, reward: 13, radius: 0.25, slowResist: 0.08, poisonResist: 0, poisonImmune: true },
    mage:    { key: 'mage',    name: 'Mage',    hp: 104, speed: 1.02, reward: 13, radius: 0.26, slowResist: 0.50, poisonResist: 0.25, fireImmune: true },
    priest:  { key: 'priest',  name: 'Priest',  hp: 96,  speed: 0.96, reward: 15, radius: 0.26, slowResist: 0.15, poisonResist: 0.10, regenPct: 0.025 },
    crusader:   { key: 'crusader',   name: 'Crusader Knight',   hp: 168, speed: 0.88, reward: 17, radius: 0.29, slowResist: 0.34, poisonResist: 0.18 },
    templar:    { key: 'templar',    name: 'Templar Knight',    hp: 132, speed: 1.28, reward: 16, radius: 0.27, slowResist: 0.22, poisonResist: 0.10 },
    blackguard: { key: 'blackguard', name: 'Blackguard Knight', hp: 270, speed: 0.78, reward: 26, radius: 0.32, slowResist: 0.48, poisonResist: 0.30 },
    boss:       { key: 'boss',       name: 'The Giant King',    hp: 700, speed: 0.54, reward: 400, radius: 0.56, slowResist: 0.55, poisonResist: 0.40, boss: true }
  };

  const WAVES = [
    { name: 'First Scouts', groups: [
      { type: 'peasant', count: 6, gap: 0.66, delay: 0.4 },
      { type: 'warrior', count: 3, gap: 1.05, delay: 5.0 }
    ]},
    { name: 'Raiding Party', groups: [
      { type: 'peasant', count: 4, gap: 0.62, delay: 0.4 },
      { type: 'warrior', count: 3, gap: 0.90, delay: 3.2 },
      { type: 'thief',   count: 3, gap: 0.72, delay: 6.2 },
      { type: 'archer',  count: 3, gap: 0.65, delay: 8.8 }
    ]},
    { name: 'Hedge Wizards', groups: [
      { type: 'archer',  count: 3, gap: 0.62, delay: 0.4 },
      { type: 'hunter',  count: 4, gap: 0.66, delay: 2.6 },
      { type: 'mage',    count: 2, gap: 1.4,  delay: 5.8 },
      { type: 'warrior', count: 4, gap: 0.85, delay: 8.6 }
    ]},
    { name: 'Shield Wall', groups: [
      { type: 'warrior', count: 4, gap: 0.80, delay: 0.4 },
      { type: 'mage',    count: 3, gap: 1.10, delay: 3.8 },
      { type: 'archer',  count: 4, gap: 0.55, delay: 7.6 },
      { type: 'hunter',  count: 3, gap: 0.65, delay: 10.0 },
      { type: 'priest',  count: 1, gap: 1.6,  delay: 12.8 }
    ]},
    { name: 'The Vanguard', groups: [
      { type: 'archer',  count: 4, gap: 0.50, delay: 0.4 },
      { type: 'thief',   count: 3, gap: 0.58, delay: 3.6 },
      { type: 'hunter',  count: 4, gap: 0.58, delay: 6.4 },
      { type: 'warrior', count: 5, gap: 0.80, delay: 9.8 },
      { type: 'mage',    count: 2, gap: 1.10, delay: 13.0 },
      { type: 'warrior', count: 1, gap: 1, delay: 17.0, elite: true }
    ]},
    { name: 'Arcane Advance', groups: [
      { type: 'mage',    count: 4, gap: 0.90, delay: 0.4 },
      { type: 'peasant', count: 4, gap: 0.48, delay: 2.8 },
      { type: 'priest',  count: 2, gap: 1.30, delay: 6.6 },
      { type: 'warrior', count: 6, gap: 0.75, delay: 9.4 },
      { type: 'archer',  count: 4, gap: 0.50, delay: 12.8 },
      { type: 'thief',   count: 2, gap: 0.62, delay: 15.6 }
    ]},
    { name: 'Storm of Arrows', groups: [
      { type: 'warrior', count: 5, gap: 0.70, delay: 0.4 },
      { type: 'hunter',  count: 3, gap: 0.46, delay: 3.4 },
      { type: 'archer',  count: 4, gap: 0.45, delay: 7.2 },
      { type: 'mage',    count: 2, gap: 0.90, delay: 10.4 },
      { type: 'priest',  count: 1, gap: 1.40, delay: 14.0 },
      { type: 'thief',   count: 2, gap: 0.58, delay: 16.4 },
      { type: 'archer',  count: 1, gap: 1, delay: 19.0, elite: true }
    ]},
    { name: 'Royal Legion', groups: [
      { type: 'mage',    count: 4, gap: 0.80, delay: 0.4 },
      { type: 'warrior', count: 5, gap: 0.65, delay: 3.0 },
      { type: 'archer',  count: 5, gap: 0.45, delay: 7.4 },
      { type: 'hunter',  count: 3, gap: 0.50, delay: 10.4 },
      { type: 'priest',  count: 2, gap: 1.30, delay: 13.8 },
      { type: 'warrior', count: 1, gap: 1, delay: 17.2, elite: true },
      { type: 'mage',    count: 1, gap: 1, delay: 19.6, elite: true }
    ]},
    { name: 'Siege of Scales', groups: [
      { type: 'archer',  count: 5, gap: 0.40, delay: 0.4 },
      { type: 'hunter',  count: 5, gap: 0.44, delay: 3.8 },
      { type: 'mage',    count: 3, gap: 0.75, delay: 7.4 },
      { type: 'warrior', count: 5, gap: 0.65, delay: 10.8 },
      { type: 'thief',   count: 3, gap: 0.48, delay: 14.2 },
      { type: 'priest',  count: 2, gap: 1.25, delay: 17.0 },
      { type: 'archer',  count: 2, gap: 1.0, delay: 19.6, elite: true }
    ]},
    { name: 'The Last Crusade', groups: [
      { type: 'warrior', count: 5, gap: 0.65, delay: 0.4 },
      { type: 'mage',    count: 3, gap: 0.70, delay: 3.4 },
      { type: 'hunter',  count: 4, gap: 0.44, delay: 7.0 },
      { type: 'archer',  count: 3, gap: 0.42, delay: 10.4 },
      { type: 'priest',  count: 2, gap: 1.20, delay: 13.4 },
      { type: 'thief',   count: 3, gap: 0.50, delay: 16.4 },
      { type: 'warrior', count: 2, gap: 2.4, delay: 19.0, elite: true },
      { type: 'mage',    count: 1, gap: 1, delay: 21.5, elite: true },
      { type: 'archer',  count: 2, gap: 1.2, delay: 23.0, elite: true }
    ]},
    { name: 'Silver Banner', groups: [
      { type: 'crusader', count: 4, gap: 0.95, delay: 0.4 },
      { type: 'templar',  count: 4, gap: 0.62, delay: 4.4 },
      { type: 'priest',   count: 2, gap: 1.30, delay: 8.2 },
      { type: 'archer',   count: 3, gap: 0.45, delay: 11.2 },
      { type: 'mage',     count: 2, gap: 0.90, delay: 13.4 },
      { type: 'hunter',   count: 3, gap: 0.52, delay: 15.6 }
    ]},
    { name: 'Crimson Lance', groups: [
      { type: 'templar',  count: 5, gap: 0.55, delay: 0.4 },
      { type: 'crusader', count: 3, gap: 0.85, delay: 4.6 },
      { type: 'thief',    count: 3, gap: 0.48, delay: 8.4 },
      { type: 'mage',     count: 2, gap: 0.80, delay: 11.0 },
      { type: 'hunter',   count: 4, gap: 0.50, delay: 13.8 },
      { type: 'priest',   count: 2, gap: 1.25, delay: 16.6 },
      { type: 'templar',  count: 1, gap: 1, delay: 19.6, elite: true }
    ]},
    { name: 'Obsidian March', groups: [
      { type: 'blackguard', count: 2, gap: 1.35, delay: 0.4 },
      { type: 'crusader',   count: 3, gap: 0.80, delay: 4.8 },
      { type: 'archer',     count: 4, gap: 0.42, delay: 8.6 },
      { type: 'templar',    count: 3, gap: 0.58, delay: 11.2 },
      { type: 'hunter',     count: 3, gap: 0.46, delay: 13.6 },
      { type: 'priest',     count: 2, gap: 1.25, delay: 16.4 },
      { type: 'mage',       count: 2, gap: 0.85, delay: 19.0 }
    ]},
    { name: 'Knights of Ruin', groups: [
      { type: 'templar',    count: 2, gap: 0.58, delay: 0.4 },
      { type: 'crusader',   count: 2, gap: 0.82, delay: 3.8 },
      { type: 'blackguard', count: 2, gap: 1.25, delay: 7.4 },
      { type: 'mage',       count: 2, gap: 0.82, delay: 11.0 },
      { type: 'hunter',     count: 3, gap: 0.46, delay: 13.8 },
      { type: 'priest',     count: 2, gap: 1.20, delay: 16.6 },
      { type: 'thief',      count: 3, gap: 0.48, delay: 19.4 },
      { type: 'crusader',   count: 1, gap: 1, delay: 22.0, elite: true },
      { type: 'templar',    count: 1, gap: 1, delay: 24.0, elite: true }
    ]},
    { name: 'The Giant King', groups: [
      { type: 'templar',    count: 2, gap: 0.55, delay: 0.4 },
      { type: 'crusader',   count: 2, gap: 0.80, delay: 4.0 },
      { type: 'mage',       count: 2, gap: 0.78, delay: 7.8 },
      { type: 'hunter',     count: 3, gap: 0.46, delay: 11.0 },
      { type: 'priest',     count: 2, gap: 1.20, delay: 14.0 },
      { type: 'blackguard', count: 2, gap: 1.20, delay: 17.4 },
      { type: 'thief',      count: 2, gap: 0.50, delay: 19.8 },
      { type: 'boss',       count: 1, gap: 1, delay: 21.0, boss: true }
    ]}
  ];

  /* ---------- Worlds & levels ---------- */

  const WORLDS = [
    {
      id: 'stone', index: 1, roman: 'I', name: 'Dark Stone Dungeon', theme: 'stone',
      accent: '#b59cff', tagline: 'Winding stone corridors beneath the old keep.',
      blurb: 'Ancient mortar, guttering braziers and paths that coil through the dark.'
    },
    {
      id: 'ice', index: 2, roman: 'II', name: 'Frozen Ice Cavern', theme: 'ice',
      accent: '#7fe4ff', tagline: 'Glowing blue crystals and snowbound caverns.',
      blurb: 'Ice-slick stone, drifting snow and crystal light sharp enough to cut.'
    },
    {
      id: 'lava', index: 3, roman: 'III', name: 'Volcanic Lava Lair', theme: 'lava',
      accent: '#ff9a52', tagline: 'Molten rivers and branching enemy routes.',
      blurb: 'Shattered basalt split by glowing rivers — and more than one way in.'
    }
  ];

  const LEVELS = [
    { id: '1-1', world: 1, worldId: 'stone', number: 1, name: 'Ashen Antechamber', theme: 'stone', hpScale: 1.00, difficulty: 1, route: 'Winding stone corridor' },
    { id: '1-2', world: 1, worldId: 'stone', number: 2, name: 'Collapsed Catacombs', theme: 'stone', hpScale: 1.06, difficulty: 2, route: 'Twisting catacomb path' },
    { id: '2-1', world: 2, worldId: 'ice', number: 1, name: 'Frostbite Hollow', theme: 'ice', hpScale: 1.12, difficulty: 2, route: 'Snowbound icy path' },
    { id: '2-2', world: 2, worldId: 'ice', number: 2, name: 'Glacier Vault', theme: 'ice', hpScale: 1.18, difficulty: 3, route: 'Frozen glacier path' },
    { id: '3-1', world: 3, worldId: 'lava', number: 1, name: 'Cinder Crossing', theme: 'lava', hpScale: 1.24, difficulty: 3, route: 'Two enemy routes' },
    { id: '3-2', world: 3, worldId: 'lava', number: 2, name: 'Molten Throne', theme: 'lava', hpScale: 1.30, difficulty: 4, route: 'Three enemy routes' }
  ];

  function getLevel(id) {
    for (const level of LEVELS) if (level.id === id) return level;
    return LEVELS[0];
  }

  function getWorld(indexOrId) {
    for (const world of WORLDS) if (world.index === indexOrId || world.id === indexOrId) return world;
    return WORLDS[0];
  }

  /* ---------- Layout geometry ---------- */

  const NEST_DESKTOP = {
    x: 13.3, y: 7.25, rx: 1.62, ry: 1.62,
    eggOffsets: [[-0.32, -0.48], [0.48, -0.18], [0.02, 0.5]]
  };
  const NEST_DESKTOP_MID = {
    x: 13.3, y: 4.55, rx: 1.62, ry: 1.62,
    eggOffsets: [[-0.32, -0.48], [0.48, -0.18], [0.02, 0.5]]
  };
  const NEST_DESKTOP_LOW_MID = {
    x: 13.3, y: 4.35, rx: 1.62, ry: 1.62,
    eggOffsets: [[-0.32, -0.48], [0.48, -0.18], [0.02, 0.5]]
  };
  const NEST_MOBILE = {
    x: 7.28, y: 10.25, rx: 1.72, ry: 1.66,
    eggOffsets: [[0.25, -0.45], [0.74, 0.12], [0.2, 0.58]]
  };

  const LAYOUT_DEFS = {
    '1-1': {
      desktop: {
        key: 'desktop', cols: 15, rows: 9, decorLimit: 9,
        paths: [[[0,1],[2,1],[2,4],[5,4],[5,7],[8,7],[8,3],[11,3],[11,7],[12,7]]],
        // Ancient rune tiles — the only places where a dragon can be summoned.
        runeCells: [[1,2],[3,2],[3,3],[4,5],[4,6],[6,4],[6,5],[9,2],[9,4],[10,2],[9,7],[12,5]],
        nest: NEST_DESKTOP
      },
      mobile: {
        key: 'mobile', cols: 9, rows: 12, decorLimit: 6,
        paths: [[[0,1],[2,1],[2,3],[6,3],[6,5],[1,5],[1,8],[5,8],[5,9],[6,9]]],
        runeCells: [[1,2],[3,2],[7,3],[1,4],[4,4],[5,4],[3,6],[5,6],[0,6],[6,7],[3,9],[2,9]],
        nest: NEST_MOBILE
      }
    },
    '1-2': {
      desktop: {
        key: 'desktop', cols: 15, rows: 9, decorLimit: 9,
        paths: [[[0,6],[1,6],[1,2],[4,2],[4,6],[7,6],[7,1],[10,1],[10,4],[12,4]]],
        runeCells: [[2,3],[3,3],[5,3],[6,4],[8,3],[9,2],[2,5],[5,5],[8,5],[11,5],[6,7],[11,2]],
        nest: NEST_DESKTOP_MID
      },
      mobile: {
        key: 'mobile', cols: 9, rows: 12, decorLimit: 6,
        paths: [[[0,3],[1,3],[1,7],[4,7],[4,2],[7,2],[7,5],[3,5],[3,9],[6,9]]],
        runeCells: [[3,2],[2,4],[3,3],[5,3],[6,4],[0,5],[2,6],[5,6],[8,4],[4,8],[4,10],[7,6]],
        nest: NEST_MOBILE
      }
    },
    '2-1': {
      desktop: {
        key: 'desktop', cols: 15, rows: 9, decorLimit: 9,
        paths: [[[0,2],[3,2],[3,6],[6,6],[6,2],[9,2],[9,7],[12,7]]],
        runeCells: [[2,4],[4,3],[4,5],[5,4],[7,4],[7,6],[5,7],[8,1],[10,3],[10,5],[11,6],[12,1]],
        nest: NEST_DESKTOP
      },
      mobile: {
        key: 'mobile', cols: 9, rows: 12, decorLimit: 6,
        paths: [[[0,2],[6,2],[6,5],[2,5],[2,8],[6,8],[6,9]]],
        runeCells: [[1,3],[3,3],[4,4],[7,3],[5,6],[3,6],[1,7],[4,7],[7,5],[7,7],[3,9],[4,10]],
        nest: NEST_MOBILE
      }
    },
    '2-2': {
      desktop: {
        key: 'desktop', cols: 15, rows: 9, decorLimit: 9,
        paths: [[[0,7],[2,7],[2,3],[5,3],[5,7],[8,7],[8,2],[11,2],[11,5],[12,5]]],
        runeCells: [[3,2],[4,2],[4,4],[6,4],[3,5],[6,6],[9,3],[9,5],[9,6],[10,3],[10,1],[7,8]],
        nest: NEST_DESKTOP_MID
      },
      mobile: {
        key: 'mobile', cols: 9, rows: 12, decorLimit: 6,
        paths: [[[0,6],[5,6],[5,2],[2,2],[2,4],[7,4],[7,9],[6,9]]],
        runeCells: [[3,1],[4,1],[1,3],[3,3],[6,2],[4,5],[6,5],[8,5],[6,7],[2,7],[5,7],[8,7]],
        nest: NEST_MOBILE
      }
    },
    '3-1': {
      desktop: {
        key: 'desktop', cols: 15, rows: 9, decorLimit: 8,
        paths: [
          [[0,1],[2,1],[2,4],[5,4],[8,4],[8,2],[11,2],[11,4],[12,4]],
          [[0,7],[3,7],[3,5],[6,5],[6,7],[9,7],[9,5],[11,5],[11,4],[12,4]]
        ],
        runeCells: [[1,2],[3,2],[4,3],[6,3],[7,3],[9,3],[10,4],[7,5],[2,5],[4,6],[10,6],[10,7]],
        nest: {
          x: 13.3, y: 4.35, rx: 1.62, ry: 1.62,
          eggOffsets: [[-0.32, -0.48], [0.48, -0.18], [0.02, 0.5]]
        }
      },
      mobile: {
        key: 'mobile', cols: 9, rows: 12, decorLimit: 5,
        paths: [
          [[0,1],[2,1],[2,4],[6,4],[6,2],[8,2],[8,7],[6,7],[6,9]],
          [[0,6],[1,6],[1,8],[4,8],[4,6],[6,6],[6,7]]
        ],
        runeCells: [[1,2],[3,3],[2,5],[4,5],[5,5],[7,3],[7,4],[7,5],[7,6],[2,7],[5,8],[3,9]],
        nest: NEST_MOBILE
      }
    },
    '3-2': {
      desktop: {
        key: 'desktop', cols: 15, rows: 9, decorLimit: 7,
        paths: [
          [[0,1],[2,1],[2,2],[8,2],[8,1],[11,1],[11,4],[12,4]],
          [[0,4],[1,4],[1,6],[5,6],[5,4],[7,4],[7,6],[11,6],[11,4],[12,4]],
          [[0,7],[4,7],[4,8],[13,8],[13,6]]
        ],
        runeCells: [[3,1],[5,1],[3,3],[5,3],[6,3],[8,3],[9,3],[3,5],[6,5],[9,5],[10,5],[2,8]],
        nest: {
          x: 13.3, y: 4.4, rx: 1.62, ry: 1.62,
          eggOffsets: [[-0.32, -0.48], [0.48, -0.18], [0.02, 0.5]]
        }
      },
      mobile: {
        key: 'mobile', cols: 9, rows: 12, decorLimit: 5,
        paths: [
          [[0,1],[2,1],[2,3],[6,3],[6,2],[8,2],[8,6],[6,6],[6,9]],
          [[0,5],[1,5],[1,8],[4,8],[4,6],[6,6]],
          [[0,9],[2,9],[2,10],[5,10],[5,9],[6,9]]
        ],
        runeCells: [[3,1],[4,2],[7,3],[5,4],[7,4],[2,5],[2,6],[3,6],[5,8],[7,7],[0,7],[3,9]],
        nest: NEST_MOBILE
      }
    }
  };

  function hash2(c, r, seed) {
    const v = Math.sin(c * 127.1 + r * 311.7 + (seed || 0) * 74.7) * 43758.5453123;
    return v - Math.floor(v);
  }

  function roundPathPoints(points, radius) {
    const out = [{ x: points[0].x, y: points[0].y }];
    for (let i = 1; i < points.length - 1; i++) {
      const p0 = points[i - 1], p1 = points[i], p2 = points[i + 1];
      const l1x = p0.x - p1.x, l1y = p0.y - p1.y, l2x = p2.x - p1.x, l2y = p2.y - p1.y;
      const len1 = Math.hypot(l1x, l1y) || 1, len2 = Math.hypot(l2x, l2y) || 1;
      const r = Math.min(radius, len1 / 2, len2 / 2);
      const u1x = l1x / len1, u1y = l1y / len1, u2x = l2x / len2, u2y = l2y / len2;
      const sx = p1.x + u1x * r, sy = p1.y + u1y * r;
      const ex = p1.x + u2x * r, ey = p1.y + u2y * r;
      out.push({ x: sx, y: sy });
      const steps = 10;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps, m = 1 - t;
        out.push({
          x: m * m * sx + 2 * m * t * p1.x + t * t * ex,
          y: m * m * sy + 2 * m * t * p1.y + t * t * ey
        });
      }
    }
    const last = points[points.length - 1];
    out.push({ x: last.x, y: last.y });
    return out;
  }

  function resamplePolyline(points, step) {
    const samples = [];
    let carry = 0;
    let d = 0;
    samples.push({ x: points[0].x, y: points[0].y, d: 0, angle: 0 });
    for (let i = 1; i < points.length; i++) {
      const ax = points[i - 1].x, ay = points[i - 1].y;
      const bx = points[i].x, by = points[i].y;
      const segLen = Math.hypot(bx - ax, by - ay);
      if (segLen < 1e-6) continue;
      const ang = Math.atan2(by - ay, bx - ax);
      let pos = carry;
      while (pos + step <= segLen) {
        pos += step;
        d += step;
        const t = pos / segLen;
        samples.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, d, angle: ang });
      }
      carry = pos - segLen;
    }
    const last = points[points.length - 1];
    const prev = samples[samples.length - 1];
    const tail = Math.hypot(last.x - prev.x, last.y - prev.y);
    if (tail > 1e-4) {
      d += tail;
      samples.push({ x: last.x, y: last.y, d, angle: Math.atan2(last.y - prev.y, last.x - prev.x) });
    } else {
      samples[samples.length - 1] = { x: last.x, y: last.y, d, angle: prev.angle };
    }
    // Fix angles near the final sample for smooth orientation
    for (let i = 0; i < samples.length - 1; i++) {
      const nx = samples[i + 1].x - samples[i].x, ny = samples[i + 1].y - samples[i].y;
      if (nx * nx + ny * ny > 1e-8) samples[i].angle = Math.atan2(ny, nx);
    }
    return samples;
  }

  function makePathSampler(waypoints) {
    const smooth = roundPathPoints(waypoints, 0.44);
    const step = 0.04;
    const samples = resamplePolyline(smooth, step);
    const total = samples[samples.length - 1].d;

    function posAt(dist) {
      const len = samples.length;
      if (dist <= 0) { const s = samples[1] || samples[0]; return { x: samples[0].x, y: samples[0].y, angle: s.angle }; }
      if (dist >= total) { const s = samples[len - 2] || samples[len - 1]; return { x: samples[len - 1].x, y: samples[len - 1].y, angle: s.angle }; }
      const f = dist / step;
      const i = Math.min(len - 2, Math.floor(f));
      const a = samples[i], b = samples[i + 1];
      const t = f - i;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        angle: (b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y) > 1e-8 ? Math.atan2(b.y - a.y, b.x - a.x) : a.angle
      };
    }

    function pointAt(dist, lateral) {
      const p = posAt(dist);
      return { x: p.x - Math.sin(p.angle) * lateral, y: p.y + Math.cos(p.angle) * lateral, angle: p.angle };
    }

    return { waypoints, smooth, samples, step, total, posAt, pointAt };
  }

  function createLayout(deviceKey, levelId) {
    const level = getLevel(levelId);
    const theme = level.theme || 'stone';
    const levelDefs = LAYOUT_DEFS[level.id] || LAYOUT_DEFS['1-1'];
    const def = levelDefs[deviceKey] || levelDefs.desktop;
    const cols = def.cols, rows = def.rows;
    const pathCellSet = new Set();
    const pathCells = [];
    const rawPaths = (def.paths && def.paths.length) ? def.paths : (def.pathCells ? [def.pathCells] : []);
    const paths = [];
    const gates = [];

    for (const cells of rawPaths) {
      if (!cells || !cells.length) continue;
      const waypoints = [];
      for (let i = 0; i < cells.length; i++) {
        const [c, r] = cells[i];
        waypoints.push({ x: c + 0.5, y: r + 0.5 });
        if (i === 0) {
          const k = c + ',' + r;
          if (!pathCellSet.has(k)) { pathCellSet.add(k); pathCells.push({ c, r }); }
          if (!gates.some((g) => g.x === c + 0.5 && g.y === r + 0.5)) gates.push({ x: c + 0.5, y: r + 0.5, c, r });
        } else {
          let [pc, pr] = cells[i - 1];
          const dc = Math.sign(c - pc), dr = Math.sign(r - pr);
          let guard = 0;
          while ((pc !== c || pr !== r) && guard++ < 100) {
            pc += dc; pr += dr;
            const k = pc + ',' + pr;
            if (!pathCellSet.has(k)) { pathCellSet.add(k); pathCells.push({ c: pc, r: pr }); }
          }
        }
      }
      paths.push(makePathSampler(waypoints));
    }

    if (!paths.length) {
      // Defensive fallback so a malformed layout never breaks the game.
      const fallback = makePathSampler([{ x: 0.5, y: 0.5 }, { x: cols - 1.5, y: rows - 1.5 }]);
      paths.push(fallback);
      gates.push({ x: 0.5, y: 0.5, c: 0, r: 0 });
    }

    const nest = def.nest;
    const eggPositions = nest.eggOffsets.map(([ox, oy], i) => ({
      id: i, x: nest.x + ox, y: nest.y + oy
    }));

    const inNest = (c, r) => {
      const dx = (c + 0.5 - nest.x) / nest.rx, dy = (r + 0.5 - nest.y) / nest.ry;
      return dx * dx + dy * dy < 1.1;
    };

    const buildable = new Map();
    const buildableList = [];
    for (const [c, r] of def.runeCells) {
      const k = c + ',' + r;
      if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
      if (pathCellSet.has(k) || inNest(c, r) || buildable.has(k)) continue;
      const cell = { c, r, x: c + 0.5, y: r + 0.5 };
      buildable.set(k, cell);
      buildableList.push(cell);
    }

    // Decorative props sit only on tiles where no dragon can be summoned.
    const candidates = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const k = c + ',' + r;
        if (pathCellSet.has(k) || buildable.has(k) || inNest(c, r)) continue;
        const dx = (c + 0.5 - nest.x) / nest.rx, dy = (r + 0.5 - nest.y) / nest.ry;
        if (dx * dx + dy * dy < 1.9) continue;
        if (c === 0 && r === 0) continue;
        if (gates.some((g) => Math.abs(c + 0.5 - g.x) + Math.abs(r + 0.5 - g.y) < 2.0)) continue;
        candidates.push({ c, r, h: hash2(c, r, def.key.length + level.world * 11 + level.number * 23) });
      }
    }
    candidates.sort((a, b) => a.h - b.h);
    const decorTypesByTheme = {
      stone: ['brazier', 'crystal', 'rubble', 'mushroom', 'brazier', 'bones', 'crystal', 'brazier', 'rubble', 'mushroom'],
      ice: ['crystal', 'crystal', 'mushroom', 'crystal', 'rubble', 'crystal', 'mushroom', 'crystal', 'rubble'],
      lava: ['brazier', 'rubble', 'lavaVent', 'bones', 'brazier', 'rubble', 'lavaVent', 'brazier', 'bones']
    };
    const decorTypes = decorTypesByTheme[theme] || decorTypesByTheme.stone;
    const decor = [];
    const chosen = [];
    const decorLimit = def.decorLimit || 0;
    for (let pass = 0; pass < 2 && decor.length < decorLimit; pass++) {
      const minDist = pass === 0 ? 2 : 1;
      for (const cand of candidates) {
        if (decor.length >= decorLimit) break;
        if (chosen.some(ch => ch.c === cand.c && ch.r === cand.r)) continue;
        if (pass === 0 && chosen.some(ch => Math.max(Math.abs(ch.c - cand.c), Math.abs(ch.r - cand.r)) < minDist)) continue;
        // Keep the nest ring and gate areas mostly clear
        if (Math.abs(cand.c + 0.5 - nest.x) + Math.abs(cand.r + 0.5 - nest.y) < 2.3) continue;
        const type = decorTypes[decor.length % decorTypes.length];
        chosen.push(cand);
        decor.push({ c: cand.c, r: cand.r, x: cand.c + 0.5, y: cand.r + 0.5, type, h: cand.h, theme });
      }
    }

    const first = paths[0];
    const layout = {
      key: def.key || deviceKey, levelId: level.id, theme, world: level.world,
      cols, rows, pathCells, pathCellSet, paths, gates, gate: gates[0],
      pathCount: paths.length,
      // Legacy single-path aliases (kept for older callers and art helpers).
      waypoints: first.waypoints, smooth: first.smooth, samples: first.samples,
      step: first.step, total: first.total,
      nest, eggs: eggPositions, buildable, buildableList, decor, inNest,
      posAt(dist) { return first.posAt(dist); },
      pointAt(dist, lateral) { return first.pointAt(dist, lateral); }
    };
    return layout;
  }

  function buildWaveSchedule(waveNumber) {
    const def = WAVES[Math.max(0, Math.min(WAVES.length - 1, waveNumber - 1))];
    const events = [];
    for (const g of def.groups) {
      for (let i = 0; i < g.count; i++) {
        events.push({
          t: (g.delay || 0) + i * (g.gap || 0.8),
          type: g.type,
          elite: !!g.elite,
          boss: !!g.boss
        });
      }
    }
    events.sort((a, b) => a.t - b.t);
    return events;
  }

  function hpMultiplier(wave) {
    const w = wave - 1;
    if (w <= 9) return 1 + 0.70 * w + 0.118 * w * w;
    const x = w - 9;
    return 16.858 + 2.15 * x + 0.065 * x * x;
  }

  function waveClearBonus(wave) {
    return 28 + wave * 4;
  }

  global.LAIR = {
    STARTING_GOLD, SELL_REFUND, TOTAL_WAVES, ELITE_HP, CARRY_SPEED,
    EGG_PALETTES, TOWER_ORDER, TOWER_TYPES, ENEMY_TYPES, WAVES, WORLDS, LEVELS,
    LAYOUT_DEFS, getLevel, getWorld,
    createLayout, buildWaveSchedule, hpMultiplier, waveClearBonus, hash2
  };
})(window);
