/**
 * Syntax Fixer — State Management, Scoring, Ranks, Badges, Wardrobe & Presenter Isolation
 * Single versioned localStorage key: syntaxFixer.v1
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'syntaxFixer.v1';
  var SCHEMA_VERSION = 1;

  var DIFFICULTIES = {
    beginner: {
      id: 'beginner',
      label: 'Beginner Detective',
      allowance: 2,
      multiplier: 1.0,
      hintTier3Cost: 0,
      maxHints: 3,
      spotlightOnLoad: true,
      spotlightAfterFail: true,
      markerStyle: 'full' // squiggle + gutter + line tint
    },
    junior: {
      id: 'junior',
      label: 'Junior Detective',
      allowance: 1,
      multiplier: 1.0,
      hintTier3Cost: 5,
      maxHints: 3,
      spotlightOnLoad: false,
      spotlightAfterFail: true,
      markerStyle: 'standard' // squiggle + gutter
    },
    master: {
      id: 'master',
      label: 'Master Detective',
      allowance: 1,
      multiplier: 1.5,
      hintTier3Cost: 0,
      maxHints: 2, // tier 3 unavailable
      spotlightOnLoad: false,
      spotlightAfterFail: false,
      markerStyle: 'gutter' // gutter marker only
    }
  };

  var RANKS = [
    { name: 'Rookie', minXp: 0 },
    { name: 'Junior Detective', minXp: 300 },
    { name: 'Senior Detective', minXp: 800 },
    { name: 'Chief Syntax Officer', minXp: 1400 }
  ];

  var BADGE_DEFS = [
    {
      id: 'first_fix',
      title: 'First Fix',
      desc: 'Complete any mission in the Code Kingdom.'
    },
    {
      id: 'semicolon_hunter',
      title: 'Semicolon Hunter',
      desc: 'Complete Levels 1, 6, and 7.'
    },
    {
      id: 'brace_master',
      title: 'Brace Master',
      desc: 'Complete Levels 3, 7, and 8.'
    },
    {
      id: 'header_hero',
      title: 'Header Hero',
      desc: 'Complete Levels 4 and 9.'
    },
    {
      id: 'no_hints_hero',
      title: 'No-Hints Hero',
      desc: 'Complete 3 levels in a row without using any hints.'
    },
    {
      id: 'speedy_sleuth',
      title: 'Speedy Sleuth',
      desc: 'Solve any non-boss level within its par time.'
    },
    {
      id: 'perfectionist',
      title: 'Perfectionist',
      desc: 'Earn 3 stars on all 10 levels.'
    },
    {
      id: 'boss_slayer',
      title: 'Boss Slayer',
      desc: 'Defeat The Glitch in Level 10.'
    },
    {
      id: 'case_collector',
      title: 'Case Collector',
      desc: 'Unlock all 10 Detective\'s Case Notes.'
    }
  ];

  var SHOP_ITEMS = [
    {
      id: 'mint_cap',
      name: 'Mint Cap',
      slot: 'cap',
      cost: 45,
      desc: 'A crisp mint-green detective cap that matches Bit\'s lab gear.'
    },
    {
      id: 'round_glasses',
      name: 'Round Glasses',
      slot: 'glasses',
      cost: 50,
      desc: 'Shiny round detective specs for spotting sneaky semicolons.'
    },
    {
      id: 'golden_cap',
      name: 'Golden Cap',
      slot: 'cap',
      cost: 70,
      desc: 'A gleaming sunny-gold cap worn by elite Code Kingdom sleuths.'
    },
    {
      id: 'star_scarf',
      name: 'Star Scarf',
      slot: 'scarf',
      cost: 85,
      desc: 'A cozy coral-and-star detective scarf.'
    },
    {
      id: 'rainbow_antenna',
      name: 'Rainbow Antenna Glow',
      slot: 'antenna',
      cost: 120,
      desc: 'Charges Bit\'s antenna orb with a bright multi-color beacon!'
    }
  ];

  function createDefaultLevelsMap() {
    var map = {};
    for (var i = 1; i <= 10; i++) {
      map[String(i)] = {
        completed: false,
        bestStars: 0,
        bestXp: 0,
        bestTimeSec: null
      };
    }
    return map;
  }

  function createDefaultState() {
    return {
      version: SCHEMA_VERSION,
      playerName: 'Detective',
      difficulty: 'junior',
      xp: 0,
      coins: 0,
      totalScore: 0,
      noHintStreak: 0,
      noHintLevelIds: [],
      lastNoHintLevelId: null,
      levels: createDefaultLevelsMap(),
      badges: [],
      caseNotes: [],
      ownedCosmetics: [],
      equippedCosmetics: {
        cap: null,
        glasses: null,
        scarf: null,
        antenna: null
      },
      settings: {
        masterMute: false,
        musicEnabled: true,
        sfxEnabled: true
      },
      flags: {
        introSeen: false,
        tutorialSeen: false,
        difficultyPicked: false
      }
    };
  }

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function validateStateShape(raw) {
    var def = createDefaultState();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      return def;
    }
    if (raw.version !== SCHEMA_VERSION) {
      return def;
    }

    var state = createDefaultState();

    if (typeof raw.playerName === 'string' && raw.playerName.trim().length > 0) {
      state.playerName = raw.playerName.trim().slice(0, 32);
    }
    if (typeof raw.difficulty === 'string' && DIFFICULTIES[raw.difficulty]) {
      state.difficulty = raw.difficulty;
    }
    if (typeof raw.xp === 'number' && isFinite(raw.xp) && raw.xp >= 0) {
      state.xp = Math.round(raw.xp);
    }
    if (typeof raw.coins === 'number' && isFinite(raw.coins) && raw.coins >= 0) {
      state.coins = Math.round(raw.coins);
    }
    if (typeof raw.noHintStreak === 'number' && isFinite(raw.noHintStreak) && raw.noHintStreak >= 0) {
      state.noHintStreak = Math.floor(raw.noHintStreak);
    }
    if (typeof raw.lastNoHintLevelId === 'number' && raw.lastNoHintLevelId >= 1 && raw.lastNoHintLevelId <= 10) {
      state.lastNoHintLevelId = Math.floor(raw.lastNoHintLevelId);
    }
    if (Array.isArray(raw.noHintLevelIds)) {
      raw.noHintLevelIds.forEach(function (n) {
        var num = Number(n);
        if (num >= 1 && num <= 10 && Math.floor(num) === num && state.noHintLevelIds.indexOf(num) === -1) {
          state.noHintLevelIds.push(num);
        }
      });
    } else if (state.lastNoHintLevelId !== null) {
      state.noHintLevelIds.push(state.lastNoHintLevelId);
    }

    // Levels 1..10 field-by-field validation
    if (raw.levels && typeof raw.levels === 'object') {
      for (var i = 1; i <= 10; i++) {
        var key = String(i);
        var srcLvl = raw.levels[key];
        if (srcLvl && typeof srcLvl === 'object') {
          state.levels[key].completed = Boolean(srcLvl.completed);
          if (typeof srcLvl.bestStars === 'number' && isFinite(srcLvl.bestStars)) {
            state.levels[key].bestStars = Math.max(0, Math.min(3, Math.floor(srcLvl.bestStars)));
          }
          if (typeof srcLvl.bestXp === 'number' && isFinite(srcLvl.bestXp) && srcLvl.bestXp >= 0) {
            state.levels[key].bestXp = Math.round(srcLvl.bestXp);
          }
          if (typeof srcLvl.bestTimeSec === 'number' && isFinite(srcLvl.bestTimeSec) && srcLvl.bestTimeSec >= 0) {
            state.levels[key].bestTimeSec = Math.round(srcLvl.bestTimeSec);
          }
        }
      }
    }

    // Badges
    var validBadgeIds = {};
    BADGE_DEFS.forEach(function (b) { validBadgeIds[b.id] = true; });
    if (Array.isArray(raw.badges)) {
      raw.badges.forEach(function (id) {
        if (typeof id === 'string' && validBadgeIds[id] && state.badges.indexOf(id) === -1) {
          state.badges.push(id);
        }
      });
    }

    // Case notes (level numbers 1..10)
    if (Array.isArray(raw.caseNotes)) {
      raw.caseNotes.forEach(function (n) {
        var num = Number(n);
        if (num >= 1 && num <= 10 && Math.floor(num) === num && state.caseNotes.indexOf(num) === -1) {
          state.caseNotes.push(num);
        }
      });
    }

    // Cosmetics
    var validItemIds = {};
    var itemById = {};
    SHOP_ITEMS.forEach(function (item) {
      validItemIds[item.id] = true;
      itemById[item.id] = item;
    });
    if (Array.isArray(raw.ownedCosmetics)) {
      raw.ownedCosmetics.forEach(function (id) {
        if (typeof id === 'string' && validItemIds[id] && state.ownedCosmetics.indexOf(id) === -1) {
          state.ownedCosmetics.push(id);
        }
      });
    }
    if (raw.equippedCosmetics && typeof raw.equippedCosmetics === 'object') {
      ['cap', 'glasses', 'scarf', 'antenna'].forEach(function (slot) {
        var eqId = raw.equippedCosmetics[slot];
        if (typeof eqId === 'string' && state.ownedCosmetics.indexOf(eqId) !== -1 && itemById[eqId] && itemById[eqId].slot === slot) {
          state.equippedCosmetics[slot] = eqId;
        }
      });
    }

    // Settings
    if (raw.settings && typeof raw.settings === 'object') {
      if (typeof raw.settings.masterMute === 'boolean') state.settings.masterMute = raw.settings.masterMute;
      if (typeof raw.settings.musicEnabled === 'boolean') state.settings.musicEnabled = raw.settings.musicEnabled;
      if (typeof raw.settings.sfxEnabled === 'boolean') state.settings.sfxEnabled = raw.settings.sfxEnabled;
    }

    // Flags
    if (raw.flags && typeof raw.flags === 'object') {
      if (typeof raw.flags.introSeen === 'boolean') state.flags.introSeen = raw.flags.introSeen;
      if (typeof raw.flags.tutorialSeen === 'boolean') state.flags.tutorialSeen = raw.flags.tutorialSeen;
      if (typeof raw.flags.difficultyPicked === 'boolean') state.flags.difficultyPicked = raw.flags.difficultyPicked;
    }

    state.totalScore = computeTotalScore(state);
    return state;
  }

  // Exact shared scoring formulas (Section 15)
  function computeStars(hintsUsed, failedChecks, difficulty) {
    var diff = DIFFICULTIES[difficulty] || DIFFICULTIES.junior;
    var h = Math.max(0, Number(hintsUsed) || 0);
    var f = Math.max(0, Number(failedChecks) || 0);
    if (h === 0 && f <= diff.allowance) return 3;
    if (h <= 1 || f <= 3) return 2;
    return 1;
  }

  function computeXP(levelId, stars, hintsUsed, elapsedSeconds, parSeconds, difficulty) {
    var diff = DIFFICULTIES[difficulty] || DIFFICULTIES.junior;
    var base = Number(levelId) === 10 ? 200 : 100;
    var par = Math.max(1, Number(parSeconds) || 60);
    var elapsed = Math.max(0, Number(elapsedSeconds) || 0);
    var speedBonus = 0;
    if (elapsed <= par) {
      speedBonus = 25;
    } else if (elapsed < 3 * par) {
      speedBonus = 25 * (3 * par - elapsed) / (2 * par);
    }
    var raw = (base + 25 * stars + speedBonus - 10 * (Number(hintsUsed) || 0)) * diff.multiplier;
    return Math.max(50, Math.round(raw));
  }

  function computeFirstClearCoins(stars, difficulty) {
    var diff = DIFFICULTIES[difficulty] || DIFFICULTIES.junior;
    return Math.round((20 + 10 * stars) * diff.multiplier);
  }

  function computeLevelScore(lvlEntry) {
    if (!lvlEntry || !lvlEntry.completed) return 0;
    return (lvlEntry.bestStars * 300) + lvlEntry.bestXp;
  }

  function computeTotalScore(state) {
    var sum = 0;
    for (var i = 1; i <= 10; i++) {
      sum += computeLevelScore(state.levels[String(i)]);
    }
    return sum;
  }

  function getTotalStars(state) {
    var sum = 0;
    for (var i = 1; i <= 10; i++) {
      sum += (state.levels[String(i)] ? state.levels[String(i)].bestStars : 0);
    }
    return sum;
  }

  function getRankInfo(xp) {
    var cur = RANKS[0];
    var next = RANKS[1] || null;
    for (var i = 0; i < RANKS.length; i++) {
      if (xp >= RANKS[i].minXp) {
        cur = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }
    var pct = 100;
    if (next) {
      pct = Math.max(0, Math.min(100, Math.round(((xp - cur.minXp) / (next.minXp - cur.minXp)) * 100)));
    }
    return {
      name: cur.name,
      minXp: cur.minXp,
      nextName: next ? next.name : null,
      nextMinXp: next ? next.minXp : null,
      progressPct: pct
    };
  }

  function hasAnySavedProgress(state) {
    if (state.flags.introSeen || state.xp > 0) return true;
    for (var i = 1; i <= 10; i++) {
      if (state.levels[String(i)].completed) return true;
    }
    return false;
  }

  // Runtime state holder + Presenter isolation
  var storageAvailable = true;
  var realState = createDefaultState();
  var presenterActive = false;
  var demoState = null;

  function loadFromStorage() {
    try {
      var testKey = '__sf_probe__';
      root.localStorage.setItem(testKey, '1');
      root.localStorage.removeItem(testKey);
      storageAvailable = true;
      var rawStr = root.localStorage.getItem(STORAGE_KEY);
      if (rawStr) {
        var parsed = JSON.parse(rawStr);
        realState = validateStateShape(parsed);
      } else {
        realState = createDefaultState();
      }
    } catch (err) {
      storageAvailable = false;
      realState = createDefaultState();
    }
    return realState;
  }

  function saveState() {
    var st = getState();
    st.totalScore = computeTotalScore(st);
    if (presenterActive) {
      // Critical isolation: Presenter Mode never writes to localStorage
      return false;
    }
    try {
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify(realState));
      storageAvailable = true;
      return true;
    } catch (err) {
      storageAvailable = false;
      return false;
    }
  }

  function getState() {
    return presenterActive && demoState ? demoState : realState;
  }

  function isStorageAvailable() {
    return storageAvailable;
  }

  function isPresenterMode() {
    return presenterActive;
  }

  function enterPresenterMode() {
    if (!presenterActive) {
      demoState = deepClone(realState);
      presenterActive = true;
    }
    return demoState;
  }

  function exitPresenterMode() {
    presenterActive = false;
    demoState = null;
    return realState;
  }

  function resetPresenterDemo() {
    if (presenterActive) {
      demoState = deepClone(realState);
    }
    return demoState;
  }

  function resetRealProgress() {
    if (presenterActive) {
      demoState = createDefaultState();
      return demoState;
    }
    realState = createDefaultState();
    try {
      root.localStorage.removeItem(STORAGE_KEY);
      storageAvailable = true;
    } catch (err) {
      storageAvailable = false;
    }
    return realState;
  }

  function isLevelUnlocked(levelId) {
    if (presenterActive) return true;
    var num = Number(levelId);
    if (num <= 1) return true;
    var st = getState();
    return Boolean(st.levels[String(num - 1)] && st.levels[String(num - 1)].completed);
  }

  function getHighestAvailableLevel() {
    var st = getState();
    for (var i = 1; i <= 10; i++) {
      if (!st.levels[String(i)].completed) return i;
    }
    return 10;
  }

  function spendHintCoins(amount) {
    var st = getState();
    st.coins = Math.max(0, st.coins - Math.max(0, amount));
    saveState();
    return st.coins;
  }

  function evaluateBadges(st, lastCompletion) {
    var unlockedNow = [];
    function grant(id) {
      if (st.badges.indexOf(id) === -1) {
        st.badges.push(id);
        unlockedNow.push(id);
      }
    }
    function done(id) {
      return Boolean(st.levels[String(id)] && st.levels[String(id)].completed);
    }

    var anyDone = false;
    var allThreeStars = true;
    for (var i = 1; i <= 10; i++) {
      if (done(i)) anyDone = true;
      if (!st.levels[String(i)] || st.levels[String(i)].bestStars < 3) {
        allThreeStars = false;
      }
    }

    if (anyDone) grant('first_fix');
    if (done(1) && done(6) && done(7)) grant('semicolon_hunter');
    if (done(3) && done(7) && done(8)) grant('brace_master');
    if (done(4) && done(9)) grant('header_hero');
    if (st.noHintStreak >= 3) grant('no_hints_hero');
    if (lastCompletion && lastCompletion.levelId !== 10 && lastCompletion.elapsedSec <= lastCompletion.parSeconds) {
      grant('speedy_sleuth');
    }
    if (allThreeStars) grant('perfectionist');
    if (done(10)) grant('boss_slayer');
    if (st.caseNotes.length >= 10) grant('case_collector');

    return unlockedNow;
  }

  /**
   * Apply a successful level clear and return complete reward breakdown.
   */
  function recordLevelCompletion(levelObj, hintsUsed, failedChecks, elapsedSec) {
    var st = getState();
    var key = String(levelObj.id);
    var entry = st.levels[key];
    var prevRank = getRankInfo(st.xp).name;
    var stars = computeStars(hintsUsed, failedChecks, st.difficulty);
    var isFirstClear = !entry.completed;

    var xpGained = 0;
    var coinsGained = 0;

    if (isFirstClear) {
      xpGained = computeXP(levelObj.id, stars, hintsUsed, elapsedSec, levelObj.parSeconds, st.difficulty);
      coinsGained = computeFirstClearCoins(stars, st.difficulty);
      entry.completed = true;
      entry.bestStars = stars;
      entry.bestXp = xpGained;
      entry.bestTimeSec = Math.round(elapsedSec);
    } else {
      if (stars > entry.bestStars) {
        var deltaStars = stars - entry.bestStars;
        xpGained = 25 * deltaStars;
        coinsGained = 10 * deltaStars;
        entry.bestStars = stars;
        entry.bestXp += xpGained;
      }
      if (entry.bestTimeSec === null || elapsedSec < entry.bestTimeSec) {
        entry.bestTimeSec = Math.round(elapsedSec);
      }
    }

    st.xp += xpGained;
    st.coins += coinsGained;

    if ((Number(hintsUsed) || 0) === 0) {
      if (!Array.isArray(st.noHintLevelIds)) st.noHintLevelIds = [];
      if (st.noHintLevelIds.indexOf(levelObj.id) === -1) {
        st.noHintLevelIds.push(levelObj.id);
        st.noHintStreak = st.noHintLevelIds.length;
        st.lastNoHintLevelId = levelObj.id;
      }
    } else {
      st.noHintStreak = 0;
      st.noHintLevelIds = [];
      st.lastNoHintLevelId = null;
    }

    if (st.caseNotes.indexOf(levelObj.id) === -1) {
      st.caseNotes.push(levelObj.id);
    }

    var newlyUnlockedBadges = evaluateBadges(st, {
      levelId: levelObj.id,
      elapsedSec: elapsedSec,
      parSeconds: levelObj.parSeconds
    });

    st.totalScore = computeTotalScore(st);
    var newRankInfo = getRankInfo(st.xp);
    var rankedUp = newRankInfo.name !== prevRank;

    saveState();

    return {
      stars: stars,
      bestStars: entry.bestStars,
      isFirstClear: isFirstClear,
      xpGained: xpGained,
      coinsGained: coinsGained,
      totalXp: st.xp,
      totalCoins: st.coins,
      totalScore: st.totalScore,
      rankedUp: rankedUp,
      newRank: newRankInfo,
      newlyUnlockedBadges: newlyUnlockedBadges,
      noteUnlocked: levelObj.id
    };
  }

  function buyShopItem(itemId) {
    var st = getState();
    var item = null;
    for (var i = 0; i < SHOP_ITEMS.length; i++) {
      if (SHOP_ITEMS[i].id === itemId) { item = SHOP_ITEMS[i]; break; }
    }
    if (!item) return { ok: false, reason: 'Item not found' };
    if (st.ownedCosmetics.indexOf(itemId) !== -1) return { ok: false, reason: 'Already owned' };
    if (st.coins < item.cost) return { ok: false, reason: 'Not enough coins' };

    st.coins -= item.cost;
    st.ownedCosmetics.push(itemId);
    st.equippedCosmetics[item.slot] = itemId;
    saveState();
    return { ok: true, item: item };
  }

  function toggleEquipItem(itemId) {
    var st = getState();
    var item = null;
    for (var i = 0; i < SHOP_ITEMS.length; i++) {
      if (SHOP_ITEMS[i].id === itemId) { item = SHOP_ITEMS[i]; break; }
    }
    if (!item || st.ownedCosmetics.indexOf(itemId) === -1) return false;
    if (st.equippedCosmetics[item.slot] === itemId) {
      st.equippedCosmetics[item.slot] = null;
    } else {
      st.equippedCosmetics[item.slot] = itemId;
    }
    saveState();
    return true;
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    DIFFICULTIES: DIFFICULTIES,
    RANKS: RANKS,
    BADGE_DEFS: BADGE_DEFS,
    SHOP_ITEMS: SHOP_ITEMS,
    loadFromStorage: loadFromStorage,
    saveState: saveState,
    getState: getState,
    isStorageAvailable: isStorageAvailable,
    isPresenterMode: isPresenterMode,
    enterPresenterMode: enterPresenterMode,
    exitPresenterMode: exitPresenterMode,
    resetPresenterDemo: resetPresenterDemo,
    resetRealProgress: resetRealProgress,
    validateStateShape: validateStateShape,
    computeStars: computeStars,
    computeXP: computeXP,
    computeFirstClearCoins: computeFirstClearCoins,
    computeLevelScore: computeLevelScore,
    computeTotalScore: computeTotalScore,
    getTotalStars: getTotalStars,
    getRankInfo: getRankInfo,
    hasAnySavedProgress: hasAnySavedProgress,
    isLevelUnlocked: isLevelUnlocked,
    getHighestAvailableLevel: getHighestAvailableLevel,
    spendHintCoins: spendHintCoins,
    recordLevelCompletion: recordLevelCompletion,
    buyShopItem: buyShopItem,
    toggleEquipItem: toggleEquipItem
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.SyntaxState = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
