/**
 * Syntax Fixer — Application Bootstrap, Screen Router, Mission Loop & Presenter Mode
 */
(function (root) {
  'use strict';

  var State = root.SyntaxState;
  var Levels = root.SyntaxLevels;
  var Validator = root.SyntaxValidator;
  var Audio = root.SyntaxAudio;
  var EditorMod = root.SyntaxEditor;
  var DragDropMod = root.SyntaxDragDrop;
  var UI = root.SyntaxUI;

  var STORY_PANELS = [
    'Long ago in the Code Kingdom, every monitor glowed warmly and every program ran without a hiccup!',
    'Then one night, a mischievous virus named The Glitch snuck in—stealing semicolons, scattering braces, and hiding headers!',
    'One by one, the kingdom\'s workshops and towers froze and turned grey and silent.',
    'The Syntax Detective Academy recruited YOU! Meet Bit—your partner with a magnifying glass and a sharp eye for clues.',
    '"Every program we repair brings a piece of the kingdom back! Follow the trail to defeat The Glitch in the Castle Mainframe!"'
  ];

  var TUTORIAL_STEPS = [
    {
      targetId: 'workspace-card',
      title: 'Step 1: Spot the Missing Piece',
      text: 'Someone stole a piece of this C program! Find the glowing ? slot inside the puzzle board.'
    },
    {
      targetId: 'tray-panel',
      title: 'Step 2: Drag or Tap a Tile',
      text: 'Drag the ; puzzle piece into the ? slot — or tap ;, then tap ? to snap it in!'
    },
    {
      targetId: 'btn-check-code',
      title: 'Step 3: Investigate & Check',
      text: 'Press Investigate & Check! There are no lives and no game over.'
    }
  ];

  // Runtime App Variables
  var currentScreen = 'title';
  var prevScreenBeforeSub = 'title';
  var storyIndex = 0;
  var tutorialStep = 0;

  var currentLevel = null;
  var activeEditor = null;
  var dragManager = null;
  var confetti = null;

  // Mission session counters
  var checksUsed = 0;
  var failedChecks = 0;
  var hintsUsed = 0;
  var missionStarted = false;
  var elapsedMs = 0;
  var lastTimerTick = 0;
  var timerInterval = null;
  var lastBugsRemaining = [];
  var lastBossFixedCount = 0;
  var lastBossPhase = 1;
  var levelSolvedInSession = false;

  // Typewriter / Terminal animation timers
  var typewriterTimer = null;
  var typewriterTargetText = '';
  var typewriterBubbleEl = null;
  var terminalTimer = null;
  var completeTransitionTimer = null;
  var tutorialTimer = null;
  var counterTimers = [];

  function clearTutorialTimer() {
    if (tutorialTimer !== null) {
      root.clearTimeout(tutorialTimer);
      tutorialTimer = null;
    }
  }

  function clearCounterTimers() {
    while (counterTimers.length > 0) {
      root.clearInterval(counterTimers.pop());
    }
  }
  var confirmCallback = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function clearCompleteTransition() {
    if (completeTransitionTimer) {
      root.clearTimeout(completeTransitionTimer);
      completeTransitionTimer = null;
    }
  }

  function $(id) {
    return document.getElementById(id);
  }

  function prefersReduced() {
    return root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function announceSR(text) {
    var el = $('sr-announcer');
    if (el) el.textContent = text;
  }

  function showToast(text, tone) {
    var stack = $('toast-stack');
    if (!stack) return;
    var item = document.createElement('div');
    item.className = 'toast-item';
    if (tone === 'mint') {
      item.style.background = 'var(--mint)';
      item.style.borderColor = 'var(--mint-deep)';
    } else if (tone === 'coral') {
      item.style.background = 'var(--coral)';
      item.style.borderColor = 'var(--coral-deep)';
    } else if (tone === 'sky') {
      item.style.background = 'var(--sky)';
      item.style.borderColor = 'var(--sky-deep)';
    }
    item.textContent = text;
    stack.appendChild(item);
    root.setTimeout(function () {
      if (item.parentNode) item.parentNode.removeChild(item);
    }, 3600);
  }

  function stopTypewriter() {
    if (typewriterTimer) {
      root.clearInterval(typewriterTimer);
      typewriterTimer = null;
    }
  }

  function finishTypewriterNow() {
    if (!typewriterBubbleEl) return;
    stopTypewriter();
    typewriterBubbleEl.innerHTML = '';
    var txt = document.createElement('span');
    txt.textContent = typewriterTargetText;
    typewriterBubbleEl.appendChild(txt);
  }

  function speakInBubble(bubbleEl, text, mood) {
    if (!bubbleEl) return;
    stopTypewriter();
    typewriterBubbleEl = bubbleEl;
    typewriterTargetText = String(text || '');
    announceSR(typewriterTargetText);

    bubbleEl.classList.remove('speech-bubble--error', 'speech-bubble--success');
    if (mood === 'error') bubbleEl.classList.add('speech-bubble--error');
    else if (mood === 'success') bubbleEl.classList.add('speech-bubble--success');

    if (prefersReduced()) {
      finishTypewriterNow();
      return;
    }

    bubbleEl.innerHTML = '';
    var span = document.createElement('span');
    var hint = document.createElement('span');
    hint.className = 'speech-skip-hint';
    hint.textContent = 'click to skip';
    bubbleEl.appendChild(span);
    bubbleEl.appendChild(hint);

    var idx = 0;
    typewriterTimer = root.setInterval(function () {
      idx += 2;
      span.textContent = typewriterTargetText.slice(0, idx);
      if (idx >= typewriterTargetText.length) {
        finishTypewriterNow();
      }
    }, 18);
  }

  function setMissionBit(expression, text, mood) {
    var stage = $('mission-bit-stage');
    if (stage) {
      stage.innerHTML = UI.buildBitSvg({
        expression: expression || 'neutral',
        size: 72,
        magnifyingGlass: expression === 'neutral' || expression === 'thinking' || !expression,
        cosmetics: State.getState().equippedCosmetics
      });
    }
    if (text !== undefined) {
      speakInBubble($('mission-bit-bubble'), text, mood);
    }
  }

  function stopTerminalTyping() {
    if (terminalTimer) {
      root.clearInterval(terminalTimer);
      terminalTimer = null;
    }
  }

  function typeTerminalOutput(text) {
    stopTerminalTyping();
    var term = $('terminal-output');
    if (!term) return;
    term.classList.remove('is-idle');
    var full = text;
    if (prefersReduced()) {
      term.textContent = full;
      return;
    }
    term.textContent = '';
    var idx = 0;
    terminalTimer = root.setInterval(function () {
      idx += 2;
      term.textContent = full.slice(0, idx);
      if (idx >= full.length) {
        stopTerminalTyping();
        term.textContent = full;
      }
    }, 15);
  }

  function updateMissionProgressBars(fixedCount, totalCount) {
    var topText = $('top-progress-text');
    var topFill = $('top-progress-fill');
    var cardFill = $('mission-progress-fill');
    if (currentLevel) {
      if (topText) topText.textContent = currentLevel.id + ' / 10';
      if (topFill) topFill.style.width = Math.round((currentLevel.id / 10) * 100) + '%';
    }
    if (cardFill) {
      var pct = totalCount > 0 ? Math.round((fixedCount / totalCount) * 100) : 0;
      cardFill.style.width = pct + '%';
    }
  }

  function hideFeedbackCard() {
    var card = $('feedback-card');
    var outWrap = $('feedback-output-wrap');
    if (card) card.classList.remove('is-visible', 'is-success', 'is-error');
    if (outWrap) outWrap.classList.remove('is-visible');
  }

  function showFeedbackCard(isSuccess, titleText, msgText, showOutput) {
    var card = $('feedback-card');
    var badge = $('feedback-badge');
    var title = $('feedback-title');
    var body = $('feedback-text');
    var outWrap = $('feedback-output-wrap');
    if (!card) return;
    card.classList.remove('is-success', 'is-error');
    card.classList.add('is-visible', isSuccess ? 'is-success' : 'is-error');
    if (badge) {
      badge.className = 'pill ' + (isSuccess ? 'pill--mint' : 'pill--yellow');
      badge.textContent = isSuccess ? 'Nice Job!' : 'Helpful Hint';
    }
    if (title) title.textContent = titleText;
    if (body) body.textContent = msgText;
    if (outWrap) outWrap.classList.toggle('is-visible', Boolean(showOutput));
  }

  function resetTerminalOutput() {
    stopTerminalTyping();
    var term = $('terminal-output');
    if (!term) return;
    term.classList.add('is-idle');
    term.textContent = '';
    hideFeedbackCard();
  }

  // =========================================================================
  // Timer (Starts on first interaction, pauses on modals / hidden / tutorial)
  // =========================================================================
  function isTimerPaused() {
    if (currentScreen !== 'mission') return true;
    if (levelSolvedInSession) return true;
    if (document.hidden) return true;
    if ($('tutorial-overlay').classList.contains('is-active')) return true;
    if (document.querySelector('.modal-backdrop.is-open')) return true;
    return false;
  }

  function startMissionTimerIfNeeded() {
    if (missionStarted) return;
    missionStarted = true;
    lastTimerTick = Date.now();
  }

  function stopMissionTimer() {
    if (timerInterval) {
      root.clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function initMissionTimerLoop() {
    stopMissionTimer();
    lastTimerTick = Date.now();
    timerInterval = root.setInterval(function () {
      var now = Date.now();
      if (missionStarted && !isTimerPaused()) {
        elapsedMs += Math.min(2000, now - lastTimerTick);
      }
      lastTimerTick = now;
    }, 250);
  }

  // =========================================================================
  // Screen Switching with Circuit Shutter Transition
  // =========================================================================
  function activateScreenImmediate(screenName) {
    document.querySelectorAll('.screen').forEach(function (el) {
      el.classList.remove('is-active');
    });
    var target = $('screen-' + screenName);
    if (target) target.classList.add('is-active');
    currentScreen = screenName;
    if (document.body && document.body.classList) {
      document.body.classList.toggle('screen-is-mission', screenName === 'mission');
    }
    if (screenName !== 'victory' && confetti) {
      confetti.stop();
    }
    refreshScreenData(screenName);
  }

  function navigateTo(screenName, skipShutter) {
    if (screenName !== 'complete') {
      clearCompleteTransition();
      clearCounterTimers();
    }
    if (screenName !== 'mission') {
      clearTutorialTimer();
    }
    if (screenName === currentScreen && screenName !== 'mission') {
      refreshScreenData(screenName);
      return;
    }
    var shutter = $('shutter-overlay');
    if (skipShutter || !shutter || prefersReduced()) {
      activateScreenImmediate(screenName);
      return;
    }
    shutter.classList.add('is-closed');
    root.setTimeout(function () {
      activateScreenImmediate(screenName);
      shutter.classList.remove('is-closed');
    }, 210);
  }

  function refreshScreenData(screenName) {
    var st = State.getState();
    updateAudioButtons();
    updateStorageNotice();
    updatePresenterRibbon();

    if (screenName === 'title') {
      renderTitleScreen();
    } else if (screenName === 'story') {
      renderStoryPanel();
    } else if (screenName === 'map') {
      renderMapScreen();
    } else if (screenName === 'boss-intro') {
      renderBossIntro();
    } else if (screenName === 'achievements') {
      renderAchievementsScreen();
    } else if (screenName === 'notes') {
      renderNotesScreen();
    } else if (screenName === 'settings') {
      renderSettingsScreen();
    } else if (screenName === 'victory') {
      renderVictoryScreen();
    } else if (screenName === 'certificate') {
      renderCertificateScreen();
    } else if (screenName === 'selftest') {
      renderSelftestScreen();
    }
    void st;
  }

  function updateStorageNotice() {
    var notice = $('storage-notice');
    if (!notice) return;
    if (!State.isStorageAvailable()) notice.classList.add('is-visible');
    else notice.classList.remove('is-visible');
  }

  function updateAudioButtons() {
    var s = State.getState().settings;
    var muteBtn = $('btn-audio-mute');
    var musicBtn = $('btn-audio-music');
    var sfxBtn = $('btn-audio-sfx');
    if (muteBtn) {
      muteBtn.classList.toggle('is-muted', s.masterMute);
      muteBtn.setAttribute('aria-pressed', s.masterMute ? 'true' : 'false');
    }
    if (musicBtn) {
      musicBtn.classList.toggle('is-muted', !s.musicEnabled || s.masterMute);
    }
    if (sfxBtn) {
      sfxBtn.classList.toggle('is-muted', !s.sfxEnabled || s.masterMute);
    }

    // Settings screen toggles if visible
    var setMute = $('btn-set-mute');
    var setMusic = $('btn-set-music');
    var setSfx = $('btn-set-sfx');
    if (setMute) setMute.textContent = 'Master Sound: ' + (s.masterMute ? 'MUTED' : 'ON');
    if (setMusic) setMusic.textContent = 'Music: ' + (s.musicEnabled ? 'ON' : 'OFF');
    if (setSfx) setSfx.textContent = 'SFX: ' + (s.sfxEnabled ? 'ON' : 'OFF');
  }

  function updatePresenterRibbon() {
    var active = State.isPresenterMode();
    var ribbon = $('presenter-ribbon');
    if (ribbon) ribbon.classList.toggle('is-active', active);
    var fillBtn = $('btn-fill-solution');
    if (fillBtn) fillBtn.style.display = active ? 'inline-flex' : 'none';
    var setBtn = $('btn-settings-presenter');
    if (setBtn) {
      setBtn.textContent = active ? 'Disable Presenter Mode' : 'Enable Presenter Mode';
    }
    var sel = $('presenter-level-select');
    if (sel && sel.options.length === 0) {
      Levels.LEVELS.forEach(function (l) {
        var opt = document.createElement('option');
        opt.value = String(l.id);
        opt.textContent = 'L' + l.id + ': ' + l.title;
        sel.appendChild(opt);
      });
    }
    if (sel && currentLevel) {
      sel.value = String(currentLevel.id);
    }
  }

  // =========================================================================
  // Title, Story & Difficulty Quick Picker
  // =========================================================================
  function renderTitleScreen() {
    var st = State.getState();
    $('title-bit-wrap').innerHTML = UI.buildBitSvg({
      expression: 'happy',
      size: 190,
      waving: true,
      magnifyingGlass: true,
      cosmetics: st.equippedCosmetics
    });

    var rankName = State.getRankInfo(st.xp).name;
    var rankLabel = $('title-rank-label');
    if (rankLabel) rankLabel.textContent = 'Rank: ' + rankName;

    var hasProgress = State.hasAnySavedProgress(st);
    var playLabel = $('title-play-label');
    var playBtn = $('btn-play-main');
    var pill = $('title-progress-pill');
    if (hasProgress) {
      if (playLabel) playLabel.textContent = 'CONTINUE ADVENTURE';
      else playBtn.textContent = '▶ CONTINUE ADVENTURE';
      var stars = State.getTotalStars(st);
      pill.style.display = 'inline-flex';
      pill.textContent = rankName + ' • ★ ' + stars + '/30 • ' + st.xp + ' XP';
    } else {
      if (playLabel) playLabel.textContent = 'PLAY ADVENTURE';
      else playBtn.textContent = '▶ PLAY ADVENTURE';
      pill.style.display = 'none';
    }
  }

  function renderDifficultyChoices(containerId) {
    var wrap = $(containerId);
    if (!wrap) return;
    var st = State.getState();
    var defs = [
      {
        id: 'beginner',
        badge: 'pill--mint',
        title: 'Beginner Detective',
        desc: 'Problem line spotlighted on load, full visual markers, unlimited free hints, 3★ up to 2 fails.'
      },
      {
        id: 'junior',
        badge: 'pill--yellow',
        title: 'Junior Detective (Recommended)',
        desc: 'Balanced adventure! Spotlight after 1st miss, squiggle + gutter markers, Tier 3 hint costs 5 coins.'
      },
      {
        id: 'master',
        badge: 'pill--violet',
        title: 'Master Detective',
        desc: 'Challenge mode! Gutter markers only, max 2 hint tiers, ×1.5 XP & coin multiplier!'
      }
    ];

    wrap.innerHTML = '';
    defs.forEach(function (d) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-card' + (st.difficulty === d.id ? ' is-selected' : '');
      btn.setAttribute('data-diff-choice', d.id);
      btn.innerHTML = '<span class="pill ' + d.badge + '" style="align-self:flex-start;">' + d.title.split(' ')[0].toUpperCase() + '</span>' +
        '<strong>' + d.title + '</strong>' +
        '<span style="font-size:0.84rem; color:var(--ink-muted);">' + d.desc + '</span>';
      btn.addEventListener('click', function () {
        Audio.playSfx('click');
        st.difficulty = d.id;
        st.flags.difficultyPicked = true;
        State.saveState();
        renderDifficultyChoices('modal-diff-cards');
        renderDifficultyChoices('settings-difficulty-cards');
        if (activeEditor) {
          activeEditor.setDifficulty(d.id);
        }
        updateMissionHud();
      });
      wrap.appendChild(btn);
    });
  }

  function renderStoryPanel() {
    var st = State.getState();
    $('story-illustration').innerHTML = UI.buildStoryIllustrationSvg(storyIndex);
    $('story-bit-wrap').innerHTML = UI.buildBitSvg({
      expression: storyIndex === 1 || storyIndex === 2 ? 'worried' : (storyIndex === 4 ? 'celebrating' : 'happy'),
      size: 98,
      magnifyingGlass: storyIndex !== 4,
      cosmetics: st.equippedCosmetics
    });
    speakInBubble($('story-bubble'), STORY_PANELS[storyIndex]);
    $('story-progress-dots').textContent = 'Panel ' + (storyIndex + 1) + ' of ' + STORY_PANELS.length;
    var dotsRow = $('story-dots-row');
    if (dotsRow) {
      var dotsHtml = '';
      for (var d = 0; d < STORY_PANELS.length; d++) {
        dotsHtml += '<span class="story-dot' + (d === storyIndex ? ' is-active' : '') + '"></span>';
      }
      dotsRow.innerHTML = dotsHtml;
    }
    $('btn-story-prev').disabled = storyIndex === 0;
    $('btn-story-next').textContent = storyIndex === STORY_PANELS.length - 1 ? 'Start Mission 1! →' : 'Next Panel →';
  }

  function finishIntroAndStartLevel1() {
    var st = State.getState();
    st.flags.introSeen = true;
    State.saveState();
    startLevel(1);
  }

  // =========================================================================
  // Kingdom Map
  // =========================================================================
  function renderMapScreen() {
    var st = State.getState();
    var rankInfo = State.getRankInfo(st.xp);
    $('map-rank-pill').textContent = rankInfo.name;
    $('map-xp-bar').style.width = rankInfo.progressPct + '%';
    $('map-xp-text').textContent = st.xp + ' XP';
    $('map-coins-text').textContent = '🪙 ' + st.coins;
    $('map-stars-text').textContent = '★ ' + State.getTotalStars(st) + ' / 30';
    $('map-score-text').textContent = 'Score: ' + st.totalScore;

    var certBtn = $('btn-open-certificate');
    if (certBtn) {
      certBtn.style.display = (st.levels['10'].completed || State.isPresenterMode()) ? 'inline-flex' : 'none';
    }

    var nextLvl = State.getHighestAvailableLevel();
    var nextBtn = $('btn-map-next-mission');
    nextBtn.textContent = st.levels['10'].completed ? '▶ Replay Level ' + nextLvl : '▶ Play Mission ' + nextLvl;

    UI.renderKingdomMapSvg($('kingdom-map-svg-wrap'), st, State.isPresenterMode(), function (lvlId) {
      if (!State.isLevelUnlocked(lvlId)) {
        Audio.playSfx('incorrect');
        showToast('Bit says: "Repair the previous program first!"', 'coral');
        return;
      }
      Audio.playSfx('click');
      startLevel(lvlId);
    });
  }

  // =========================================================================
  // Mission Loader, Boss Mode, Editor/DragDrop Binding & Tutorial
  // =========================================================================
  function startLevel(levelId) {
    var lvl = Levels.getLevelById(levelId);
    if (!lvl) return;
    currentLevel = lvl;

    if (lvl.id === 10 && currentScreen !== 'boss-intro') {
      navigateTo('boss-intro');
      return;
    }

    loadMissionScreen(lvl);
    navigateTo('mission');
  }

  function renderBossIntro() {
    var st = State.getState();
    $('boss-intro-bit').innerHTML = UI.buildBitSvg({
      expression: 'worried',
      size: 132,
      cosmetics: st.equippedCosmetics
    });
    $('boss-intro-glitch').innerHTML = UI.buildGlitchSvg(1, 132);
  }

  function buildBossSegments() {
    var wrap = $('boss-segments-container');
    if (!wrap || !currentLevel || !currentLevel.phases) return;
    wrap.innerHTML = '';
    currentLevel.phases.forEach(function (ph) {
      var grp = document.createElement('div');
      grp.className = 'boss-phase-group';
      var lbl = document.createElement('div');
      lbl.className = 'boss-phase-label';
      lbl.id = 'boss-phase-lbl-' + ph.id;
      lbl.textContent = 'P' + ph.id + ': ' + ph.name.replace(/^Phase \d+:\s*/, '');
      var segs = document.createElement('div');
      segs.className = 'boss-segments';
      ph.bugIds.forEach(function (bid) {
        var seg = document.createElement('div');
        seg.className = 'boss-seg';
        seg.id = 'boss-seg-' + bid;
        segs.appendChild(seg);
      });
      grp.appendChild(lbl);
      grp.appendChild(segs);
      wrap.appendChild(grp);
    });
  }

  function updateBossHud(bugsFixed, bugsRemaining, animateHit) {
    if (!currentLevel || !currentLevel.isBoss) return;
    var fixedMap = {};
    bugsFixed.forEach(function (id) { fixedMap[id] = true; });

    currentLevel.bugs.forEach(function (b) {
      var seg = $('boss-seg-' + b.id);
      if (seg) {
        seg.classList.toggle('is-broken', Boolean(fixedMap[b.id]));
      }
    });

    $('boss-hp-label').textContent = bugsRemaining.length + ' / 8 Bugs Remaining';

    // Determine first unfixed phase cleanly
    var activePhaseObj = null;
    for (var i = 0; i < currentLevel.phases.length; i++) {
      var ph = currentLevel.phases[i];
      var lbl = $('boss-phase-lbl-' + ph.id);
      var hasUnfixed = ph.bugIds.some(function (id) { return !fixedMap[id]; });
      var isCurrent = !activePhaseObj && hasUnfixed;
      if (isCurrent) activePhaseObj = ph;
      if (lbl) lbl.classList.toggle('is-active', isCurrent);
    }
    if (!activePhaseObj) activePhaseObj = currentLevel.phases[currentLevel.phases.length - 1];

    if (bugsRemaining.length === 0) {
      $('boss-phase-title').textContent = 'THE GLITCH DEFEATED!';
      if (activeEditor && activeEditor.setPhaseRange) activeEditor.setPhaseRange(null);
    } else {
      $('boss-phase-title').textContent = activePhaseObj.name;
      if (activeEditor && activeEditor.setPhaseRange) activeEditor.setPhaseRange(activePhaseObj.lines);
      if (activePhaseObj.id !== lastBossPhase) {
        lastBossPhase = activePhaseObj.id;
        showToast('Phase Transition: ' + activePhaseObj.name + '!', 'mint');
      }
    }

    $('boss-hud-glitch').innerHTML = UI.buildGlitchSvg(activePhaseObj.id, 72);
    if (animateHit) {
      var gEl = $('boss-hud-glitch');
      gEl.classList.remove('anim-shake');
      void gEl.offsetWidth;
      gEl.classList.add('anim-shake');
    }

    // Subtle background restoration shift across phases
    var stage = $('screen-mission');
    if (bugsFixed.length >= 5) {
      stage.style.background = 'radial-gradient(circle at top, rgba(46,229,157,0.12), transparent 65%)';
    } else if (bugsFixed.length >= 2) {
      stage.style.background = 'radial-gradient(circle at top, rgba(76,201,240,0.12), transparent 65%)';
    } else {
      stage.style.background = '';
    }
  }

  function loadMissionScreen(lvl) {
    clearCompleteTransition();
    clearTutorialTimer();
    currentLevel = lvl;
    checksUsed = 0;
    failedChecks = 0;
    hintsUsed = 0;
    missionStarted = false;
    elapsedMs = 0;
    levelSolvedInSession = false;
    lastBugsRemaining = lvl.bugs.map(function (b) { return b.id; });
    lastBossFixedCount = 0;
    lastBossPhase = 1;

    var st = State.getState();
    var diffCfg = State.DIFFICULTIES[st.difficulty] || State.DIFFICULTIES.junior;

    $('mission-num-pill').textContent = 'MISSION ' + lvl.id;
    $('mission-title').textContent = lvl.title;
    $('mission-mode-pill').textContent = lvl.mode;
    $('workspace-file-label').textContent = 'mission_' + (lvl.id < 10 ? '0' + lvl.id : lvl.id) + '.c';
    $('briefing-district').textContent = lvl.kingdomDistrict;
    $('briefing-story').textContent = lvl.story;
    $('briefing-goal').textContent = lvl.instructions;
    $('briefing-bug-progress').textContent = '0 / ' + lvl.bugs.length + ' fixed';
    updateMissionProgressBars(0, lvl.bugs.length);

    // Boss HUD visibility
    var bossHud = $('boss-hud');
    if (lvl.isBoss) {
      bossHud.style.display = 'flex';
      buildBossSegments();
      updateBossHud([], lastBugsRemaining, false);
    } else {
      bossHud.style.display = 'none';
      $('screen-mission').style.background = '';
    }

    // Puzzle Type badge + Symbol Tray always visible across all 10 drag-and-drop puzzle levels
    var typeBadge = $('puzzle-type-badge');
    if (typeBadge) {
      typeBadge.textContent = (lvl.puzzle && lvl.puzzle.badge) ? lvl.puzzle.badge : 'Coding Puzzle';
    }
    var trayPanel = $('tray-panel');
    trayPanel.style.display = 'block';

    resetTerminalOutput();
    $('btn-check-code').classList.add('is-idle-pulse');
    $('btn-check-code').disabled = false;

    function syncLiveSlotProgress() {
      if (!activeEditor || !activeEditor.getPuzzleProgress) return;
      var prog = activeEditor.getPuzzleProgress();
      if (prog.total > 0) {
        $('briefing-bug-progress').textContent = prog.correct + ' / ' + prog.total + ' solved';
        updateMissionProgressBars(prog.correct, prog.total);
      }
    }

    // Unified Drag-and-Drop Puzzle Board (zero manual keyboard typing!)
    var body = $('workspace-body');
    var commonCallbacks = {
      difficulty: st.difficulty,
      onFirstInteraction: startMissionTimerIfNeeded,
      onChange: function () {
        startMissionTimerIfNeeded();
      },
      onErrorMarkerClick: function (err) {
        Audio.playSfx('click');
        setMissionBit('thinking', 'Line ' + err.line + ': ' + err.message, 'error');
      }
    };

    activeEditor = EditorMod.createDragCodeView(body, commonCallbacks);
    activeEditor.setLevel(lvl);

    // Clean up prior drag manager listeners before wiring a fresh instance
    if (dragManager && typeof dragManager.destroy === 'function') {
      dragManager.destroy();
    }
    // Wire Drag & Drop manager
    dragManager = DragDropMod.createDragDropManager({
      trayEl: $('tray-grid'),
      workspaceEl: body,
      onFirstInteraction: startMissionTimerIfNeeded,
      onTileSelected: function (tile) {
        if (tile) {
          setMissionBit('thinking', 'Great pick! Now tap a glowing slot to place ' + tile.text.replace(/^\s+/, '') + '.', 'neutral');
        }
      },
      onCorrectDrop: function (slotId, tile) {
        if (activeEditor && activeEditor.setErrors) activeEditor.setErrors([], State.getState().difficulty);
        syncLiveSlotProgress();
        var prog = activeEditor.getPuzzleProgress ? activeEditor.getPuzzleProgress() : { correct: 0, total: 1 };
        if (prog.correct >= prog.total && prog.total > 0) {
          setMissionBit('happy', 'Excellent detective work! Every slot is filled — press Investigate & Check!', 'success');
        } else {
          setMissionBit('happy', 'Excellent detective work! ' + (prog.total - prog.correct) + ' puzzle piece' + (prog.total - prog.correct === 1 ? '' : 's') + ' left!', 'success');
        }
      },
      onDistractorFeedback: function (slotId, fb) {
        if (activeEditor && activeEditor.setErrors) activeEditor.setErrors([], State.getState().difficulty);
        setMissionBit('worried', 'Hmm, that\'s not quite right. Let\'s investigate again! ' + (fb && fb.message ? fb.message : ''), 'error');
      },
      onSlotChanged: function () {
        if (activeEditor && activeEditor.setErrors) activeEditor.setErrors([], State.getState().difficulty);
        syncLiveSlotProgress();
      }
    });
    dragManager.setLevel(lvl, activeEditor);
    syncLiveSlotProgress();

    // Beginner difficulty spotlights first problem slot on load
    if (diffCfg.spotlightOnLoad && lvl.puzzle && lvl.puzzle.slots && lvl.puzzle.slots.length > 0) {
      activeEditor.setHintLine(lvl.puzzle.slots[0].line);
    } else if (diffCfg.spotlightOnLoad && lvl.bugs.length > 0) {
      activeEditor.setHintLine(lvl.bugs[0].lineHint);
    }
    if (lvl.isBoss && activeEditor.setPhaseRange) {
      activeEditor.setPhaseRange(lvl.phases[0].lines);
    }

    updateMissionHud();
    updatePresenterRibbon();
    initMissionTimerLoop();

    var topBit = $('mission-top-bit');
    if (topBit) {
      topBit.innerHTML = UI.buildBitSvg({
        expression: 'happy',
        size: 38,
        magnifyingGlass: false,
        cosmetics: st.equippedCosmetics
      });
    }

    if (lvl.isBoss) {
      setMissionBit('thinking', 'Phase 1 first! Drag #include <stdio.h> into line 1 and swap man for main.', 'neutral');
    } else if (lvl.puzzle && lvl.puzzle.type === 'ARRANGE_CODE') {
      setMissionBit('neutral', 'Drag the shuffled C blocks into Lines 1–5 in the right order!', 'neutral');
    } else if (lvl.puzzle && (lvl.puzzle.type === 'FIX_WRONG' || lvl.puzzle.type === 'FIND_CULPRIT')) {
      setMissionBit('neutral', 'Spot the coral culprit chip and replace it with the right tile!', 'neutral');
    } else {
      setMissionBit('neutral', 'Drag the missing puzzle piece into the glowing slot, then press Investigate & Check!', 'neutral');
    }

    // Level 1 coach-mark tutorial (shown once)
    if (lvl.id === 1 && !st.flags.tutorialSeen && !State.isPresenterMode()) {
      clearTutorialTimer();
      tutorialTimer = root.setTimeout(function () {
        tutorialTimer = null;
        openTutorial();
      }, 260);
    }
  }

  function updateMissionHud() {
    var st = State.getState();
    var diffCfg = State.DIFFICULTIES[st.difficulty] || State.DIFFICULTIES.junior;
    $('hud-checks').textContent = 'Checks: ' + checksUsed;
    $('hud-hints').textContent = 'Hints: ' + hintsUsed + '/' + diffCfg.maxHints;
    $('hud-xp').textContent = st.xp + ' XP';
    $('hud-coins').textContent = '🪙 ' + st.coins;
    $('workspace-diff-badge').textContent = diffCfg.label;
    var rankPill = $('mission-rank-pill');
    if (rankPill) rankPill.textContent = State.getRankInfo(st.xp).name;
    var starsPill = $('mission-stars-pill');
    if (starsPill) starsPill.textContent = '★ ' + State.getTotalStars(st) + ' / 30';
  }

  function handleCheckCode() {
    if (!currentLevel || !activeEditor || levelSolvedInSession) return;
    startMissionTimerIfNeeded();
    checksUsed += 1;
    updateMissionHud();

    var composed = activeEditor.getComposedCode();
    var result = Validator.validate(currentLevel.id, composed);
    var st = State.getState();
    var diffCfg = State.DIFFICULTIES[st.difficulty] || State.DIFFICULTIES.junior;

    lastBugsRemaining = result.bugsRemaining.slice();
    $('briefing-bug-progress').textContent = result.bugsFixed.length + ' / ' + currentLevel.bugs.length + ' fixed';
    updateMissionProgressBars(result.bugsFixed.length, currentLevel.bugs.length);

    var madeBossProgress = false;
    if (currentLevel.isBoss) {
      madeBossProgress = result.bugsFixed.length > lastBossFixedCount;
      updateBossHud(result.bugsFixed, result.bugsRemaining, madeBossProgress);
      if (madeBossProgress && !result.passed) {
        Audio.playSfx('bossHit');
      }
      lastBossFixedCount = result.bugsFixed.length;
    }

    if (result.passed) {
      levelSolvedInSession = true;
      stopMissionTimer();
      $('btn-check-code').classList.remove('is-idle-pulse');
      $('btn-check-code').disabled = true;

      activeEditor.setErrors([], st.difficulty);
      activeEditor.setHintLine(null);
      activeEditor.flashRepaired();
      typeTerminalOutput(result.simulatedOutput);

      var elapsedSec = Math.round(elapsedMs / 1000);
      var reward = State.recordLevelCompletion(currentLevel, hintsUsed, failedChecks, elapsedSec);
      updateMissionHud();

      if (currentLevel.isBoss) {
        Audio.playSfx('victory');
        var flash = document.createElement('div');
        flash.className = 'victory-flash-overlay';
        document.body.appendChild(flash);
        root.setTimeout(function () { if (flash.parentNode) flash.parentNode.removeChild(flash); }, 900);
        confetti.burst(100, false);
        setMissionBit('celebrating', 'Woohoo! You defeated The Glitch!', 'success');
        showFeedbackCard(true, 'The Glitch is defeated!', 'All 8 bugs are fixed. Output shown below (simulated):', true);
      } else {
        Audio.playSfx('complete');
        confetti.burst(reward.stars === 3 ? 70 : 35, false);
        setMissionBit('happy', 'Awesome! You fixed it!', 'success');
        showFeedbackCard(true, 'Great job, detective!', currentLevel.whyItWorks, true);
      }

      if (reward.newlyUnlockedBadges.length > 0) {
        Audio.playSfx('badge');
        reward.newlyUnlockedBadges.forEach(function (bid) {
          var bDef = State.BADGE_DEFS.filter(function (x) { return x.id === bid; })[0];
          if (bDef) showToast('Badge Unlocked: ' + bDef.title + '!', 'yellow');
        });
      }

      clearCompleteTransition();
      completeTransitionTimer = root.setTimeout(function () {
        completeTransitionTimer = null;
        showLevelCompleteScreen(reward);
      }, currentLevel.isBoss ? 1450 : 1200);
    } else {
      failedChecks += 1;
      activeEditor.setErrors(result.errors, st.difficulty);
      if (result.errors[0]) {
        if (diffCfg.spotlightAfterFail) {
          activeEditor.setHintLine(result.errors[0].line);
        }
        if (activeEditor.scrollToLine) {
          activeEditor.scrollToLine(result.errors[0].line);
        }
      }

      if (!madeBossProgress) {
        Audio.playSfx('incorrect');
      }

      // Surface top 1-2 most important errors in Bit's bubble + compact Feedback Card
      var topMsgs = result.errors.slice(0, 2).map(function (e) {
        return e.message;
      }).join(' ');
      if (madeBossProgress) {
        setMissionBit('happy', 'Nice hit! Keep going!', 'success');
        showFeedbackCard(true, 'Direct hit on The Glitch!', topMsgs || 'Keep repairing the remaining clues!', false);
      } else {
        setMissionBit('worried', 'Almost! Check the highlighted line.', 'error');
        showFeedbackCard(false, 'Not quite yet — try again!', topMsgs || 'Look closely at the marked line!', false);
      }
    }
  }

  function handleHint() {
    if (!currentLevel || !activeEditor || levelSolvedInSession) return;
    startMissionTimerIfNeeded();

    var st = State.getState();
    var diffCfg = State.DIFFICULTIES[st.difficulty] || State.DIFFICULTIES.junior;

    if (hintsUsed >= diffCfg.maxHints) {
      Audio.playSfx('incorrect');
      if (st.difficulty === 'master') {
        setMissionBit('thinking', 'Master Detectives only have 2 hint tiers—tier 3 is locked in Master mode!', 'neutral');
      } else {
        setMissionBit('thinking', 'You\'ve already seen all 3 hint tiers for this mission!', 'neutral');
      }
      return;
    }

    // Target first unsolved puzzle slot (or first remaining bug)
    var targetSlot = null;
    if (currentLevel.puzzle && Array.isArray(currentLevel.puzzle.slots) && activeEditor.getSlotValues) {
      var placedMap = activeEditor.getSlotValues();
      for (var si = 0; si < currentLevel.puzzle.slots.length; si++) {
        var sl = currentLevel.puzzle.slots[si];
        if (!placedMap[sl.id] || placedMap[sl.id].text !== sl.expected) {
          targetSlot = sl;
          break;
        }
      }
    }
    var targetBugId = (targetSlot && targetSlot.bugId) || lastBugsRemaining[0] || currentLevel.bugs[0].id;
    var targetBug = currentLevel.bugs.filter(function (b) { return b.id === targetBugId; })[0] || currentLevel.bugs[0];
    var targetLine = targetSlot ? targetSlot.line : targetBug.lineHint;

    var nextTier = hintsUsed + 1;
    if (nextTier === 3 && diffCfg.hintTier3Cost > 0) {
      State.spendHintCoins(diffCfg.hintTier3Cost);
    }
    hintsUsed = nextTier;
    Audio.playSfx('hint');
    updateMissionHud();

    if (nextTier === 1) {
      setMissionBit('thinking', 'Hint 1 (Nudge): ' + currentLevel.hints[0], 'neutral');
    } else if (nextTier === 2) {
      activeEditor.setHintLine(targetLine);
      if (activeEditor.scrollToLine) activeEditor.scrollToLine(targetLine);
      if (currentLevel.isBoss && currentLevel.phases) {
        var targetPhase = currentLevel.phases.filter(function (ph) {
          return ph.bugIds.indexOf(targetBug.id) !== -1;
        })[0];
        var cleanClue = targetBug.label.replace(/\s*\([^)]*\)\s*/g, '').trim();
        var phaseLabel = targetPhase ? targetPhase.name + ' — ' : '';
        setMissionBit('thinking', 'Hint 2 (Spotlight Line ' + targetLine + '): ' + phaseLabel + 'check this slot: ' + cleanClue + '!', 'neutral');
      } else {
        setMissionBit('thinking', 'Hint 2 (Spotlight Line ' + targetLine + '): ' + currentLevel.hints[1], 'neutral');
      }
    } else {
      activeEditor.setHintLine(targetLine);
      if (activeEditor.scrollToLine) activeEditor.scrollToLine(targetLine);
      var exactHelp = targetSlot
        ? ('Try placing "' + targetSlot.expected.replace(/^\s+/, '') + '" into the highlighted slot on line ' + targetLine + '!')
        : targetBug.targetHint;
      setMissionBit('thinking', 'Hint 3 (Exact Clue): ' + exactHelp, 'neutral');
    }
  }

  function handleResetCode() {
    if (!currentLevel) return;
    Audio.playSfx('click');
    closeModal('modal-pause');
    loadMissionScreen(currentLevel);
  }

  function handleFillSolution() {
    if (!State.isPresenterMode() || !currentLevel || !activeEditor) return;
    Audio.playSfx('hint');
    dragManager.fillCanonicalSlots();
    setMissionBit('happy', 'Puzzle filled! Tap Investigate & Check to test it.', 'success');
  }

  // =========================================================================
  // Level 1 Spotlight Coach-Mark Tutorial
  // =========================================================================
  function positionTutorialStep() {
    var step = TUTORIAL_STEPS[tutorialStep];
    var targetEl = $(step.targetId);
    var overlay = $('tutorial-overlay');
    var box = $('tutorial-spotlight');
    var card = $('tutorial-card');

    if (!targetEl) {
      closeTutorial();
      return;
    }

    var rect = targetEl.getBoundingClientRect();
    box.style.left = Math.max(4, rect.left - 6) + 'px';
    box.style.top = Math.max(4, rect.top - 6) + 'px';
    box.style.width = (rect.width + 12) + 'px';
    box.style.height = (rect.height + 12) + 'px';

    $('tut-step-pill').textContent = 'Step ' + (tutorialStep + 1) + ' of 3';
    $('tut-title').textContent = step.title;
    $('tut-body').textContent = step.text;
    $('btn-tut-next').textContent = tutorialStep === 2 ? 'Got it! ✓' : 'Next →';

    // Position tutorial card smartly so it stays inside viewport
    var cardTop = rect.bottom + 14;
    if (cardTop + 185 > root.innerHeight) {
      cardTop = Math.max(12, rect.top - 195);
    }
    var cardLeft = Math.max(12, Math.min(rect.left, root.innerWidth - 356));
    card.style.top = cardTop + 'px';
    card.style.left = cardLeft + 'px';
    overlay.classList.add('is-active');
  }

  function openTutorial() {
    if (currentScreen !== 'mission' || !currentLevel || currentLevel.id !== 1) return;
    tutorialStep = 0;
    positionTutorialStep();
  }

  function closeTutorial() {
    $('tutorial-overlay').classList.remove('is-active');
    var st = State.getState();
    st.flags.tutorialSeen = true;
    State.saveState();
  }

  // =========================================================================
  // Level Complete, Achievements, Case Notes, Wardrobe, Settings, Victory, Cert
  // =========================================================================
  function animateCounter(el, targetVal) {
    if (!el) return;
    if (prefersReduced() || targetVal === 0) {
      el.textContent = String(targetVal);
      return;
    }
    var start = 0;
    var steps = 20;
    var step = 0;
    var tId = root.setInterval(function () {
      step++;
      el.textContent = String(Math.round((targetVal * step) / steps));
      if (step >= steps) {
        root.clearInterval(tId);
        var idx = counterTimers.indexOf(tId);
        if (idx !== -1) counterTimers.splice(idx, 1);
        el.textContent = String(targetVal);
      }
    }, 24);
    counterTimers.push(tId);
  }

  function showLevelCompleteScreen(reward) {
    var st = State.getState();
    $('complete-district-pill').textContent = currentLevel.kingdomDistrict.toUpperCase() + ' RESTORED!';
    $('complete-heading').textContent = 'Mission ' + currentLevel.id + ' Repaired!';
    $('complete-bit-wrap').innerHTML = UI.buildBitSvg({
      expression: reward.stars === 3 ? 'celebrating' : 'happy',
      size: 120,
      cosmetics: st.equippedCosmetics
    });

    var starsHtml = '';
    for (var s = 1; s <= 3; s++) {
      var filled = s <= reward.stars;
      starsHtml += UI.buildStarSvg(filled, true, (s - 1) * 180);
      if (filled && !prefersReduced()) {
        (function (delay) {
          root.setTimeout(function () { Audio.playSfx('star'); }, delay);
        })((s - 1) * 180);
      }
    }
    $('complete-stars-row').innerHTML = starsHtml;

    animateCounter($('complete-xp-count'), reward.xpGained);
    animateCounter($('complete-coins-count'), reward.coinsGained);

    var replayNote = $('complete-replay-note');
    if (reward.isFirstClear) {
      replayNote.textContent = 'First clear bonus awarded!';
    } else if (reward.xpGained > 0) {
      replayNote.textContent = 'Star improvement bonus! (+' + reward.xpGained + ' XP / +' + reward.coinsGained + ' coins)';
    } else {
      replayNote.textContent = 'Replay complete! Best rating kept: ' + reward.bestStars + '★ (no repeat farming).';
    }

    var rankUpBanner = $('complete-rankup-banner');
    if (reward.rankedUp) {
      rankUpBanner.style.display = 'inline-flex';
      rankUpBanner.textContent = 'RANK UP! You are now: ' + reward.newRank.name + '!';
    } else {
      rankUpBanner.style.display = 'none';
    }

    $('complete-rank-label').textContent = 'Rank: ' + reward.newRank.name + ' (' + st.xp + ' XP)';
    $('complete-xp-bar').style.width = reward.newRank.progressPct + '%';
    $('complete-why').textContent = currentLevel.whyItWorks;
    $('complete-note-text').textContent = currentLevel.detectiveNote;

    var badgesWrap = $('complete-badges-wrap');
    var badgesList = $('complete-badges-list');
    if (reward.newlyUnlockedBadges.length > 0) {
      badgesWrap.style.display = 'block';
      badgesList.innerHTML = reward.newlyUnlockedBadges.map(function (bid) {
        var def = State.BADGE_DEFS.filter(function (x) { return x.id === bid; })[0];
        return '<div class="pill pill--yellow" style="padding:6px 12px;">' +
          UI.buildBadgeSvg(bid, true).replace('width="64" height="64"', 'width="24" height="24"') +
          '<span>' + (def ? def.title : bid) + '</span></div>';
      }).join('');
    } else {
      badgesWrap.style.display = 'none';
      badgesList.innerHTML = '';
    }

    var nextBtn = $('btn-complete-next');
    nextBtn.textContent = currentLevel.id === 10 ? 'Celebrate Victory! →' : 'Next Mission (' + (currentLevel.id + 1) + ') →';
    navigateTo('complete');
  }

  function renderAchievementsScreen() {
    var st = State.getState();
    $('ach-count-pill').textContent = st.badges.length + ' / ' + State.BADGE_DEFS.length + ' Unlocked';
    var grid = $('achievements-grid');
    grid.innerHTML = State.BADGE_DEFS.map(function (b) {
      var unlocked = st.badges.indexOf(b.id) !== -1;
      return (
        '<div class="sticker-panel" style="display:flex;align-items:center;gap:14px;opacity:' + (unlocked ? '1' : '0.72') + ';">' +
          '<div>' + UI.buildBadgeSvg(b.id, unlocked) + '</div>' +
          '<div>' +
            '<span class="pill ' + (unlocked ? 'pill--mint' : 'pill--navy') + '" style="margin-bottom:4px;">' + (unlocked ? 'UNLOCKED' : 'LOCKED') + '</span>' +
            '<div style="font-family:var(--font-display);font-weight:800;font-size:1.05rem;">' + b.title + '</div>' +
            '<div style="font-size:0.86rem;color:var(--ink-muted);">' + b.desc + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function renderNotesScreen() {
    var st = State.getState();
    $('notes-count-pill').textContent = st.caseNotes.length + ' / 10 Collected';
    var grid = $('notes-grid');
    grid.innerHTML = Levels.LEVELS.map(function (lvl) {
      var unlocked = st.caseNotes.indexOf(lvl.id) !== -1;
      if (!unlocked) {
        return (
          '<div class="sticker-panel sticker-panel--elevated" style="opacity:0.78;">' +
            '<span class="pill pill--navy">MISSION ' + lvl.id + '</span>' +
            '<h3 class="panel-heading" style="margin-top:8px;">???</h3>' +
            '<p style="margin:0;font-size:0.88rem;color:var(--text-on-dark-muted);">Complete Mission ' + lvl.id + ' (' + lvl.kingdomDistrict + ') to unlock this Detective\'s Note.</p>' +
          '</div>'
        );
      }
      return (
        '<div class="sticker-panel">' +
          '<span class="pill pill--yellow">NOTE #' + lvl.id + ' • ' + lvl.kingdomDistrict + '</span>' +
          '<h3 class="panel-heading" style="margin-top:8px;">' + lvl.title + '</h3>' +
          '<p style="margin:0;font-weight:700;">' + lvl.detectiveNote + '</p>' +
        '</div>'
      );
    }).join('');
  }

  function renderWardrobeModal() {
    var st = State.getState();
    $('wardrobe-coins-pill').textContent = '🪙 ' + st.coins;
    $('wardrobe-bit-preview').innerHTML = UI.buildBitSvg({
      expression: 'happy',
      size: 112,
      cosmetics: st.equippedCosmetics
    });

    var grid = $('wardrobe-items-grid');
    grid.innerHTML = '';
    State.SHOP_ITEMS.forEach(function (item) {
      var owned = st.ownedCosmetics.indexOf(item.id) !== -1;
      var equipped = st.equippedCosmetics[item.slot] === item.id;
      var canAfford = st.coins >= item.cost;

      var card = document.createElement('div');
      card.className = 'sticker-panel';
      card.style.display = 'flex';
      card.style.flexDirection = 'column';
      card.style.justifyContent = 'space-between';
      card.style.gap = '8px';

      card.innerHTML =
        '<div style="display:flex;align-items:center;gap:10px;">' +
          UI.buildCosmeticIconSvg(item.id) +
          '<div><strong>' + item.name + '</strong><div class="pill pill--yellow" style="margin-top:3px;">🪙 ' + item.cost + '</div></div>' +
        '</div>' +
        '<p style="margin:0;font-size:0.84rem;color:var(--ink-muted);">' + item.desc + '</p>';

      var btn = document.createElement('button');
      btn.type = 'button';
      if (owned) {
        btn.className = 'btn btn--sm ' + (equipped ? 'btn--coral' : 'btn--mint');
        btn.textContent = equipped ? 'Unequip' : 'Equip';
        btn.addEventListener('click', function () {
          Audio.playSfx('click');
          State.toggleEquipItem(item.id);
          renderWardrobeModal();
          refreshLiveBitDisplays();
        });
      } else {
        btn.className = 'btn btn--sm btn--yellow';
        btn.disabled = !canAfford;
        btn.textContent = canAfford ? ('Buy (' + item.cost + ' 🪙)') : ('Need ' + item.cost + ' 🪙');
        btn.addEventListener('click', function () {
          var res = State.buyShopItem(item.id);
          if (res.ok) {
            Audio.playSfx('badge');
            showToast('Purchased & Equipped: ' + item.name + '!', 'mint');
            renderWardrobeModal();
            refreshLiveBitDisplays();
          } else {
            Audio.playSfx('incorrect');
          }
        });
      }
      card.appendChild(btn);
      grid.appendChild(card);
    });
  }

  function refreshLiveBitDisplays() {
    if (currentScreen === 'title') renderTitleScreen();
    else if (currentScreen === 'map') renderMapScreen();
    else if (currentScreen === 'mission') {
      setMissionBit('neutral');
      var topBit = $('mission-top-bit');
      if (topBit) {
        topBit.innerHTML = UI.buildBitSvg({
          expression: 'happy',
          size: 38,
          magnifyingGlass: false,
          cosmetics: State.getState().equippedCosmetics
        });
      }
    }
    else if (currentScreen === 'victory') renderVictoryScreen();
    else if (currentScreen === 'certificate') renderCertificateScreen();
  }

  function renderSettingsScreen() {
    var st = State.getState();
    $('settings-player-name').value = st.playerName;
    renderDifficultyChoices('settings-difficulty-cards');
    updateAudioButtons();
    updatePresenterRibbon();
  }

  function renderVictoryScreen() {
    var st = State.getState();
    $('victory-bit-wrap').innerHTML = UI.buildBitSvg({
      expression: 'celebrating',
      size: 150,
      waving: true,
      cosmetics: st.equippedCosmetics
    });
    $('victory-score').textContent = 'Score: ' + st.totalScore;
    $('victory-stars').textContent = '★ ' + State.getTotalStars(st) + ' / 30';
    $('victory-xp').textContent = st.xp + ' XP';
    $('victory-rank').textContent = State.getRankInfo(st.xp).name;
    $('victory-coins').textContent = '🪙 ' + st.coins;
    $('victory-badges').textContent = '🏆 ' + st.badges.length + ' / ' + State.BADGE_DEFS.length;
    confetti.burst(85, true);
  }

  function renderCertificateScreen() {
    var st = State.getState();
    var nameInput = $('cert-name-input');
    if (nameInput.value !== st.playerName) nameInput.value = st.playerName;
    $('cert-display-name').textContent = st.playerName || 'Detective';
    $('cert-stars-pill').textContent = '★ ' + State.getTotalStars(st) + ' / 30 Stars';
    $('cert-rank-pill').textContent = 'Rank: ' + State.getRankInfo(st.xp).name;
    $('cert-date-pill').textContent = new Date().toLocaleDateString();
    $('cert-bit-stamp').innerHTML = UI.buildBitSvg({
      expression: 'celebrating',
      size: 62,
      cosmetics: st.equippedCosmetics
    });
  }

  function renderSelftestScreen() {
    var tbody = $('selftest-tbody');
    var sumEl = $('selftest-summary');
    if (!root.SyntaxValidatorTests) {
      sumEl.textContent = 'Self-test script missing.';
      return;
    }
    var results = root.SyntaxValidatorTests.runAllValidatorTests();
    var passedCount = results.filter(function (r) { return r.passed; }).length;
    var allOk = passedCount === results.length;
    sumEl.className = 'pill ' + (allOk ? 'pill--mint' : 'pill--coral');
    sumEl.textContent = passedCount + ' / ' + results.length + ' checks passed';

    tbody.innerHTML = results.map(function (r, idx) {
      return '<tr class="' + (r.passed ? 'selftest-pass' : 'selftest-fail') + '">' +
        '<td>' + (idx + 1) + '</td>' +
        '<td>' + escapeHtml(r.levelId) + '</td>' +
        '<td>' + escapeHtml(r.name) + '</td>' +
        '<td>' + (r.passed ? 'PASS' : 'FAIL') + '</td>' +
        '<td>' + escapeHtml(r.details) + '</td>' +
      '</tr>';
    }).join('');
  }

  // =========================================================================
  // Modals (No alert/confirm/prompt)
  // =========================================================================
  function openModal(id) {
    var el = $(id);
    if (el) el.classList.add('is-open');
  }

  function closeModal(id) {
    var el = $(id);
    if (el) el.classList.remove('is-open');
  }

  function openConfirm(title, body, onConfirm) {
    $('modal-confirm-title').textContent = title;
    $('modal-confirm-body').textContent = body;
    confirmCallback = onConfirm;
    openModal('modal-confirm');
  }

  // =========================================================================
  // Presenter Mode Toggle
  // =========================================================================
  function togglePresenterMode() {
    if (State.isPresenterMode()) {
      State.exitPresenterMode();
      showToast('Presenter Mode exited — real student progress restored!', 'sky');
    } else {
      State.enterPresenterMode();
      showToast('Presenter Mode ON — isolated demo state active!', 'yellow');
    }
    updatePresenterRibbon();
    refreshScreenData(currentScreen);
    if (currentScreen === 'mission' && currentLevel) {
      updateMissionHud();
      if (activeEditor) activeEditor.setDifficulty(State.getState().difficulty);
    }
  }

  // =========================================================================
  // Bootstrap & Event Wiring
  // =========================================================================
  function bindEvents() {
    // Unlock Web Audio on first user gesture
    ['pointerdown', 'keydown'].forEach(function (evtName) {
      document.addEventListener(evtName, function firstGesture() {
        Audio.unlockOnGesture();
      }, { once: true });
    });

    // Global Presenter shortcut Ctrl+Shift+D + Escape to dismiss open modal/tutorial
    document.addEventListener('keydown', function (ev) {
      if (ev.ctrlKey && ev.shiftKey && ev.key.toLowerCase() === 'd') {
        ev.preventDefault();
        togglePresenterMode();
        return;
      }
      if (ev.key === 'Escape') {
        var openModals = document.querySelectorAll('.modal-backdrop.is-open');
        if (openModals && openModals.length > 0) {
          var topModal = openModals[openModals.length - 1];
          ev.preventDefault();
          if (topModal.id === 'modal-confirm') confirmCallback = null;
          topModal.classList.remove('is-open');
          return;
        }
        var tut = $('tutorial-overlay');
        if (tut && tut.classList.contains('is-active')) {
          ev.preventDefault();
          closeTutorial();
        }
      }
    });

    // Hash route (#selftest)
    root.addEventListener('hashchange', function () {
      if (root.location.hash === '#selftest') {
        navigateTo('selftest', true);
      }
    });

    // Speech bubble click/key skip
    [$('story-bubble'), $('mission-bit-bubble')].forEach(function (b) {
      if (!b) return;
      b.addEventListener('click', finishTypewriterNow);
      b.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          finishTypewriterNow();
        }
      });
    });

    // Persistent Corner Audio Bar + Settings Audio
    function toggleMute() {
      var st = State.getState();
      st.settings.masterMute = !st.settings.masterMute;
      State.saveState();
      Audio.refreshSettings();
      updateAudioButtons();
    }
    function toggleMusic() {
      var st = State.getState();
      st.settings.musicEnabled = !st.settings.musicEnabled;
      State.saveState();
      Audio.refreshSettings();
      updateAudioButtons();
    }
    function toggleSfx() {
      var st = State.getState();
      st.settings.sfxEnabled = !st.settings.sfxEnabled;
      State.saveState();
      Audio.refreshSettings();
      if (st.settings.sfxEnabled) Audio.playSfx('click');
      updateAudioButtons();
    }

    $('btn-audio-mute').addEventListener('click', toggleMute);
    $('btn-audio-music').addEventListener('click', toggleMusic);
    $('btn-audio-sfx').addEventListener('click', toggleSfx);
    $('btn-set-mute').addEventListener('click', toggleMute);
    $('btn-set-music').addEventListener('click', toggleMusic);
    $('btn-set-sfx').addEventListener('click', toggleSfx);

    // Title Screen
    $('btn-play-main').addEventListener('click', function () {
      Audio.playSfx('click');
      var st = State.getState();
      if (State.hasAnySavedProgress(st)) {
        navigateTo('map');
      } else if (!st.flags.difficultyPicked) {
        renderDifficultyChoices('modal-diff-cards');
        openModal('modal-difficulty');
      } else if (!st.flags.introSeen) {
        storyIndex = 0;
        navigateTo('story');
      } else {
        startLevel(1);
      }
    });
    $('btn-title-howto').addEventListener('click', function () {
      Audio.playSfx('click');
      prevScreenBeforeSub = 'title';
      navigateTo('howto');
    });
    $('btn-title-settings').addEventListener('click', function () {
      Audio.playSfx('click');
      prevScreenBeforeSub = 'title';
      navigateTo('settings');
    });
    $('btn-title-about').addEventListener('click', function () {
      Audio.playSfx('click');
      openModal('modal-about');
    });

    // Quick Difficulty Modal
    $('btn-diff-skip').addEventListener('click', function () {
      Audio.playSfx('click');
      var st = State.getState();
      st.flags.difficultyPicked = true;
      State.saveState();
      closeModal('modal-difficulty');
      storyIndex = 0;
      navigateTo('story');
    });
    $('btn-diff-confirm').addEventListener('click', function () {
      Audio.playSfx('click');
      var st = State.getState();
      st.flags.difficultyPicked = true;
      State.saveState();
      closeModal('modal-difficulty');
      storyIndex = 0;
      navigateTo('story');
    });

    // Intro Story
    $('btn-story-skip').addEventListener('click', function () {
      Audio.playSfx('click');
      finishIntroAndStartLevel1();
    });
    $('btn-story-prev').addEventListener('click', function () {
      if (storyIndex > 0) {
        Audio.playSfx('click');
        storyIndex -= 1;
        renderStoryPanel();
      }
    });
    $('btn-story-next').addEventListener('click', function () {
      Audio.playSfx('click');
      if (storyIndex < STORY_PANELS.length - 1) {
        storyIndex += 1;
        renderStoryPanel();
      } else {
        finishIntroAndStartLevel1();
      }
    });

    // Kingdom Map Navigation
    $('btn-map-home').addEventListener('click', function () {
      Audio.playSfx('click');
      navigateTo('title');
    });
    $('btn-map-next-mission').addEventListener('click', function () {
      Audio.playSfx('click');
      startLevel(State.getHighestAvailableLevel());
    });
    $('btn-open-wardrobe').addEventListener('click', function () {
      Audio.playSfx('click');
      renderWardrobeModal();
      openModal('modal-wardrobe');
    });
    $('btn-wardrobe-close').addEventListener('click', function () {
      Audio.playSfx('click');
      closeModal('modal-wardrobe');
    });
    $('btn-open-achievements').addEventListener('click', function () {
      Audio.playSfx('click');
      navigateTo('achievements');
    });
    $('btn-open-notes').addEventListener('click', function () {
      Audio.playSfx('click');
      navigateTo('notes');
    });
    $('btn-open-howto').addEventListener('click', function () {
      Audio.playSfx('click');
      prevScreenBeforeSub = 'map';
      navigateTo('howto');
    });
    $('btn-open-settings').addEventListener('click', function () {
      Audio.playSfx('click');
      prevScreenBeforeSub = 'map';
      navigateTo('settings');
    });
    $('btn-open-certificate').addEventListener('click', function () {
      Audio.playSfx('click');
      navigateTo('certificate');
    });

    // Boss Intro Screen
    $('btn-boss-intro-back').addEventListener('click', function () {
      Audio.playSfx('click');
      navigateTo('map');
    });
    $('btn-boss-intro-start').addEventListener('click', function () {
      Audio.playSfx('click');
      loadMissionScreen(Levels.getLevelById(10));
      navigateTo('mission');
    });

    // Mission Screen Actions
    $('btn-check-code').addEventListener('click', handleCheckCode);
    $('btn-hint').addEventListener('click', handleHint);
    $('btn-reset-code').addEventListener('click', handleResetCode);
    $('btn-fill-solution').addEventListener('click', handleFillSolution);
    $('btn-terminal-about').addEventListener('click', function () {
      Audio.playSfx('click');
      openModal('modal-about');
    });
    var missionHomeBtn = $('btn-mission-home');
    if (missionHomeBtn) {
      missionHomeBtn.addEventListener('click', function () {
        Audio.playSfx('click');
        stopMissionTimer();
        navigateTo('map');
      });
    }
    $('btn-mission-menu').addEventListener('click', function () {
      Audio.playSfx('click');
      openModal('modal-pause');
    });

    // Pause Modal
    $('btn-pause-resume').addEventListener('click', function () {
      Audio.playSfx('click');
      closeModal('modal-pause');
    });
    $('btn-pause-restart').addEventListener('click', function () {
      Audio.playSfx('click');
      closeModal('modal-pause');
      if (currentLevel) loadMissionScreen(currentLevel);
    });
    $('btn-pause-howto').addEventListener('click', function () {
      Audio.playSfx('click');
      closeModal('modal-pause');
      prevScreenBeforeSub = 'mission';
      navigateTo('howto');
    });
    $('btn-pause-settings').addEventListener('click', function () {
      Audio.playSfx('click');
      closeModal('modal-pause');
      prevScreenBeforeSub = 'mission';
      navigateTo('settings');
    });
    $('btn-pause-map').addEventListener('click', function () {
      Audio.playSfx('click');
      closeModal('modal-pause');
      stopMissionTimer();
      navigateTo('map');
    });

    // Tutorial Coach-Marks
    $('btn-tut-skip').addEventListener('click', function () {
      Audio.playSfx('click');
      closeTutorial();
    });
    $('btn-tut-next').addEventListener('click', function () {
      Audio.playSfx('click');
      if (tutorialStep < TUTORIAL_STEPS.length - 1) {
        tutorialStep += 1;
        positionTutorialStep();
      } else {
        closeTutorial();
      }
    });
    root.addEventListener('resize', function () {
      if ($('tutorial-overlay').classList.contains('is-active')) {
        positionTutorialStep();
      }
    });

    // Level Complete Actions
    $('btn-complete-map').addEventListener('click', function () {
      Audio.playSfx('click');
      navigateTo('map');
    });
    $('btn-complete-replay').addEventListener('click', function () {
      Audio.playSfx('click');
      if (currentLevel) {
        loadMissionScreen(currentLevel);
        navigateTo('mission');
      }
    });
    $('btn-complete-next').addEventListener('click', function () {
      Audio.playSfx('click');
      if (currentLevel && currentLevel.id < 10) {
        startLevel(currentLevel.id + 1);
      } else {
        navigateTo('victory');
      }
    });

    // Achievements, Case Notes, How To, Settings Back Buttons
    $('btn-ach-back').addEventListener('click', function () { Audio.playSfx('click'); navigateTo('map'); });
    $('btn-notes-back').addEventListener('click', function () { Audio.playSfx('click'); navigateTo('map'); });
    $('btn-howto-back').addEventListener('click', function () { Audio.playSfx('click'); navigateTo(prevScreenBeforeSub || 'map'); });
    $('btn-settings-back').addEventListener('click', function () { Audio.playSfx('click'); navigateTo(prevScreenBeforeSub || 'map'); });
    $('btn-howto-about').addEventListener('click', function () { Audio.playSfx('click'); openModal('modal-about'); });
    $('btn-settings-about').addEventListener('click', function () { Audio.playSfx('click'); openModal('modal-about'); });

    // Settings Controls
    $('settings-player-name').addEventListener('input', function (ev) {
      var st = State.getState();
      st.playerName = ev.target.value.trim().slice(0, 32) || 'Detective';
      State.saveState();
    });
    $('btn-settings-presenter').addEventListener('click', function () {
      Audio.playSfx('click');
      togglePresenterMode();
    });
    $('btn-settings-reset').addEventListener('click', function () {
      Audio.playSfx('click');
      openConfirm(
        'Reset All Progress?',
        'This will permanently clear all stars, XP, coins, badges, Wardrobe items, and Case Notes. Are you sure?',
        function () {
          State.resetRealProgress();
          showToast('Progress cleared! Starting fresh.', 'sky');
          navigateTo('title');
        }
      );
    });

    // About Modal
    $('btn-about-close').addEventListener('click', function () { Audio.playSfx('click'); closeModal('modal-about'); });
    $('btn-about-ok').addEventListener('click', function () { Audio.playSfx('click'); closeModal('modal-about'); });

    // Confirmation Modal
    $('btn-confirm-cancel').addEventListener('click', function () {
      Audio.playSfx('click');
      confirmCallback = null;
      closeModal('modal-confirm');
    });
    $('btn-confirm-yes').addEventListener('click', function () {
      Audio.playSfx('click');
      closeModal('modal-confirm');
      if (typeof confirmCallback === 'function') {
        var cb = confirmCallback;
        confirmCallback = null;
        cb();
      }
    });

    // Victory & Certificate
    $('btn-victory-cert').addEventListener('click', function () { Audio.playSfx('click'); navigateTo('certificate'); });
    $('btn-victory-map').addEventListener('click', function () { Audio.playSfx('click'); navigateTo('map'); });
    $('btn-victory-again').addEventListener('click', function () {
      Audio.playSfx('click');
      openConfirm(
        'Start a Brand New Adventure?',
        'Starting over will reset your saved progress back to Mission 1. Continue?',
        function () {
          State.resetRealProgress();
          navigateTo('title');
        }
      );
    });
    $('cert-name-input').addEventListener('input', function (ev) {
      var st = State.getState();
      st.playerName = ev.target.value.trim().slice(0, 32) || 'Detective';
      $('cert-display-name').textContent = st.playerName;
      State.saveState();
    });
    $('btn-cert-print').addEventListener('click', function () {
      Audio.playSfx('click');
      root.print();
    });
    $('btn-cert-map').addEventListener('click', function () {
      Audio.playSfx('click');
      navigateTo('map');
    });

    // Presenter Ribbon Controls
    $('presenter-level-select').addEventListener('change', function (ev) {
      Audio.playSfx('click');
      var lvl = Levels.getLevelById(Number(ev.target.value));
      if (lvl) {
        loadMissionScreen(lvl);
        navigateTo('mission');
      }
    });
    $('btn-presenter-boss').addEventListener('click', function () {
      Audio.playSfx('click');
      loadMissionScreen(Levels.getLevelById(10));
      navigateTo('mission');
    });
    $('btn-presenter-reset').addEventListener('click', function () {
      Audio.playSfx('click');
      State.resetPresenterDemo();
      showToast('Presenter demo reset!', 'yellow');
      if (currentScreen === 'mission' && currentLevel) loadMissionScreen(currentLevel);
      else refreshScreenData(currentScreen);
    });
    $('btn-presenter-exit').addEventListener('click', function () {
      Audio.playSfx('click');
      togglePresenterMode();
      navigateTo('map');
    });

    // Self-test Exit
    $('btn-selftest-exit').addEventListener('click', function () {
      root.location.hash = '';
      navigateTo('title', true);
    });
  }

  function init() {
    State.loadFromStorage();
    UI.renderLabBackground($('lab-bg'));
    if (UI.renderWelcomeScenery) UI.renderWelcomeScenery($('welcome-scenery'));
    confetti = UI.createConfettiEngine($('confetti-canvas'));
    bindEvents();

    if (root.location.hash === '#selftest') {
      navigateTo('selftest', true);
    } else {
      navigateTo('title', true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : globalThis);
