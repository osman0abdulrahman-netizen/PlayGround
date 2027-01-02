/* Lair Defense — English / Kurdish Sorani (ckb) localization */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'lair-defense-lang-v1';
  const LANGS = ['en', 'ku'];

  const DICT = {
    en: {
      /* meta & brand */
      'meta.title': 'Lair Defense · Dungeon of the Three Eggs',
      'meta.description': 'Lair Defense: Dungeon of the Three Eggs — a dark fantasy tower defense. Summon fire, ice and poison dragons to defend your nest from fifteen waves of invaders.',
      'brand.title': 'Lair Defense',
      'brand.subtitle': 'Dungeon of Three Eggs',
      'canvas.entrance': 'ENTRANCE',
      'canvas.boss': 'THE GIANT KING',

      /* hud */
      'hud.status': 'Game status',
      'hud.levelTitle': 'Current level',
      'hud.resources': 'Resources',
      'hud.controls': 'Game controls',
      'hud.levelCode': 'Lv. {id}',
      'hud.levelFull': 'Lv. {id} · {name} — {world}',
      'hud.map': 'Levels',
      'hud.mapTitle': 'Levels (L)',
      'hud.skills': 'Skills',
      'hud.skillsAria': 'Skills and Upgrades',
      'hud.skillsTitle': 'Skills & Upgrades (S)',
      'hud.speedAria': 'Toggle game speed',
      'hud.speedTitle': 'Game speed (F)',
      'hud.pauseAria': 'Pause game',
      'hud.pauseTitle': 'Pause (P)',
      'hud.soundAria': 'Mute music and sound',
      'hud.soundTitle': 'Music & sound (M)',
      'speed.aria': 'Game speed {speed}, tap to change',
      'speed.title': 'Game speed {speed} (F)',
      'stat.gold': 'Gold',
      'stat.goldTitle': 'Gold — earned by defeating invaders',
      'stat.goldFull': 'Gold: {gold} — earned by defeating invaders',
      'stat.wave': 'Wave',
      'stat.waveTitle': 'Wave',
      'stat.eggs': 'Eggs',
      'stat.eggsTitle': 'Dragon eggs still safe (carried eggs can be recovered!)',

      /* language toggle */
      'lang.toggle': 'کوردی / EN',
      'lang.aria': 'Switch language between Kurdish and English',
      'lang.title': 'Switch language · گۆڕینی زمان',

      /* dock & towers */
      'dock.summonAria': 'Summon a dragon',
      'dock.tower.fire.title': 'Fire Dragon (1) — high single-target damage',
      'dock.tower.ice.title': 'Ice Dragon (2) — slows invaders',
      'dock.tower.poison.title': 'Poison Dragon (3) — damage over time',
      'tower.fire.name': 'Fire Dragon',
      'tower.fire.short': 'fire',
      'tower.fire.role': 'Single-target burst',
      'tower.fire.blurb': 'Hurls explosive fireballs. Massive single-target damage.',
      'tower.fire.trait.1': 'Fireball',
      'tower.fire.trait.2': 'Blazing fireball',
      'tower.fire.trait.3': 'Inferno fireball',
      'tower.ice.name': 'Ice Dragon',
      'tower.ice.short': 'ice',
      'tower.ice.role': 'Chills & slows',
      'tower.ice.blurb': 'Looses ice shards that chill and slow invaders.',
      'tower.ice.trait.1': 'Chilling shard',
      'tower.ice.trait.2': 'Deep-freeze shard',
      'tower.ice.trait.3': 'Glacial shard',
      'tower.poison.name': 'Poison Dragon',
      'tower.poison.short': 'poison',
      'tower.poison.role': 'Venom over time',
      'tower.poison.blurb': 'Spits venom that deals heavy poison damage over time.',
      'tower.poison.trait.1': 'Venom spit',
      'tower.poison.trait.2': 'Potent venom',
      'tower.poison.trait.3': 'Plague venom · spreads',
      'tower.desc.fire': '{trait} · splash {splash} tiles',
      'tower.desc.ice': '{trait} · {rate} shards/s{area}',
      'tower.desc.iceArea': ' · area chill',
      'tower.desc.poison': '{trait} · {rate} spits/s{spread}',
      'tower.desc.poisonSpread': ' · spreads to nearby foes',

      /* tower panel */
      'panel.selected': 'Selected dragon',
      'panel.close': 'Close dragon panel',
      'panel.damage': 'Damage',
      'panel.rate': 'Rate',
      'panel.slow': 'Slow',
      'panel.range': 'Range',
      'panel.venom': 'Venom',
      'panel.upgrade': 'Upgrade',
      'panel.sell': 'Sell',
      'panel.fullyGrown': 'Fully Grown',
      'panel.max': 'Max',
      'panel.fullyGrownTitle': 'This dragon has reached its final form',
      'panel.upgradeTitle': 'Upgrade to Level {level} ({cost} gold) — hotkey U',
      'panel.upgradeAria': 'Upgrade to level {level} for {cost} gold',
      'panel.fullyGrownAria': 'Fully grown',
      'panel.sellTitle': 'Sell for {refund} gold — hotkey X',
      'panel.sellAria': 'Sell for {refund} gold',
      'panel.level': 'Lv. {level}',

      /* spells */
      'dock.spellsAria': 'Dragon spells',
      'spell.meteor.name': 'Meteor Storm',
      'spell.meteor.title': 'Meteor Storm (Q) — tap the path to rain fireballs',
      'spell.meteor.titleReady': 'Meteor Storm (Q) — tap the path to rain fireballs',
      'spell.frost.name': 'Frost Nova',
      'spell.frost.title': 'Frost Nova (E) — freeze all invaders for 3 seconds',
      'spell.frost.titleReady': 'Frost Nova (E) — freeze all invaders for 3 seconds',
      'spell.ready': 'Ready',
      'spell.recharging': 'Recharging',
      'spell.targeting': 'Tap the path',
      'spell.aria.cooling': '{name} — {secs} second cooldown',
      'spell.aria.targeting': '{name} — select a target on the path',
      'spell.aria.ready': '{name} — ready',
      'spell.title.cooling': '{name} ({key}) — ready in {secs}s',
      'timer.secs': '{n}s',

      /* dock notes */
      'dock.note.default': 'Pick a dragon, then tap a <b>rune tile</b> beside the path to summon it.',
      'dock.note.build': 'Tap a glowing <b>{type} rune tile</b> beside the path to summon a dragon. <b>{cost} gold</b> each.',
      'dock.note.selectedMax': 'This dragon has reached <b>maximum power</b>. Sell it to recover 70% of your gold.',
      'dock.note.selected': 'Tap the dragon again or press <b>Upgrade</b> to strengthen it, or <b>Sell</b> to recover 70% of its gold.',
      'dock.note.place': 'Place your dragons, then press <b>Start Wave {wave}</b> when ready.',

      /* intro */
      'intro.eyebrow': 'A dark fantasy tower defense',
      'intro.title': 'Lair Defense',
      'intro.tagline': 'Dungeon of the Three Eggs',
      'intro.lede': 'Human invaders are marching on your nest. Summon dragon guardians, breathe fire, frost and venom, and keep all three eggs out of their hands for fifteen waves.',
      'intro.rolesAria': 'Dragon roles',
      'intro.role.fire': 'Fire',
      'intro.role.fireDesc': 'Burst damage',
      'intro.role.ice': 'Ice',
      'intro.role.iceDesc': 'Slows invaders',
      'intro.role.poison': 'Poison',
      'intro.role.poisonDesc': 'Venom over time',
      'intro.start': 'Start Game',
      'intro.skills': 'Skills & Upgrades',
      'intro.foot.waves': '15 waves',
      'intro.foot.breeds': '3 dragon breeds',
      'intro.foot.eggs': '3 eggs to protect',

      /* pause */
      'pause.title': 'Paused',
      'pause.sub': 'The invaders will wait. Your dragons will not.',
      'pause.resume': 'Resume',
      'pause.skills': 'Skills & Upgrades',
      'pause.map': 'Level Map',
      'pause.restart': 'Restart Run',
      'pause.resumeAria': 'Resume game',
      'pause.resumeTitle': 'Resume (P)',
      'pause.pauseAria': 'Pause game',
      'pause.pauseTitle': 'Pause (P)',
      'sound.unmuteAria': 'Unmute music and sound',
      'sound.muteAria': 'Mute music and sound',
      'sound.offTitle': 'Music & sound off (M)',
      'sound.onTitle': 'Music & sound on (M)',

      /* result */
      'result.victory': 'Victory',
      'result.defeat': 'Defeat',
      'result.kicker': '{result} · Lv. {id}',
      'result.winTitle': 'The Lair Holds!',
      'result.loseTitle': 'The Nest Is Empty',
      'result.winSub': 'All fifteen waves lie broken at your gate. {level} is safe, and the invaders will remember the name of your dragons.',
      'result.loseSub': 'The last egg has been carried into the dark. Raise new guardians, rethink your runes, and take {level} back.',
      'result.wavesSurvived': 'Waves survived',
      'result.invadersSlain': 'Invaders slain',
      'result.goldEarned': 'Gold earned',
      'result.eggsSaved': 'Eggs saved',
      'result.legacyEarned': 'Legacy Gold earned',
      'result.newUnlock': 'New level unlocked · Lv. {id} · {name}',
      'result.nextLevel': 'Next level · Lv. {id} · {name}',
      'result.allCleared': 'All six levels cleared — the three worlds are yours.',
      'result.playAgain': 'Play Again',
      'result.next': 'Next Level',
      'result.map': 'Level Map',
      'result.skills': 'Skills & Upgrades',

      /* level map */
      'map.kicker': 'Campaign Map',
      'map.title': 'The Three Worlds',
      'map.sub': 'Choose a dungeon to defend. Every victory unlocks the next level.',
      'map.progressAria': 'Campaign progress',
      'map.levelsCleared': 'Levels cleared',
      'map.closeAria': 'Close Level Map',
      'map.worldLabel': 'World {roman} · {tagline}',
      'map.clearedCount': '{cleared} / {total} cleared',
      'map.state.locked': 'Locked',
      'map.state.completed': '✓ Cleared',
      'map.state.current': 'Selected',
      'map.state.open': 'Open',
      'map.aria': 'Lv. {id} {name}{state}',
      'map.aria.completed': ', cleared, replay',
      'map.aria.ready': ', ready',
      'map.aria.locked': ', locked',
      'map.routeWaves': '15 waves',
      'map.difficultyAria': 'Difficulty {d} of 5',
      'map.lastPlayed': 'Last played',

      /* skills */
      'skills.kicker': 'Ancient Dragon Lore',
      'skills.title': 'Skills & Upgrades',
      'skills.sub': 'Legacy earned in battle is kept between runs.',
      'skills.walletAria': 'Persistent gold',
      'skills.legacyGold': 'Legacy Gold',
      'skills.closeAria': 'Close Skills and Upgrades',
      'skills.gridAria': 'Upgradeable skills',
      'skills.tileAria': '{name}, level {level} of {max}',
      'skills.levelOf': 'Level {level} of {max}',
      'skills.masteredKicker': 'Mastered · Level {level} / {max}',
      'skills.current': 'Current',
      'skills.next': 'Next Level',
      'skills.upgrade': 'Upgrade',
      'skills.fullyMastered': 'Fully Mastered',
      'skills.statusLabel': 'Status',
      'skills.statusMaxed': 'Maxed',
      'skills.note.startingGoldMax': 'The vault of the ancients lies open before every run.',
      'skills.note.masteryMax': 'This dragon mastery has reached its peak.',
      'skills.note.startingGoldApply': 'Starting Gold applies to your next run.',
      'skills.note.masteryApply': 'Mastery applies immediately to your dragons.',
      'skills.note.needLegacy': 'Need {n} more Legacy Gold.',
      'skill.startingGold.name': 'Starting Gold',
      'skill.startingGold.desc': 'Ancient tribute hidden beneath the nest. Each rank adds 25 gold to your treasury whenever a new run begins.',
      'skill.fireMastery.name': 'Fire Dragon Mastery',
      'skill.fireMastery.desc': 'Kindle the ancient furnace within your fire dragons. Each rank increases their fireball damage and explosion splash radius.',
      'skill.iceMastery.name': 'Ice Dragon Mastery',
      'skill.iceMastery.desc': 'Deepen the glacial breath of your ice dragons. Each rank strengthens their slow effect and extends how long chilled invaders remain frozen.',
      'skill.poisonMastery.name': 'Poison Dragon Mastery',
      'skill.poisonMastery.desc': 'Brew deadlier venom in the lair’s deepest pits. Each rank raises poison damage and speeds up your poison dragons’ attack rate.',
      'skill.stat.startingGold': 'Starting gold',
      'skill.stat.fireDamage': 'Fireball damage',
      'skill.stat.splashRadius': 'Splash radius',
      'skill.stat.slowStrength': 'Slow strength',
      'skill.stat.freezeDuration': 'Freeze duration',
      'skill.stat.poisonDamage': 'Poison damage',
      'skill.stat.attackSpeed': 'Attack speed',

      /* waves & enemies */
      'wave.1': 'First Scouts',
      'wave.2': 'Raiding Party',
      'wave.3': 'Hedge Wizards',
      'wave.4': 'Shield Wall',
      'wave.5': 'The Vanguard',
      'wave.6': 'Arcane Advance',
      'wave.7': 'Storm of Arrows',
      'wave.8': 'Royal Legion',
      'wave.9': 'Siege of Scales',
      'wave.10': 'The Last Crusade',
      'wave.11': 'Silver Banner',
      'wave.12': 'Crimson Lance',
      'wave.13': 'Obsidian March',
      'wave.14': 'Knights of Ruin',
      'wave.15': 'The Giant King',
      'enemy.peasant': 'Peasant',
      'enemy.thief': 'Thief',
      'enemy.warrior': 'Warrior',
      'enemy.archer': 'Archer',
      'enemy.hunter': 'Hunter',
      'enemy.mage': 'Mage',
      'enemy.priest': 'Priest',
      'enemy.crusader': 'Crusader Knight',
      'enemy.templar': 'Templar Knight',
      'enemy.blackguard': 'Blackguard Knight',
      'enemy.boss': 'The Giant King',
      'enemy.elite': 'An elite {name}',
      'enemy.fireImmune': 'Fire immune',
      'enemy.poisonImmune': 'Poison immune',
      'enemy.evaded': 'Evaded',

      /* enemy book */
      'book.open': 'Enemy Book',
      'book.kicker': 'Ancient Bestiary',
      'book.title': 'Enemy Book',
      'book.closeAria': 'Close Enemy Book',
      'book.leftAria': 'Enemy portraits',
      'book.leftTitle': 'Invaders of the Lair',
      'book.rightAria': 'Enemy entry',
      'book.gridAria': 'Choose an enemy to inspect',
      'book.hint': 'Select a portrait to read its entry.',
      'book.entryTag': 'Invader Entry',
      'book.abilityLabel': 'Special Ability',
      'book.portraitAria': '{name} portrait',
      'book.desc.peasant': 'Peasant: A simple, unarmored soldier who is easily defeated by any dragon.',
      'book.desc.thief': 'Thief: Moves very quickly and can periodically hide itself to evade dragon attacks.',
      'book.desc.hunter': 'Hunter: Has quick movement and complete immunity to poison dragon attacks.',
      'book.desc.mage': 'Mage: Has complete immunity to fire dragon attacks, so it must be struck by ice or poison dragons.',
      'book.desc.priest': 'Priest: Skilled in healing magic and can quickly restore its own health while walking along the path.',
      'book.ability.peasant': 'No armor or resistances — vulnerable to every dragon.',
      'book.ability.thief': 'Stealth — becomes semi-transparent for 2 seconds and evades attacks.',
      'book.ability.hunter': 'Poison immunity — poison dragon attacks deal no damage.',
      'book.ability.mage': 'Fire immunity — fire dragon attacks deal no damage; use ice or poison.',
      'book.ability.priest': 'Regeneration — steadily heals itself while walking the path.',

      /* worlds & levels */
      'egg.Ruby': 'Ruby',
      'egg.Amethyst': 'Amethyst',
      'egg.Emerald': 'Emerald',
      'world.stone.name': 'Dark Stone Dungeon',
      'world.stone.tagline': 'Winding stone corridors beneath the old keep.',
      'world.stone.blurb': 'Ancient mortar, guttering braziers and paths that coil through the dark.',
      'world.ice.name': 'Frozen Ice Cavern',
      'world.ice.tagline': 'Glowing blue crystals and snowbound caverns.',
      'world.ice.blurb': 'Ice-slick stone, drifting snow and crystal light sharp enough to cut.',
      'world.lava.name': 'Volcanic Lava Lair',
      'world.lava.tagline': 'Molten rivers and branching enemy routes.',
      'world.lava.blurb': 'Shattered basalt split by glowing rivers — and more than one way in.',
      'level.1-1.name': 'Ashen Antechamber',
      'level.1-1.route': 'Winding stone corridor',
      'level.1-2.name': 'Collapsed Catacombs',
      'level.1-2.route': 'Twisting catacomb path',
      'level.2-1.name': 'Frostbite Hollow',
      'level.2-1.route': 'Snowbound icy path',
      'level.2-2.name': 'Glacier Vault',
      'level.2-2.route': 'Frozen glacier path',
      'level.3-1.name': 'Cinder Crossing',
      'level.3-1.route': 'Two enemy routes',
      'level.3-2.name': 'Molten Throne',
      'level.3-2.route': 'Three enemy routes',

      /* gameplay messages */
      'toast.reshaped': 'The dungeon reshaped — your defense begins anew.',
      'toast.levelStart': 'Lv. {id} · {name} — place your dragons, then start the first wave.',
      'deny.locked': 'Clear the previous level to unlock Lv. {id}.',
      'banner.waveOf': 'Wave {wave} of {total}',
      'banner.giantKing': 'The Giant King',
      'banner.giantKingSub': 'Champion of the Iron Legion',
      'egg.seized': '{who} seized the {egg} Egg! Slay the carrier to recover it.',
      'egg.flyingHome': 'The {egg} Egg is flying home — hold the line!',
      'egg.lost': '{egg} Egg lost!',
      'egg.throughGate': '{egg} Egg was carried through the gate! {remaining} remaining.',
      'egg.recovered': '{egg} Egg recovered',
      'toast.giantFallen': 'The Giant King has fallen!',
      'float.giantSlain': 'GIANT SLAIN',
      'deny.runeOnly': 'Dragons can only be summoned on glowing rune tiles beside the path.',
      'deny.notEnoughTower': 'Not enough gold for a {dragon} ({cost}).',
      'deny.maxLevel': 'This dragon is already at maximum level.',
      'deny.upgradeGold': 'Not enough gold to upgrade ({cost} needed).',
      'float.level': 'Level {level}',
      'float.goldGain': '+{amount} gold',
      'float.waveClear': 'Wave clear +{bonus}',
      'banner.waveSurvived': 'Wave {wave} survived',
      'banner.lairHolds': 'The lair holds',
      'toast.meteorCooling': 'Meteor Storm is recharging — {secs}s remaining.',
      'toast.meteorTap': 'Tap the path to call down the Meteor Storm.',
      'float.meteor': 'Meteor Storm',
      'toast.meteorCast': 'Meteor Storm rains down!',
      'toast.frostCooling': 'Frost Nova is recharging — {secs}s remaining.',
      'toast.frostNoTargets': 'No invaders on the path to freeze.',
      'toast.frostCast.one': 'Frost Nova froze {count} invader for {secs} seconds!',
      'toast.frostCast.other': 'Frost Nova froze {count} invaders for {secs} seconds!',
      'banner.victory': 'Victory',
      'banner.defeat': 'Defeat',
      'banner.eggsGone': 'The eggs are gone',
      'toast.chooseMeteorSpot': 'Choose a spot inside the dungeon for the Meteor Storm.',
      'toast.towerCost': '{dragon} costs {cost} gold — you need {missing} more.',
      'wave.gatheringTitle': 'Start Wave 1',
      'wave.gatheringSub': 'The invaders are gathering…',
      'wave.victorySub': 'All fifteen waves survived',
      'wave.defeatSub': 'The eggs are gone',
      'wave.startTitle': 'Start Wave {wave}',
      'wave.startSub': '{count} invaders · {name}',
      'wave.activeTitle': 'Wave {wave} · {name}',
      'wave.remaining.one': '{count} invader remaining',
      'wave.remaining.other': '{count} invaders remaining',
      'wave.victoryTitle': 'Victory',
      'wave.defeatTitle': 'Defeat'
    },

    ku: {
      /* meta & brand */
      'meta.title': 'پاراستنی لانە · زیندانی سێ هێلکە',
      'meta.description': 'پاراستنی لانە: زیندانی سێ هێلکە — یاریکی پاراستنی قەڵای فەنتازیای تاریک. ئەژدیهای ئاگر، سەهۆڵ و ژەهر بانگبکە بۆ پاراستنی لانەکەت لە پازدە شەپۆلی داگیرکەر.',
      'brand.title': 'پاراستنی لانە',
      'brand.subtitle': 'زیندانی سێ هێلکە',
      'canvas.entrance': 'دەروازە',
      'canvas.boss': 'پاشای زەبەلاح',

      /* hud */
      'hud.status': 'دۆخی یاری',
      'hud.levelTitle': 'قۆناغی ئێستا',
      'hud.resources': 'سەرچاوەکان',
      'hud.controls': 'کۆنترۆڵی یاری',
      'hud.levelCode': 'Lv. {id}',
      'hud.levelFull': 'Lv. {id} · {name} — {world}',
      'hud.map': 'قۆناغەکان',
      'hud.mapTitle': 'قۆناغەکان (L)',
      'hud.skills': 'بەهێزکردن',
      'hud.skillsAria': 'بەهێزکردن و بەرزکردنەوە',
      'hud.skillsTitle': 'بەهێزکردن و بەرزکردنەوە (S)',
      'hud.speedAria': 'گۆڕینی خێرایی یاری',
      'hud.speedTitle': 'خێرایی یاری (F)',
      'hud.pauseAria': 'یاری ڕابگرە',
      'hud.pauseTitle': 'ڕاگرتن (P)',
      'hud.soundAria': 'بێدەنگکردنی مۆسیقا و دەنگ',
      'hud.soundTitle': 'مۆسیقا و دەنگ (M)',
      'speed.aria': 'خێرایی یاری {speed}، دەست بنێ بۆ گۆڕین',
      'speed.title': 'خێرایی یاری {speed} (F)',
      'stat.gold': 'زێڕ',
      'stat.goldTitle': 'زێڕ — بە شکاندنی داگیرکەران بەدەست دێت',
      'stat.goldFull': 'زێڕ: {gold} — بە شکاندنی داگیرکەران بەدەست دێت',
      'stat.wave': 'شەپۆل',
      'stat.waveTitle': 'شەپۆل',
      'stat.eggs': 'هێلکەکان',
      'stat.eggsTitle': 'هێلکەکانی ئەژدیها هێشتا سەلامەتن (هێلکە ڕفێنراوەکان دەتوانرێن بگەڕێنرێنەوە!)',

      /* language toggle */
      'lang.toggle': 'کوردی / EN',
      'lang.aria': 'گۆڕینی زمان لە نێوان کوردی و ئینگلیزی',
      'lang.title': 'گۆڕینی زمان · Switch language',

      /* dock & towers */
      'dock.summonAria': 'بانگکردنی ئەژدیها',
      'dock.tower.fire.title': 'ئەژدیهای ئاگر (1) — زیانی زۆر بۆ یەک ئامانج',
      'dock.tower.ice.title': 'ئەژدیهای سەهۆڵ (2) — داگیرکەران خاو دەکاتەوە',
      'dock.tower.poison.title': 'ئەژدیهای ژەهر (3) — زیانی بەردەوام بە کات',
      'tower.fire.name': 'ئەژدیهای ئاگر',
      'tower.fire.short': 'ئاگر',
      'tower.fire.role': 'زەربەی یەک ئامانج',
      'tower.fire.blurb': 'گۆی ئاگرى تەقینەوەخواز ھەڵدەدات. زیانی زۆر بە یەک ئامانج دەگەیەنێت.',
      'tower.fire.trait.1': 'گۆی ئاگر',
      'tower.fire.trait.2': 'گۆی ئاگری گەشاوە',
      'tower.fire.trait.3': 'گۆی ئاگری دۆزەخ',
      'tower.ice.name': 'ئەژدیهای سەهۆڵ',
      'tower.ice.short': 'سەهۆڵ',
      'tower.ice.role': 'ساردکردنەوە و خاوکردنەوە',
      'tower.ice.blurb': 'پارچەی سەهۆڵ دەفرێنێت کە داگیرکەران سارد و خاو دەکەنەوە.',
      'tower.ice.trait.1': 'پارچەی ساردکەرەوە',
      'tower.ice.trait.2': 'پارچەی بەستنی قووڵ',
      'tower.ice.trait.3': 'پارچەی سەهۆڵینی',
      'tower.poison.name': 'ئەژدیهای ژەهر',
      'tower.poison.short': 'ژەهر',
      'tower.poison.role': 'ژەهر بە بەردەوامی',
      'tower.poison.blurb': 'ژەهر دەڕێژێت کە بە بەردەوامی زیانی زۆر دەگەیەنێت.',
      'tower.poison.trait.1': 'تافی ژەهر',
      'tower.poison.trait.2': 'ژەهرى بەهێز',
      'tower.poison.trait.3': 'ژەهرى پەتایی · بڵاودەبێتەوە',
      'tower.desc.fire': '{trait} · بڵاوە {splash} خانە',
      'tower.desc.ice': '{trait} · {rate} پارچە/چرکە{area}',
      'tower.desc.iceArea': ' · ساردکردنەوەی ناوچە',
      'tower.desc.poison': '{trait} · {rate} تاف/چرکە{spread}',
      'tower.desc.poisonSpread': ' · بۆ دوژمنانی نزیک بڵاودەبێتەوە',

      /* tower panel */
      'panel.selected': 'ئەژدیهای هەڵبژێردراو',
      'panel.close': 'داخستنی پانێڵی ئەژدیها',
      'panel.damage': 'زیان',
      'panel.rate': 'خێرایی',
      'panel.slow': 'خاوکردنەوە',
      'panel.range': 'مەودا',
      'panel.venom': 'ژەهر',
      'panel.upgrade': 'بەرزکردنەوە',
      'panel.sell': 'فرۆشتن',
      'panel.fullyGrown': 'گەیشتووەتە لوتکە',
      'panel.max': 'زۆرترین',
      'panel.fullyGrownTitle': 'ئەم ئەژدیهایە گەیشتووەتە شێوەی کۆتایی خۆی',
      'panel.upgradeTitle': 'بەرزکردنەوە بۆ ئاستی {level} ({cost} زێڕ) — کلیلەکە U',
      'panel.upgradeAria': 'بەرزکردنەوە بۆ ئاستی {level} بە {cost} زێڕ',
      'panel.fullyGrownAria': 'گەیشتووەتە لوتکە',
      'panel.sellTitle': 'بفرۆشە بە {refund} زێڕ — کلیلەکە X',
      'panel.sellAria': 'بفرۆشە بە {refund} زێڕ',
      'panel.level': 'Lv. {level}',

      /* spells */
      'dock.spellsAria': 'جادووەکانی ئەژدیها',
      'spell.meteor.name': 'بارانی نەیزەک',
      'spell.meteor.title': 'بارانی نەیزەک (Q) — دەست بنێ بە ڕێڕەوەکە بۆ باراندنی گۆی ئاگر',
      'spell.meteor.titleReady': 'بارانی نەیزەک (Q) — دەست بنێ بە ڕێڕەوەکە بۆ باراندنی گۆی ئاگر',
      'spell.frost.name': 'سەهۆڵبەندان',
      'spell.frost.title': 'سەهۆڵبەندان (E) — هەموو داگیرکەران بۆ 3 چرکە ببەستە',
      'spell.frost.titleReady': 'سەهۆڵبەندان (E) — هەموو داگیرکەران بۆ 3 چرکە ببەستە',
      'spell.ready': 'ئامادە',
      'spell.recharging': 'پڕکردنەوە',
      'spell.targeting': 'دەست بنێ بە ڕێڕەوەکە',
      'spell.aria.cooling': '{name} — {secs} چرکە ماوە',
      'spell.aria.targeting': '{name} — شوێنێک لە ڕێڕەوەکە هەڵبژێرە',
      'spell.aria.ready': '{name} — ئامادە',
      'spell.title.cooling': '{name} ({key}) — {secs} چرکە تر ئامادە دەبێت',
      'timer.secs': '{n}چ',

      /* dock notes */
      'dock.note.default': 'ئەژدیهایەک هەڵبژێرە، پاشان دەست بنێ بە <b>خانەی نیشانە</b>ی لای ڕێڕەوەکە بۆ بانگکردنی.',
      'dock.note.build': 'دەست بنێ بە <b>خانەی نیشانەی {type}</b>ی گەشاوەی لای ڕێڕەوەکە بۆ بانگکردنی ئەژدیها. هەریەکە <b>{cost} زێڕ</b>.',
      'dock.note.selectedMax': 'ئەم ئەژدیهایە گەیشتووەتە <b>زۆرترین هێز</b>. بیفرۆشە بۆ وەرگرتنەوەی 70%ی زێڕەکەت.',
      'dock.note.selected': 'دووبارە دەست بنێ بە ئەژدیهایەکە یان <b>بەرزکردنەوە</b> دابگرە بۆ بەهێزکردنی، یان <b>فرۆشتن</b> بۆ وەرگرتنەوەی 70%ی زێڕەکەی.',
      'dock.note.place': 'ئەژدیهاکانت دابنێ، پاشان کاتێک ئامادە بوویت <b>شەپۆلی {wave} دەست پێبکە</b>.',

      /* intro */
      'intro.eyebrow': 'یاری پاراستنی قەڵای فەنتازیای تاریک',
      'intro.title': 'پاراستنی لانە',
      'intro.tagline': 'زیندانی سێ هێلکە',
      'intro.lede': 'داگیرکەرانی مرۆڤ بەرەو لانەکەت ڕێپێوان دەکەن. ئەژدیهای قەڵاوان بانگبکە، ئاگر و سەهۆڵ و ژەهر بفڕێنە، و هەر سێ هێلکەکە بۆ پازدە شەپۆل لە دەستیان بپارێزە.',
      'intro.rolesAria': 'ڕۆڵی ئەژدیهاکان',
      'intro.role.fire': 'ئاگر',
      'intro.role.fireDesc': 'زیانی زۆر',
      'intro.role.ice': 'سەهۆڵ',
      'intro.role.iceDesc': 'داگیرکەران خاو دەکاتەوە',
      'intro.role.poison': 'ژەهر',
      'intro.role.poisonDesc': 'ژەهر بە بەردەوامی',
      'intro.start': 'یاری کردن',
      'intro.skills': 'بەهێزکردن و بەرزکردنەوە',
      'intro.foot.waves': '15 شەپۆل',
      'intro.foot.breeds': '3 جۆری ئەژدیها',
      'intro.foot.eggs': '3 هێلکە بۆ پاراستن',

      /* pause */
      'pause.title': 'یاری ڕاگیرا',
      'pause.sub': 'داگیرکەران چاوەڕێ دەکەن. ئەژدیهاکانت نا.',
      'pause.resume': 'بەردەوامبوون',
      'pause.skills': 'بەهێزکردن و بەرزکردنەوە',
      'pause.map': 'نەخشەی قۆناغەکان',
      'pause.restart': 'دەستپێکردنەوەی یاری',
      'pause.resumeAria': 'یاری بەردەوام بکە',
      'pause.resumeTitle': 'بەردەوامبوون (P)',
      'pause.pauseAria': 'یاری ڕابگرە',
      'pause.pauseTitle': 'ڕاگرتن (P)',
      'sound.unmuteAria': 'دەنگ و مۆسیقا بکەرەوە',
      'sound.muteAria': 'دەنگ و مۆسیقا بێدەنگ بکە',
      'sound.offTitle': 'مۆسیقا و دەنگ کوژاوە (M)',
      'sound.onTitle': 'مۆسیقا و دەنگ کارایە (M)',

      /* result */
      'result.victory': 'سەرکەوتن',
      'result.defeat': 'دۆڕان',
      'result.kicker': '{result} · Lv. {id}',
      'result.winTitle': 'لانەکە بەرەنگاری بووەوە!',
      'result.loseTitle': 'لانەکە بەتاڵە',
      'result.winSub': 'هەموو پازدە شەپۆلەکە لە بەردەم دەروازەکەت شکێندران. {level} سەلامەتە، و داگیرکەران ناوی ئەژدیهاکانت لەبیر ناکەن.',
      'result.loseSub': 'دوایین هێلکە بۆ ناو تاریکییەکە ڕفێنرا. پارێزەرانی نوێ بانگبکە، بیر لە نیشانەکانت بکەرەوە، و {level} بگەڕێنەوە.',
      'result.wavesSurvived': 'شەپۆلەکان',
      'result.invadersSlain': 'داگیرکەرانی کوژراو',
      'result.goldEarned': 'زێڕی بەدەستهاتوو',
      'result.eggsSaved': 'هێلکەکانی پارێزراو',
      'result.legacyEarned': 'زێڕی میراتی بەدەستهاتوو',
      'result.newUnlock': 'قۆناغی نوێ کرایەوە · Lv. {id} · {name}',
      'result.nextLevel': 'قۆناغی داهاتوو · Lv. {id} · {name}',
      'result.allCleared': 'هەر شەش قۆناغەکە تەواو بوون — هەر سێ جیهانەکە هی تۆن.',
      'result.playAgain': 'یاری کردنەوە',
      'result.next': 'قۆناغی داهاتوو',
      'result.map': 'نەخشەی قۆناغەکان',
      'result.skills': 'بەهێزکردن و بەرزکردنەوە',

      /* level map */
      'map.kicker': 'هەر سێ جیهانەکە',
      'map.title': 'قۆناغەکان',
      'map.sub': 'زیندانێک هەڵبژێرە بۆ پاراستن. هەر سەرکەوتنێک قۆناغی داهاتوو دەکاتەوە.',
      'map.progressAria': 'بەرەوپێشچوونی کەمپین',
      'map.levelsCleared': 'قۆناغە تەواوکراوەکان',
      'map.closeAria': 'داخستنی نەخشەی قۆناغەکان',
      'map.worldLabel': 'جیهانی {roman} · {tagline}',
      'map.clearedCount': '{cleared} / {total} تەواوکراو',
      'map.state.locked': 'داخراو',
      'map.state.completed': '✓ تەواوکراو',
      'map.state.current': 'هەڵبژێردراو',
      'map.state.open': 'کراوە',
      'map.aria': 'Lv. {id} {name}{state}',
      'map.aria.completed': '، تەواوکراوە، دووبارە یاری بکە',
      'map.aria.ready': '، ئامادە',
      'map.aria.locked': '، داخراو',
      'map.routeWaves': '15 شەپۆل',
      'map.difficultyAria': 'سەختی {d} لە 5',
      'map.lastPlayed': 'دوایین یاری',

      /* skills */
      'skills.kicker': 'زانستی کۆنی ئەژدیهاکان',
      'skills.title': 'بەهێزکردن و بەرزکردنەوە',
      'skills.sub': 'میراتی بەدەستهاتوو لە شەڕدا لە نێوان یارییەکاندا دەمێنێتەوە.',
      'skills.walletAria': 'زێڕی هەمیشەیی',
      'skills.legacyGold': 'زێڕی میراتی',
      'skills.closeAria': 'داخستنی بەهێزکردن و بەرزکردنەوە',
      'skills.gridAria': 'بەهێزکردنەکانی بەرزکراوە',
      'skills.tileAria': '{name}، ئاستی {level} لە {max}',
      'skills.levelOf': 'ئاستی {level} لە {max}',
      'skills.masteredKicker': 'تەواوکراو · ئاستی {level} / {max}',
      'skills.current': 'ئێستا',
      'skills.next': 'ئاستی داهاتوو',
      'skills.upgrade': 'بەرزکردنەوە',
      'skills.fullyMastered': 'بە تەواوی تەواوکراو',
      'skills.statusLabel': 'دۆخ',
      'skills.statusMaxed': 'زۆرترین',
      'skills.note.startingGoldMax': 'خەزێنەی کۆنەکان بەردەم هەموو یارییەکدا کراوەیە.',
      'skills.note.masteryMax': 'ئەم شارەزاییەی ئەژدیها گەیشتووەتە لوتکەی خۆی.',
      'skills.note.startingGoldApply': 'زێڕی دەستپێک بۆ یاریی داهاتووت جێبەجێ دەبێت.',
      'skills.note.masteryApply': 'شارەزایی دەستبەجێ بۆ ئەژدیهاکانت جێبەجێ دەبێت.',
      'skills.note.needLegacy': '{n} زێڕی میراتی تر پێویستە.',
      'skill.startingGold.name': 'زێڕی دەستپێک',
      'skill.startingGold.desc': 'باجی کۆن کە لە ژێر لانەکەدا شاردراوە. هەر ئاستێک 25 زێڕ زیاد دەکات بۆ خەزێنەکەت کاتێک یارییەکی نوێ دەست پێدەکات.',
      'skill.fireMastery.name': 'شارەزایی ئەژدیهای ئاگر',
      'skill.fireMastery.desc': 'کورەی کۆن لە ناو ئەژدیهاکانی ئاگرتدا داگیرسێنە. هەر ئاستێک زیانی گۆی ئاگر و تیشکی تەقینەوەکەیان زیاد دەکات.',
      'skill.iceMastery.name': 'شارەزایی ئەژدیهای سەهۆڵ',
      'skill.iceMastery.desc': 'هەناسەی سەهۆڵینی ئەژدیهاکانی سەهۆڵت قووڵتر بکە. هەر ئاستێک کاریگەری خاوکردنەوەکەیان بەهێزتر دەکات و ماوەی بەستنەوەی داگیرکەرانی ساردکراو درێژتر دەکات.',
      'skill.poisonMastery.name': 'شارەزایی ئەژدیهای ژەهر',
      'skill.poisonMastery.desc': 'ژەهرێکی کوشندەتر لە قووڵترین چاڵەکانی لانەکە ئامادە بکە. هەر ئاستێک زیانی ژەهر زیاد دەکات و خێرایی هێرشی ئەژدیهاکانی ژەهر خێراتر دەکات.',
      'skill.stat.startingGold': 'زێڕی دەستپێک',
      'skill.stat.fireDamage': 'زیانی گۆی ئاگر',
      'skill.stat.splashRadius': 'ڕادیوسی بڵاوبوونەوە',
      'skill.stat.slowStrength': 'هێزی خاوکردنەوە',
      'skill.stat.freezeDuration': 'ماوەی بەستنەوە',
      'skill.stat.poisonDamage': 'زیانی ژەهر',
      'skill.stat.attackSpeed': 'خێرایی هێرش',

      /* waves & enemies */
      'wave.1': 'یەکەم سیخوڕەکان',
      'wave.2': 'گرووپی دەستدرێژی',
      'wave.3': 'جادووگەرە کێوییەکان',
      'wave.4': 'دیواری قەڵغان',
      'wave.5': 'پێشەنگی سوپا',
      'wave.6': 'پێشڕەوی جادوویی',
      'wave.7': 'ڕەشەبای تیر',
      'wave.8': 'لیژیۆنی شاهانە',
      'wave.9': 'گەمارۆی پوولەکان',
      'wave.10': 'کۆتا خاچبەرزی',
      'wave.11': 'ئاڵای زیوین',
      'wave.12': 'ڕمە سوورەکە',
      'wave.13': 'ڕێپێوانی ئۆبسیندیان',
      'wave.14': 'سوپاسالارانی وێرانکاری',
      'wave.15': 'پاشای زەبەلاح',
      'enemy.peasant': 'فلاح',
      'enemy.thief': 'دز',
      'enemy.warrior': 'شەڕکەر',
      'enemy.archer': 'تیرەنداز',
      'enemy.hunter': 'ڕاوچی',
      'enemy.mage': 'جادووگەر',
      'enemy.priest': 'قەشە',
      'enemy.crusader': 'سوپاسالاری خاچی',
      'enemy.templar': 'سوپاسالاری تەمپلار',
      'enemy.blackguard': 'سوپاسالاری ڕەشپۆش',
      'enemy.boss': 'پاشای زەبەلاح',
      'enemy.elite': 'ئەلیتی {name}',
      'enemy.fireImmune': 'ئاگر کاریگەر نییە',
      'enemy.poisonImmune': 'ژەهر کاریگەر نییە',
      'enemy.evaded': 'خۆدزینەوە',

      /* enemy book */
      'book.open': 'کتێبی دوژمنەکان',
      'book.kicker': 'بەستێری کۆن',
      'book.title': 'کتێبی دوژمنەکان',
      'book.closeAria': 'داخستنی کتێبی دوژمنەکان',
      'book.leftAria': 'وێنەکانی دوژمنەکان',
      'book.leftTitle': 'داگیرکەرانی لانەکە',
      'book.rightAria': 'زانیاری دوژمن',
      'book.gridAria': 'دوژمنێک هەڵبژێرە بۆ بینین',
      'book.hint': 'وێنەیەک هەڵبژێرە بۆ خوێندنەوەی زانیارییەکەی.',
      'book.entryTag': 'زانیاری داگیرکەر',
      'book.abilityLabel': 'توانا / بەرگری تایبەت',
      'book.portraitAria': 'وێنەی {name}',
      'book.desc.peasant': 'جوتیار: سەربازێکی سادە و بێ زرێیە، بە ئاسانی بە هەموو ئەژدیهایەک لەناودەچێت.',
      'book.desc.thief': 'دز: زۆر بە خێرایی دەجوڵێت و دەتوانێت بە شێوەیەکی کاتی خۆی بشارێتەوە بۆ خۆدزینەوە لە هێرشی ئەژدیهاکان.',
      'book.desc.hunter': 'ڕاوچی: خاوەنی جوڵەیەکی خێرایە و بەرگری تەواوی هەیە دژی هێرشی ئەژدیهای ژەهر.',
      'book.desc.mage': 'جادووگەر: بەرگری تەواوی هەیە دژی هێرشی ئەژدیهای ئاگر، بۆیە دەبێت بە ئەژدیهای سەهۆڵ یان ژەهر لێی بدرێت.',
      'book.desc.priest': 'قەشە: شارەزایە لە جادووی چارەسەر و دەتوانێت بە خێرایی خۆی چاک بکاتەوە لە کاتی ڕۆیشتن لەسەر ڕێگاکە.',
      'book.ability.peasant': 'بێ زرێ و بێ بەرگری — بەرامبەر هەموو ئەژدیهایەک لاوازە.',
      'book.ability.thief': 'خۆشاردنەوە — بۆ ٢ چرکە نیمچە شەفاف دەبێت و خۆی لە هێرش دەدزێت.',
      'book.ability.hunter': 'بەرگری ژەهر — هێرشی ئەژدیهای ژەهر هیچ کاریگەرییەکی نییە.',
      'book.ability.mage': 'بەرگری ئاگر — هێرشی ئەژدیهای ئاگر کاریگەر نییە؛ سەهۆڵ یان ژەهر بەکاربهێنە.',
      'book.ability.priest': 'خۆچاککردنەوە — لە کاتی ڕۆیشتن لەسەر ڕێگاکە خۆی بەردەوام چاک دەکاتەوە.',

      /* worlds & levels */
      'egg.Ruby': 'یاقووت',
      'egg.Amethyst': 'ئەمەتیست',
      'egg.Emerald': 'زمڕوود',
      'world.stone.name': 'زیندانی بەردی تاریک',
      'world.stone.tagline': 'ڕاڕەوە پێچدارەکانی بەردین لە ژێر قەڵای کۆن.',
      'world.stone.blurb': 'قەڵای کۆن، چرای ئاگرین و ڕێڕەو کە لە ناو تاریکییەکەدا دەپێچنەوە.',
      'world.ice.name': 'ئەشکەوتی سەهۆڵی بەستوو',
      'world.ice.tagline': 'بلوورەکانی شینى گەشاوە و ئەشکەوتی بەفراوی.',
      'world.ice.blurb': 'بەردی سلیپ و سەهۆڵین، بەفری هەڵفڕیو و ڕووناکی بلوور کە تیژە و دەبڕێت.',
      'world.lava.name': 'لانەی لاڤای ئاگرین',
      'world.lava.tagline': 'ڕووبارەکانی توواوە و ڕێڕەوی چەند لقەی دوژمن.',
      'world.lava.blurb': 'بازاڵتی شکاو بە ڕووباری گەشاوە دابەش کراوە — و زیاتر لە یەک ڕێگا هەیە.',
      'level.1-1.name': 'پێشەھۆڵی خۆڵەمێشی',
      'level.1-1.route': 'ڕاڕەوی بەردینی پێچدار',
      'level.1-2.name': 'گۆڕەبەرەکانی ڕووخاو',
      'level.1-2.route': 'ڕێڕەوی پێچدارى گۆڕەبەر',
      'level.2-1.name': 'چاڵی سەهۆڵبەست',
      'level.2-1.route': 'ڕێڕەوی بەفراوی و سەهۆڵین',
      'level.2-2.name': 'خەزێنەی گلیشیێر',
      'level.2-2.route': 'ڕێڕەوی گلیشیێری بەستوو',
      'level.3-1.name': 'پەڕینەوەی خۆڵەمێشی گەرم',
      'level.3-1.route': 'دوو ڕێڕەوی دوژمن',
      'level.3-2.name': 'تەختی توواوە',
      'level.3-2.route': 'سێ ڕێڕەوی دوژمن',

      /* gameplay messages */
      'toast.reshaped': 'زیندانەکە گۆڕدرا — بەرگرییەکەت لە نوێوە دەست پێدەکات.',
      'toast.levelStart': 'Lv. {id} · {name} — ئەژدیهاکانت دابنێ، پاشان یەکەم شەپۆل دەست پێبکە.',
      'deny.locked': 'قۆناغی پێشوو تەواو بکە بۆ کردنەوەی Lv. {id}.',
      'banner.waveOf': 'شەپۆلی {wave} لە {total}',
      'banner.giantKing': 'پاشای زەبەلاح',
      'banner.giantKingSub': 'پاڵەوانی لیژیۆنی ئاسنین',
      'egg.seized': '{who} هێلکەی {egg}ی ڕفاند! بکوژەرەکە بکوژە بۆ گەڕاندنەوەی.',
      'egg.flyingHome': 'هێلکەی {egg} بەرەو ماڵەوە دەفڕێت — ڕێڕەوەکە بپارێزە!',
      'egg.lost': 'هێلکەی {egg} ون بوو!',
      'egg.throughGate': 'هێلکەی {egg} بە دەروازەکەدا ڕفێنرا! {remaining} ماوە.',
      'egg.recovered': 'هێلکەی {egg} گەڕێنرایەوە',
      'toast.giantFallen': 'پاشای زەبەلاح کەوت!',
      'float.giantSlain': 'زەبەلاح کوژرا',
      'deny.runeOnly': 'ئەژدیها تەنها لەسەر خانەکانی نیشانەی گەشاوەی لای ڕێڕەوەکە دەتوانرێت بانگ بکرێت.',
      'deny.notEnoughTower': 'زێڕی پێویست نییە بۆ {dragon} ({cost}).',
      'deny.maxLevel': 'ئەم ئەژدیهایە پێشتر گەیشتووەتە زۆرترین ئاست.',
      'deny.upgradeGold': 'زێڕی پێویست نییە بۆ بەرزکردنەوە ({cost} پێویستە).',
      'float.level': 'ئاستی {level}',
      'float.goldGain': '+{amount} زێڕ',
      'float.waveClear': 'شەپۆل تەواو +{bonus}',
      'banner.waveSurvived': 'شەپۆلی {wave} بە سەرکەوتوویی تێپەڕێنرا',
      'banner.lairHolds': 'لانەکە بەرەنگاری بووەوە',
      'toast.meteorCooling': 'بارانی نەیزەک پڕ دەکرێتەوە — {secs} چرکە ماوە.',
      'toast.meteorTap': 'دەست بنێ بە ڕێڕەوەکە بۆ بانگکردنی بارانی نەیزەک.',
      'float.meteor': 'بارانی نەیزەک',
      'toast.meteorCast': 'بارانی نەیزەک دەبارێت!',
      'toast.frostCooling': 'سەهۆڵبەندان پڕ دەکرێتەوە — {secs} چرکە ماوە.',
      'toast.frostNoTargets': 'هیچ داگیرکەرێک لە ڕێڕەوەکەدا نییە بۆ بەستنەوە.',
      'toast.frostCast.one': 'سەهۆڵبەندان {count} داگیرکەری بۆ {secs} چرکە بەستەوە!',
      'toast.frostCast.other': 'سەهۆڵبەندان {count} داگیرکەری بۆ {secs} چرکە بەستەوە!',
      'banner.victory': 'سەرکەوتن',
      'banner.defeat': 'دۆڕان',
      'banner.eggsGone': 'هێلکەکان لەناو چوون',
      'toast.chooseMeteorSpot': 'شوێنێک لە ناو زیندانەکە هەڵبژێرە بۆ بارانی نەیزەک.',
      'toast.towerCost': '{dragon} {cost} زێڕە — {missing} زێڕی تر پێویستە.',
      'wave.gatheringTitle': 'دەستپێکردنی شەپۆلی 1',
      'wave.gatheringSub': 'داگیرکەران کۆ دەبنەوە…',
      'wave.victorySub': 'هەموو پازدە شەپۆلەکە بە سەرکەوتوویی تێپەڕێنران',
      'wave.defeatSub': 'هێلکەکان لەناو چوون',
      'wave.startTitle': 'دەستپێکردنی شەپۆلی {wave}',
      'wave.startSub': '{count} داگیرکەر · {name}',
      'wave.activeTitle': 'شەپۆلی {wave} · {name}',
      'wave.remaining.one': '{count} داگیرکەر ماوە',
      'wave.remaining.other': '{count} داگیرکەر ماوە',
      'wave.victoryTitle': 'سەرکەوتن',
      'wave.defeatTitle': 'دۆڕان'
    }
  };

  function readLang() {
    try {
      const saved = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (saved && LANGS.indexOf(saved) >= 0) return saved;
    } catch (err) {
      /* storage can be unavailable in private mode */
    }
    return 'en';
  }

  let current = readLang();

  function t(key, vars) {
    const table = DICT[current] || DICT.en;
    let value = table[key];
    if (value == null) value = DICT.en[key];
    if (value == null) return key;
    if (vars) {
      value = value.replace(/\{(\w+)\}/g, function (match, name) {
        return vars[name] != null ? String(vars[name]) : match;
      });
    }
    return value;
  }

  function applyLanguage(notify) {
    const root = document.documentElement;
    const ku = current === 'ku';
    root.lang = ku ? 'ckb' : 'en';
    root.dir = ku ? 'rtl' : 'ltr';
    root.classList.toggle('lang-ku', ku);
    root.classList.toggle('lang-en', !ku);

    const title = document.querySelector('title');
    if (title) title.textContent = t('meta.title');
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('meta.description'));

    const textNodes = document.querySelectorAll('[data-i18n]');
    for (const node of textNodes) {
      const key = node.getAttribute('data-i18n');
      if (key) node.textContent = t(key);
    }
    const htmlNodes = document.querySelectorAll('[data-i18n-html]');
    for (const node of htmlNodes) {
      const key = node.getAttribute('data-i18n-html');
      if (key) node.innerHTML = t(key);
    }
    const titleNodes = document.querySelectorAll('[data-i18n-title]');
    for (const node of titleNodes) {
      const key = node.getAttribute('data-i18n-title');
      if (key) node.title = t(key);
    }
    const ariaNodes = document.querySelectorAll('[data-i18n-aria]');
    for (const node of ariaNodes) {
      const key = node.getAttribute('data-i18n-aria');
      if (key) node.setAttribute('aria-label', t(key));
    }

    if (notify !== false) {
      try {
        global.dispatchEvent(new CustomEvent('lair:language', { detail: { lang: current } }));
      } catch (err) {
        const ev = document.createEvent('Event');
        ev.initEvent('lair:language', true, true);
        global.dispatchEvent(ev);
      }
    }
  }

  function setLang(lang, opts) {
    if (LANGS.indexOf(lang) < 0) lang = 'en';
    const silent = opts && opts.silent;
    current = lang;
    try {
      if (global.localStorage) global.localStorage.setItem(STORAGE_KEY, current);
    } catch (err) {
      /* ignore storage errors */
    }
    applyLanguage(!silent);
    return current;
  }

  function toggleLang() {
    return setLang(current === 'ku' ? 'en' : 'ku');
  }

  /* Data helpers keep the English game data intact while rendering localized labels. */
  function towerName(type) { return t('tower.' + type + '.name'); }
  function towerShort(type) { return t('tower.' + type + '.short'); }
  function towerRole(type) { return t('tower.' + type + '.role'); }
  function towerBlurb(type) { return t('tower.' + type + '.blurb'); }
  function towerTrait(type, level) { return t('tower.' + type + '.trait.' + level); }
  function eggName(name) { return t('egg.' + name); }
  function enemyName(type) { return t('enemy.' + type); }
  function waveName(number) { return t('wave.' + number); }
  function worldName(world) { return t('world.' + world.id + '.name'); }
  function worldTagline(world) { return t('world.' + world.id + '.tagline'); }
  function worldBlurb(world) { return t('world.' + world.id + '.blurb'); }
  function levelName(level) { return t('level.' + level.id + '.name'); }
  function levelRoute(level) { return t('level.' + level.id + '.route'); }
  function skillName(key) { return t('skill.' + key + '.name'); }
  function skillDesc(key) { return t('skill.' + key + '.desc'); }

  const api = {
    STORAGE_KEY,
    LANGS,
    DICT,
    get lang() { return current; },
    isRTL() { return current === 'ku'; },
    t,
    setLang,
    toggleLang,
    applyLanguage,
    towerName,
    towerShort,
    towerRole,
    towerBlurb,
    towerTrait,
    eggName,
    enemyName,
    waveName,
    worldName,
    worldTagline,
    worldBlurb,
    levelName,
    levelRoute,
    skillName,
    skillDesc
  };

  global.I18n = api;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { applyLanguage(false); });
  } else {
    applyLanguage(false);
  }
})(window);
