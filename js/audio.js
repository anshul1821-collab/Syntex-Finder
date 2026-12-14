/**
 * Syntax Fixer — Web Audio API Synthesizer (SFX + Calm Procedural Music Loop)
 * Strictly creates AudioContext after first user gesture; pauses on tab hidden.
 */
(function (root) {
  'use strict';

  var ctx = null;
  var masterGain = null;
  var sfxGain = null;
  var musicGain = null;
  var unlocked = false;

  // Music look-ahead scheduler state
  var musicTimer = null;
  var nextNoteTime = 0;
  var stepIndex = 0;

  // Gentle pentatonic lab melody (MIDI notes -> Hz)
  var MELODY_STEPS = [
    60, 0, 64, 67, 72, 0, 67, 64,
    62, 0, 65, 69, 71, 0, 67, 0,
    60, 0, 64, 67, 74, 0, 72, 67,
    65, 64, 62, 0, 60, 0, 0, 0
  ];
  var BASS_STEPS = [
    48, 0, 0, 0, 55, 0, 0, 0,
    50, 0, 0, 0, 55, 0, 0, 0,
    48, 0, 0, 0, 57, 0, 0, 0,
    53, 0, 55, 0, 48, 0, 0, 0
  ];

  function midiToHz(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function getSettings() {
    if (root.SyntaxState && root.SyntaxState.getState) {
      return root.SyntaxState.getState().settings;
    }
    return { masterMute: false, musicEnabled: true, sfxEnabled: true };
  }

  function ensureContext() {
    if (!unlocked) return null;
    if (!ctx) {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        masterGain = ctx.createGain();
        sfxGain = ctx.createGain();
        musicGain = ctx.createGain();

        sfxGain.connect(masterGain);
        musicGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        applyVolumes();
      } catch (e) {
        ctx = null;
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') {
      try {
        var p = ctx.resume();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {});
        }
      } catch (e2) {}
    }
    return ctx;
  }

  function applyVolumes() {
    if (!ctx || !masterGain || !sfxGain || !musicGain) return;
    var s = getSettings();
    var now = ctx.currentTime;
    masterGain.gain.setTargetAtTime(s.masterMute ? 0.0001 : 0.72, now, 0.02);
    sfxGain.gain.setTargetAtTime(s.sfxEnabled && !s.masterMute ? 0.68 : 0.0001, now, 0.02);
    musicGain.gain.setTargetAtTime(s.musicEnabled && !s.masterMute ? 0.14 : 0.0001, now, 0.04);
  }

  function unlockOnGesture() {
    unlocked = true;
    var c = ensureContext();
    applyVolumes();
    if (c && getSettings().musicEnabled && !getSettings().masterMute && !document.hidden) {
      startMusic();
    }
  }

  function playTone(freq, startTime, duration, type, peakGain, targetBus, slideToFreq) {
    if (!ctx) return;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideToFreq), startTime + duration);
    }

    // Short envelope to prevent clicks
    var attack = Math.min(0.015, duration * 0.25);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(targetBus || sfxGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.015);
  }

  function playSfx(name) {
    var s = getSettings();
    if (s.masterMute || !s.sfxEnabled) return;
    var c = ensureContext();
    if (!c) return;
    var t = c.currentTime;

    switch (name) {
      case 'click':
        playTone(540, t, 0.055, 'triangle', 0.22, sfxGain, 420);
        break;
      case 'hover':
        playTone(720, t, 0.025, 'sine', 0.06, sfxGain, 760);
        break;
      case 'pickup':
        playTone(440, t, 0.075, 'sine', 0.2, sfxGain, 660);
        break;
      case 'drop':
        playTone(660, t, 0.08, 'triangle', 0.24, sfxGain, 520);
        break;
      case 'correct':
        playTone(523.25, t, 0.12, 'triangle', 0.26, sfxGain);
        playTone(659.25, t + 0.09, 0.14, 'triangle', 0.26, sfxGain);
        playTone(783.99, t + 0.18, 0.22, 'sine', 0.28, sfxGain);
        break;
      case 'incorrect':
        playTone(270, t, 0.12, 'sawtooth', 0.14, sfxGain, 220);
        playTone(210, t + 0.11, 0.18, 'triangle', 0.18, sfxGain, 175);
        break;
      case 'hint':
        playTone(659.25, t, 0.1, 'sine', 0.2, sfxGain);
        playTone(880, t + 0.08, 0.16, 'sine', 0.22, sfxGain);
        break;
      case 'star':
        playTone(783.99, t, 0.11, 'triangle', 0.24, sfxGain, 1046.5);
        break;
      case 'badge':
        playTone(523.25, t, 0.1, 'triangle', 0.24, sfxGain);
        playTone(659.25, t + 0.09, 0.1, 'triangle', 0.24, sfxGain);
        playTone(783.99, t + 0.18, 0.1, 'triangle', 0.24, sfxGain);
        playTone(1046.5, t + 0.27, 0.26, 'sine', 0.28, sfxGain);
        break;
      case 'complete':
        [523.25, 659.25, 783.99, 1046.5].forEach(function (hz, idx) {
          playTone(hz, t + idx * 0.11, idx === 3 ? 0.36 : 0.14, 'triangle', 0.25, sfxGain);
        });
        break;
      case 'bossHit':
        playTone(190, t, 0.18, 'sawtooth', 0.26, sfxGain, 70);
        playTone(460, t + 0.04, 0.14, 'square', 0.16, sfxGain, 260);
        break;
      case 'victory':
        [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5, 1318.5].forEach(function (hz, idx) {
          playTone(hz, t + idx * 0.11, idx === 6 ? 0.55 : 0.16, 'triangle', 0.26, sfxGain);
        });
        break;
    }
  }

  function scheduleMusic() {
    if (!ctx || document.hidden) return;
    var s = getSettings();
    if (s.masterMute || !s.musicEnabled) return;

    var stepDuration = 0.28; // calm ~107 BPM eighth-note grid
    while (nextNoteTime < ctx.currentTime + 0.25) {
      var mel = MELODY_STEPS[stepIndex % MELODY_STEPS.length];
      var bas = BASS_STEPS[stepIndex % BASS_STEPS.length];
      if (mel > 0) {
        playTone(midiToHz(mel), nextNoteTime, 0.22, 'sine', 0.18, musicGain);
      }
      if (bas > 0) {
        playTone(midiToHz(bas), nextNoteTime, 0.42, 'triangle', 0.16, musicGain);
      }
      nextNoteTime += stepDuration;
      stepIndex = (stepIndex + 1) % MELODY_STEPS.length;
    }
  }

  function startMusic() {
    if (!unlocked) return;
    var s = getSettings();
    if (s.masterMute || !s.musicEnabled || document.hidden) return;
    var c = ensureContext();
    if (!c) return;
    applyVolumes();
    if (musicTimer) return;
    nextNoteTime = c.currentTime + 0.05;
    musicTimer = root.setInterval(scheduleMusic, 90);
  }

  function stopMusic() {
    if (musicTimer) {
      root.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function refreshSettings() {
    applyVolumes();
    var s = getSettings();
    if (s.masterMute || !s.musicEnabled || document.hidden) {
      stopMusic();
    } else if (unlocked) {
      startMusic();
    }
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      stopMusic();
      if (ctx && ctx.state === 'running') {
        try {
          var p = ctx.suspend();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        } catch (e) {}
      }
    } else {
      if (unlocked) {
        ensureContext();
        refreshSettings();
      }
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
  }

  root.SyntaxAudio = {
    unlockOnGesture: unlockOnGesture,
    playSfx: playSfx,
    startMusic: startMusic,
    stopMusic: stopMusic,
    refreshSettings: refreshSettings,
    isUnlocked: function () { return unlocked; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
