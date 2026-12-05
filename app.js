(function () {
  'use strict';

  var STORAGE_KEY = 'boardpulse_cbse_v2';
  var PRESETS = window.CBSE_PRESETS;
  var CATALOG = window.CBSE_CATALOG || { '12': [], '10': [] };
  var DEFAULT_FLASHCARDS = window.CBSE_FLASHCARDS || [];
  var GET_CHAPTERS = window.CBSE_GET_CHAPTERS || function () { return []; };
  var E = window.ExamEngine;

  var COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#ef4444'];

  var ui = {
    activeTab: 'today',
    dateFilter: 'all',
    timelineFilter: 'all',
    prepSubjectFilter: 'all',
    prepStatusFilter: 'all',
    prepSearch: '',
    flashcardFilter: 'all',
    flippedCards: {},
    loaderTimeoutId: null,
    drill: null
  };

  var focusTimer = {
    modeMinutes: 25,
    remainingSec: 25 * 60,
    endAt: null,
    running: false,
    chapterId: null,
    label: 'General Focus Session',
    intervalId: null
  };

  var PACER_PHASES = [
    { name: '10:15 Reading', minutes: 15 },
    { name: 'Sec A (MCQs)', minutes: 25 },
    { name: 'Sec B (2M)', minutes: 30 },
    { name: 'Sec C (3M)', minutes: 45 },
    { name: 'Sec D (Case)', minutes: 30 },
    { name: 'Sec E + Review', minutes: 50 }
  ];

  var examHallPacer = {
    phaseIdx: 0,
    remainingSec: PACER_PHASES[0].minutes * 60,
    endAt: null,
    running: false,
    soundEnabled: true,
    intervalId: null
  };

  var ICONS = {
    sun: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
    moon: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    calendar: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    clock: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    alert: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    play: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
    pause: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
    check: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    plus: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    user: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    bell: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    download: '<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function mergeFlashcardsWithCustom(existingCards) {
    var defaults = clone(DEFAULT_FLASHCARDS);
    var defaultMap = {};
    var existingMap = {};
    defaults.forEach(function (c) { defaultMap[c.id] = true; });
    (existingCards || []).forEach(function (c) {
      if (c && c.id) existingMap[c.id] = c;
    });
    defaults = defaults.map(function (card) {
      var existing = existingMap[card.id];
      if (existing) {
        if (Object.prototype.hasOwnProperty.call(existing, 'box')) card.box = existing.box;
        if (Object.prototype.hasOwnProperty.call(existing, 'dueDate')) card.dueDate = existing.dueDate;
      }
      return card;
    });
    var customCards = (existingCards || []).filter(function (c) {
      return c && (c.custom === true || (!defaultMap[c.id] && String(c.id).indexOf('fc-17') === 0) || c.autoWeak === true);
    });
    return customCards.concat(defaults);
  }

  function createDefaultState(presetId) {
    var preset = PRESETS[presetId] || PRESETS['cbse-12-pcm'];
    return {
      presetId: preset.id,
      presetLabel: preset.label,
      studentName: '',
      targetPercentage: 95,
      namePromptSkipped: false,
      exams: clone(preset.exams),
      milestones: clone(preset.milestones),
      chapters: clone(preset.chapters),
      mockScores: [],
      predictorOverrides: {},
      useBestOf5: true,
      flashcards: clone(DEFAULT_FLASHCARDS),
      checklist: clone(preset.checklist || []),
      dailySlots: 3,
      studyDates: [],
      studyMinutes: {},
      theme: 'light',
      notificationsEnabled: false,
      reminderLeadDays: 3,
      dismissedWarnings: [],
      onboardingDismissed: false
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState('cbse-12-pcm');
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.exams)) {
        return createDefaultState('cbse-12-pcm');
      }
      var merged = Object.assign(createDefaultState(parsed.presetId || 'cbse-12-pcm'), parsed);
      if (!Array.isArray(merged.flashcards) || merged.flashcards.length === 0) {
        merged.flashcards = clone(DEFAULT_FLASHCARDS);
      }
      return merged;
    } catch (err) {
      return createDefaultState('cbse-12-pcm');
    }
  }

  var state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showToast('Could not save to local storage.');
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDisplayDate(dateStr) {
    if (!dateStr) return 'No date';
    var d = E.parseDateTime(dateStr, '00:00');
    if (!d || isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  function formatDisplayTime(timeStr) {
    if (!timeStr) return '10:30 AM';
    var parts = timeStr.split(':').map(Number);
    var h = parts[0] || 0;
    var m = parts[1] || 0;
    var ampm = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 || 12;
    return h12 + ':' + (m < 10 ? '0' + m : m) + ' ' + ampm;
  }

  function formatLiveLocalClock(now) {
    var d = now instanceof Date ? now : new Date();
    var datePart = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    var timePart = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    return datePart + ' • ' + timePart;
  }

  function showToast(msg, undoLabel, onUndo) {
    var container = document.getElementById('toastContainer');
    if (!container) return;
    var el = document.createElement('div');
    el.className = 'toast';
    var span = document.createElement('span');
    span.textContent = msg;
    el.appendChild(span);

    if (undoLabel && typeof onUndo === 'function') {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo-btn';
      btn.textContent = undoLabel;
      btn.onclick = function () {
        onUndo();
        if (el.parentNode) el.parentNode.removeChild(el);
      };
      el.appendChild(btn);
    }

    container.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, undoLabel ? 6000 : 3200);
  }

  function hideBootLoader() {
    var loader = document.getElementById('appLoader');
    if (loader) loader.classList.add('is-done');
  }

  function showTransientLoader(msg, callback) {
    var loader = document.getElementById('appLoader');
    var msgEl = document.getElementById('loaderMessage');
    if (ui.loaderTimeoutId) {
      clearTimeout(ui.loaderTimeoutId);
      ui.loaderTimeoutId = null;
    }
    if (!loader) {
      callback();
      return;
    }
    if (msgEl && msg) msgEl.textContent = msg;
    loader.classList.remove('is-done');
    ui.loaderTimeoutId = setTimeout(function () {
      ui.loaderTimeoutId = null;
      callback();
      loader.classList.add('is-done');
    }, 240);
  }

  function playSchoolBell() {
    if (!examHallPacer.soundEnabled) return;
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var now = ctx.currentTime;
      [880, 660, 880].forEach(function (freq, idx) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.22);
        gain.gain.setValueAtTime(0.001, now + idx * 0.22);
        gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.22 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.22 + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.22);
        osc.stop(now + idx * 0.22 + 0.21);
      });
    } catch (err) {
      // AudioContext blocked or unavailable
    }
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
    var icon = document.getElementById('themeIcon');
    if (icon) icon.innerHTML = state.theme === 'dark' ? ICONS.sun : ICONS.moon;
  }

  function recordStudyToday(extraMinutes) {
    var todayStr = E.toISODate(new Date());
    if (state.studyDates.indexOf(todayStr) === -1) {
      state.studyDates.push(todayStr);
    }
    if (extraMinutes) {
      state.studyMinutes = state.studyMinutes || {};
      state.studyMinutes[todayStr] = (state.studyMinutes[todayStr] || 0) + extraMinutes;
    }
  }

  function toggleChapterDone(chapterId) {
    var todayStr = E.toISODate(new Date());
    var toggledTitle = '';
    var nowDone = false;
    state.chapters = state.chapters.map(function (ch) {
      if (ch.id === chapterId) {
        nowDone = !ch.done;
        toggledTitle = ch.title;
        return Object.assign({}, ch, {
          done: nowDone,
          completedAt: nowDone ? todayStr : null
        });
      }
      return ch;
    });
    if (nowDone) {
      recordStudyToday(0);
      showToast('Completed: ' + toggledTitle + ' — Study plan updated!');
    } else {
      showToast('Marked pending: ' + toggledTitle);
    }
    saveState();
    renderAll();
  }

  function toggleMilestoneDone(milestoneId) {
    state.milestones = state.milestones.map(function (ms) {
      if (ms.id === milestoneId) {
        return Object.assign({}, ms, { done: !ms.done });
      }
      return ms;
    });
    saveState();
    renderAll();
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatTimerClock(sec) {
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return pad2(m) + ':' + pad2(s);
  }

  function resetFocusTimerState(minutes) {
    if (minutes) focusTimer.modeMinutes = minutes;
    focusTimer.chapterId = null;
    focusTimer.label = 'General Focus Session';
    focusTimer.remainingSec = focusTimer.modeMinutes * 60;
    focusTimer.endAt = null;
  }

  function startFocusTimer(chapterId, label) {
    if (chapterId) {
      focusTimer.chapterId = chapterId;
      focusTimer.label = label || 'Chapter Focus Session';
    }
    if (!focusTimer.running) {
      focusTimer.running = true;
      focusTimer.endAt = Date.now() + focusTimer.remainingSec * 1000;
      focusTimer.intervalId = setInterval(function () {
        focusTimer.remainingSec = Math.max(0, Math.ceil((focusTimer.endAt - Date.now()) / 1000));
        if (focusTimer.remainingSec > 0) {
          var el = document.getElementById('focusClockDisplay');
          if (el) el.textContent = formatTimerClock(focusTimer.remainingSec);
        } else {
          pauseFocusTimer();
          recordStudyToday(focusTimer.modeMinutes);
          var completedName = focusTimer.label;
          if (focusTimer.chapterId) {
            var ch = state.chapters.find(function (c) { return c.id === focusTimer.chapterId; });
            if (ch && !ch.done) {
              ch.done = true;
              ch.completedAt = E.toISODate(new Date());
            }
          }
          resetFocusTimerState();
          saveState();
          showToast('Focus complete (' + completedName + '): +' + focusTimer.modeMinutes + 'm logged!');
          renderAll();
        }
      }, 1000);
    }
    renderTodayView();
  }

  function pauseFocusTimer() {
    if (focusTimer.running && focusTimer.endAt !== null) {
      focusTimer.remainingSec = Math.max(0, Math.ceil((focusTimer.endAt - Date.now()) / 1000));
    }
    focusTimer.running = false;
    focusTimer.endAt = null;
    if (focusTimer.intervalId) {
      clearInterval(focusTimer.intervalId);
      focusTimer.intervalId = null;
    }
  }

  function resetFocusTimer(minutes) {
    pauseFocusTimer();
    resetFocusTimerState(minutes);
    renderTodayView();
  }

  function completeFocusSession() {
    pauseFocusTimer();
    var rawElapsed = Math.round((focusTimer.modeMinutes * 60 - focusTimer.remainingSec) / 60);
    var elapsedMin = rawElapsed > 0 ? rawElapsed : focusTimer.modeMinutes;
    recordStudyToday(elapsedMin);
    if (focusTimer.chapterId) {
      var ch = state.chapters.find(function (c) { return c.id === focusTimer.chapterId; });
      if (ch && !ch.done) {
        ch.done = true;
        ch.completedAt = E.toISODate(new Date());
      }
    }
    resetFocusTimerState();
    saveState();
    showToast('Logged ' + elapsedMin + ' min study session!');
    renderAll();
  }

  function startPacerTimer() {
    if (!examHallPacer.running) {
      playSchoolBell();
      examHallPacer.running = true;
      examHallPacer.endAt = Date.now() + examHallPacer.remainingSec * 1000;
      examHallPacer.intervalId = setInterval(function () {
        var now = Date.now();
        var advancedPhases = 0;
        while (examHallPacer.phaseIdx < PACER_PHASES.length - 1 && now >= examHallPacer.endAt) {
          examHallPacer.phaseIdx++;
          examHallPacer.endAt += PACER_PHASES[examHallPacer.phaseIdx].minutes * 60 * 1000;
          advancedPhases++;
        }
        examHallPacer.remainingSec = Math.max(0, Math.ceil((examHallPacer.endAt - now) / 1000));
        if (advancedPhases) {
          playSchoolBell();
          showToast('Bell! Next phase: ' + PACER_PHASES[examHallPacer.phaseIdx].name);
          renderToolkitView();
        }
        if (examHallPacer.remainingSec > 0) {
          var el = document.getElementById('pacerClockDisplay');
          if (el) el.textContent = formatTimerClock(examHallPacer.remainingSec);
        } else {
          playSchoolBell();
          if (examHallPacer.phaseIdx < PACER_PHASES.length - 1) {
            examHallPacer.phaseIdx++;
            examHallPacer.remainingSec = PACER_PHASES[examHallPacer.phaseIdx].minutes * 60;
            showToast('Bell! Next phase: ' + PACER_PHASES[examHallPacer.phaseIdx].name);
            renderToolkitView();
          } else {
            pausePacerTimer();
            showToast('Exam Hall 3h15m Simulation Complete — Pens Down!');
            renderToolkitView();
          }
        }
      }, 1000);
    }
    renderToolkitView();
  }

  function pausePacerTimer() {
    if (examHallPacer.running && examHallPacer.endAt !== null) {
      examHallPacer.remainingSec = Math.max(0, Math.ceil((examHallPacer.endAt - Date.now()) / 1000));
    }
    examHallPacer.running = false;
    examHallPacer.endAt = null;
    if (examHallPacer.intervalId) {
      clearInterval(examHallPacer.intervalId);
      examHallPacer.intervalId = null;
    }
  }

  function resetPacerTimer() {
    pausePacerTimer();
    examHallPacer.phaseIdx = 0;
    examHallPacer.remainingSec = PACER_PHASES[0].minutes * 60;
    examHallPacer.endAt = null;
    renderToolkitView();
  }

  function nextPacerPhase() {
    if (examHallPacer.phaseIdx < PACER_PHASES.length - 1) {
      examHallPacer.phaseIdx++;
      examHallPacer.remainingSec = PACER_PHASES[examHallPacer.phaseIdx].minutes * 60;
      examHallPacer.endAt = examHallPacer.running
        ? Date.now() + examHallPacer.remainingSec * 1000
        : null;
      playSchoolBell();
      renderToolkitView();
    }
  }

  function updateLiveCountdowns() {
    var now = new Date();
    var nodes = document.querySelectorAll('[data-cd-date]');
    nodes.forEach(function (node) {
      var dateStr = node.getAttribute('data-cd-date');
      var timeStr = node.getAttribute('data-cd-time') || '10:30';
      var cd = E.getCountdown(dateStr, timeStr, now);
      var dEl = node.querySelector('[data-cd-unit="d"]');
      var hEl = node.querySelector('[data-cd-unit="h"]');
      var mEl = node.querySelector('[data-cd-unit="m"]');
      var sEl = node.querySelector('[data-cd-unit="s"]');
      if (dEl) dEl.textContent = pad2(cd.days);
      if (hEl) hEl.textContent = pad2(cd.hours);
      if (mEl) mEl.textContent = pad2(cd.minutes);
      if (sEl) sEl.textContent = pad2(cd.seconds);
    });

    var clockEl = document.getElementById('greeterClock');
    if (clockEl) {
      clockEl.textContent = formatLiveLocalClock(now);
    }
    var greetEl = document.getElementById('greeterPhrase');
    if (greetEl) {
      var tg = E.getTimeGreeting(now);
      var displayName = state.studentName ? state.studentName : 'CBSE Scholar';
      greetEl.textContent = tg.greeting + ', ' + displayName + '!';
    }
  }

  function renderGreeter() {
    var now = new Date();
    var tg = E.getTimeGreeting(now);
    var displayName = state.studentName ? state.studentName : 'CBSE Scholar';
    var stats = E.getSubjectStats(state.exams, state.chapters, now, state.mockScores);
    var pred = E.computePredictedBoardPercentage(stats, state.predictorOverrides, state.useBestOf5);
    var nextExam = E.getNextExam(state.exams, now);
    var daysToFirst = nextExam ? E.daysBetweenDates(E.toISODate(now), nextExam.date) : null;

    document.getElementById('greeterBar').innerHTML =
      '<div>' +
        '<h2 class="greeter-title" id="greeterPhrase">' + escapeHtml(tg.greeting + ', ' + displayName + '!') + '</h2>' +
        '<div class="greeter-meta">' +
          '<span class="greeter-clock" id="greeterClock">' + escapeHtml(formatLiveLocalClock(now)) + '</span>' +
          (daysToFirst !== null ? '<span>• ' + daysToFirst + ' days to ' + escapeHtml(nextExam.subject) + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
        '<span class="pill pill-primary">Goal: ' + escapeHtml(state.targetPercentage || 95) + '%</span>' +
        '<span class="pill ' + (pred.overallPct >= (state.targetPercentage || 95) ? 'pill-success' : 'pill-neutral') + '" id="greeterProjectedBadge">Projected: ' + pred.overallPct + '%</span>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-tab="timeline">Timeline</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="btnEditProfile">' + ICONS.user + ' ' + (state.studentName ? 'Profile' : 'Set Name') + '</button>' +
      '</div>';
  }

  function renderOnboarding() {
    var banner = document.getElementById('onboardingBanner');
    if (state.onboardingDismissed) {
      banner.classList.add('hidden');
      return;
    }
    banner.classList.remove('hidden');
    banner.innerHTML =
      '<div>' +
        '<div style="font-weight:800;font-size:0.95rem;">Official CBSE 2027 Schedule Loaded</div>' +
        '<div style="font-size:0.82rem;color:var(--text-soft);">Theory exams: Feb 16 – Apr 9, 2027 (Class 12) &amp; Feb 16 – Mar 9, 2027 (Class 10). Pick your stream or add electives:</div>' +
      '</div>' +
      '<div class="onboarding-pills">' +
        Object.keys(PRESETS).map(function (key) {
          var p = PRESETS[key];
          var active = state.presetId === key;
          return '<button type="button" class="filter-pill ' + (active ? 'active' : '') + '" data-quick-preset="' + escapeHtml(key) + '">' + escapeHtml(p.grade + ' ' + p.stream) + '</button>';
        }).join('') +
        '<button type="button" class="btn btn-ghost btn-sm" id="btnDismissOnboarding">Got it</button>' +
      '</div>';
  }

  function renderHero() {
    var now = new Date();
    var todayStr = E.toISODate(now);
    var nextExam = E.getNextExam(state.exams, now);
    var stats = E.getSubjectStats(state.exams, state.chapters, now, state.mockScores);
    var overall = E.computeOverallReadiness(stats);
    var streak = E.computeStreak(state.studyDates, now);
    var todayMins = (state.studyMinutes && state.studyMinutes[todayStr]) || 0;

    var nextEl = document.getElementById('nextExamHero');
    if (nextExam) {
      var cd = E.getCountdown(nextExam.date, nextExam.time, now);
      var exStat = stats.find(function (s) { return s.exam.id === nextExam.id; });
      var gcalUrl = E.buildGoogleCalendarUrl(nextExam, 'exam');
      nextEl.innerHTML =
        '<div class="hero-eyebrow">' +
          '<span>Next CBSE 2027 Board Exam</span>' +
          '<span>' + escapeHtml(formatDisplayDate(nextExam.date)) + '</span>' +
        '</div>' +
        '<div>' +
          '<div class="hero-subject-row">' +
            '<h1 class="hero-subject">' + escapeHtml(nextExam.subject) + '</h1>' +
            (nextExam.code ? '<span class="hero-code">Code ' + escapeHtml(nextExam.code) + '</span>' : '') +
          '</div>' +
          '<div class="hero-meta">' +
            '<span>' + ICONS.clock + ' ' + escapeHtml(formatDisplayTime(nextExam.time)) + ' (' + (nextExam.durationMinutes || 180) + 'm)</span>' +
            '<span>' + escapeHtml(nextExam.center || 'CBSE Exam Centre') + '</span>' +
            (exStat ? '<span>' + exStat.done + '/' + exStat.total + ' chapters (' + exStat.progressPct + '%)</span>' : '') +
          '</div>' +
        '</div>' +
        '<div class="countdown-boxes" data-cd-date="' + escapeHtml(nextExam.date) + '" data-cd-time="' + escapeHtml(nextExam.time) + '">' +
          '<div class="cd-box"><div class="cd-num" data-cd-unit="d">' + pad2(cd.days) + '</div><div class="cd-label">Days</div></div>' +
          '<div class="cd-box"><div class="cd-num" data-cd-unit="h">' + pad2(cd.hours) + '</div><div class="cd-label">Hours</div></div>' +
          '<div class="cd-box"><div class="cd-num" data-cd-unit="m">' + pad2(cd.minutes) + '</div><div class="cd-label">Minutes</div></div>' +
          '<div class="cd-box"><div class="cd-num" data-cd-unit="s">' + pad2(cd.seconds) + '</div><div class="cd-label">Seconds</div></div>' +
        '</div>' +
        '<div class="hero-footer">' +
          '<button type="button" class="btn btn-sm hero-btn" data-jump-subject="' + escapeHtml(nextExam.id) + '">View ' + escapeHtml(nextExam.subject) + ' Syllabus →</button>' +
          '<a class="btn btn-sm hero-btn" href="' + escapeHtml(gcalUrl) + '" target="_blank" rel="noopener noreferrer">' + ICONS.calendar + ' Add to Google Calendar</a>' +
        '</div>';
    } else {
      nextEl.innerHTML =
        '<div class="hero-eyebrow"><span>Board Exam Countdown</span><span>All Clear</span></div>' +
        '<div>' +
          '<h1 class="hero-subject">No upcoming exams scheduled</h1>' +
          '<p class="hero-meta">Add an exam from the 2027 CBSE catalog or load a preset.</p>' +
        '</div>' +
        '<div class="hero-footer">' +
          '<button type="button" class="btn btn-sm hero-btn" id="heroAddExamBtn">+ Add Exam</button>' +
        '</div>';
    }

    var r = 34;
    var circ = 2 * Math.PI * r;
    var offset = circ - (overall.readiness / 100) * circ;
    var ringColor = overall.readiness >= 75 ? '#059669' : (overall.readiness >= 45 ? '#4f46e5' : '#d97706');

    var readinessEl = document.getElementById('readinessHero');
    readinessEl.innerHTML =
      '<div class="readiness-top">' +
        '<div class="ring-wrap">' +
          '<svg viewBox="0 0 82 82">' +
            '<circle class="ring-bg" cx="41" cy="41" r="' + r + '"></circle>' +
            '<circle class="ring-fg" cx="41" cy="41" r="' + r + '" style="stroke:' + ringColor + ';stroke-dasharray:' + circ.toFixed(2) + ';stroke-dashoffset:' + offset.toFixed(2) + '"></circle>' +
          '</svg>' +
          '<div class="ring-val">' + overall.readiness + '%</div>' +
        '</div>' +
        '<div>' +
          '<div style="font-size:0.78rem;font-weight:700;color:var(--text-soft);text-transform:uppercase;letter-spacing:0.05em;">Board Readiness</div>' +
          '<div style="font-size:1.05rem;font-weight:800;margin-top:2px;">' + overall.doneChapters + ' / ' + overall.totalChapters + ' Chapters Done</div>' +
          '<div style="font-size:0.82rem;color:var(--text-soft);margin-top:2px;">Syllabus: <strong>' + overall.progress + '%</strong> • Focused today: <strong>' + todayMins + 'm</strong></div>' +
        '</div>' +
      '</div>' +
      '<div class="readiness-stats">' +
        '<div class="mini-stat">' +
          '<div class="mini-stat-label">Study Streak</div>' +
          '<div class="mini-stat-value">' + streak.current + ' day' + (streak.current === 1 ? '' : 's') + '</div>' +
        '</div>' +
        '<div class="mini-stat">' +
          '<div class="mini-stat-label">Best Streak</div>' +
          '<div class="mini-stat-value">' + streak.longest + ' day' + (streak.longest === 1 ? '' : 's') + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" class="btn btn-ghost btn-sm" data-tab="analytics">Readiness &amp; % Predictor →</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="btnCheckInToday">' + (streak.studiedToday ? 'Studied Today ✓' : 'Check In Today') + '</button>' +
      '</div>';
  }

  function renderWarnings() {
    var now = new Date();
    var allWarnings = E.computeSmartWarnings(state.exams, state.chapters, state.milestones, now);
    var active = allWarnings.filter(function (w) {
      return state.dismissedWarnings.indexOf(w.id) === -1;
    });

    var notifDot = document.getElementById('notifDot');
    if (notifDot) {
      if (active.length > 0) notifDot.classList.remove('hidden');
      else notifDot.classList.add('hidden');
    }

    var container = document.getElementById('warningsSection');
    if (active.length === 0) {
      container.innerHTML = '';
      return;
    }

    container.innerHTML = active.slice(0, 4).map(function (w) {
      var actionBtn = '';
      if (w.type === 'behind-schedule' && w.subjectIds && w.subjectIds[0]) {
        actionBtn = '<button type="button" class="btn btn-secondary btn-sm" data-rebalance-subject="' + escapeHtml(w.subjectIds[0]) + '">Auto-Rebalance</button>';
      }
      return (
        '<div class="warning-banner ' + escapeHtml(w.severity) + '">' +
          '<div class="warning-main">' +
            '<span style="margin-top:2px;">' + ICONS.alert + '</span>' +
            '<div>' +
              '<div class="warning-title">' + escapeHtml(w.title) + '</div>' +
              '<div class="warning-detail">' + escapeHtml(w.detail) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="warning-actions">' +
            actionBtn +
            '<button type="button" class="btn btn-ghost btn-sm" data-dismiss-warning="' + escapeHtml(w.id) + '" title="Dismiss warning">✕</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function renderTodayView() {
    var now = new Date();
    var plan = E.generateTodayPlan(state.exams, state.chapters, state.milestones, {
      now: now,
      dailySlots: state.dailySlots,
      mockScores: state.mockScores
    });

    document.getElementById('tabCountToday').textContent = String(plan.tasks.length);

    var focusHtml =
      '<div class="card focus-timer-card">' +
        '<div>' +
          '<div style="font-size:0.76rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--primary);">Study Focus Timer</div>' +
          '<div style="font-weight:700;font-size:0.96rem;margin-top:2px;">' + escapeHtml(focusTimer.label) + '</div>' +
          '<div style="display:flex;gap:6px;margin-top:8px;">' +
            '<button type="button" class="filter-pill ' + (focusTimer.modeMinutes === 25 ? 'active' : '') + '" data-timer-mode="25">25 min</button>' +
            '<button type="button" class="filter-pill ' + (focusTimer.modeMinutes === 50 ? 'active' : '') + '" data-timer-mode="50">50 min</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">' +
          '<div class="focus-clock" id="focusClockDisplay">' + formatTimerClock(focusTimer.remainingSec) + '</div>' +
          '<div style="display:flex;gap:6px;">' +
            (focusTimer.running
              ? '<button type="button" class="btn btn-secondary btn-sm" id="btnFocusPause">' + ICONS.pause + ' Pause</button>'
              : '<button type="button" class="btn btn-primary btn-sm" id="btnFocusStart">' + ICONS.play + ' Start</button>') +
            '<button type="button" class="btn btn-ghost btn-sm" id="btnFocusReset">Reset</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="btnFocusComplete">' + ICONS.check + ' Log Done</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var tasksHtml = '';
    if (plan.tasks.length === 0) {
      tasksHtml =
        '<div class="card" style="text-align:center;padding:28px;">' +
          '<h3 style="margin:4px 0;">All planned chapters are complete</h3>' +
          '<p class="section-sub">Log a CBSE Sample Paper score in Readiness &amp; % or drill Revision Flashcards.</p>' +
        '</div>';
    } else {
      tasksHtml = plan.tasks.map(function (item) {
        var urgentPill = item.overdueDays > 0
          ? '<span class="pill pill-danger">' + item.overdueDays + 'd overdue</span>'
          : (item.isDueToday
            ? '<span class="pill pill-warning">Due today</span>'
            : '<span class="pill pill-primary">' + item.daysLeft + 'd to exam</span>');

        var confPill = item.chapter.confidence === 'weak'
          ? '<span class="pill pill-danger">Weak</span>'
          : '';

        return (
          '<div class="today-task" style="border-left-color:' + escapeHtml(item.exam.color || '#4f46e5') + ';">' +
            '<div class="task-left">' +
              '<button type="button" class="check-btn" data-toggle-chapter="' + escapeHtml(item.chapter.id) + '" aria-label="Mark ' + escapeHtml(item.chapter.title) + ' done">' + ICONS.check + '</button>' +
              '<div>' +
                '<div class="task-title">' + escapeHtml(item.chapter.title) + '</div>' +
                '<div class="task-meta">' +
                  '<span class="pill pill-neutral">' + escapeHtml(item.exam.subject) + '</span>' +
                  urgentPill +
                  confPill +
                  '<span>Target: ' + escapeHtml(formatDisplayDate(item.chapter.targetDate)) + '</span>' +
                  '<span>~' + escapeHtml(item.chapter.estimatedHours || 2.5) + 'h</span>' +
                '</div>' +
                '<div style="font-size:0.78rem;color:var(--text-soft);margin-top:6px;">Priority: ' + escapeHtml(item.reason) + '</div>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;flex-shrink:0;">' +
              '<button type="button" class="btn btn-ghost btn-sm" data-focus-chapter="' + escapeHtml(item.chapter.id) + '" data-focus-label="' + escapeHtml(item.exam.subject + ': ' + item.chapter.title) + '">' + ICONS.play + ' Focus</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-toggle-chapter="' + escapeHtml(item.chapter.id) + '">Done</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    var alertsHtml = '';
    if (plan.revisionAlerts.length > 0) {
      alertsHtml =
        '<div class="card">' +
          '<h3 style="margin:0 0 10px;font-size:1rem;">Smart Revision &amp; Milestone Focus</h3>' +
          '<div style="display:flex;flex-direction:column;gap:10px;">' +
            plan.revisionAlerts.map(function (al) {
              return (
                '<div style="padding:10px 12px;border-radius:10px;background:var(--surface-alt);border:1px solid var(--border);">' +
                  '<div style="font-weight:700;font-size:0.9rem;">' + escapeHtml(al.title) + '</div>' +
                  '<div style="font-size:0.82rem;color:var(--text-soft);margin-top:2px;">' + escapeHtml(al.detail) + '</div>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>';
    }

    document.getElementById('view-today').innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<h2 class="section-title">Today\'s Adaptive Study Plan</h2>' +
          '<p class="section-sub">' + escapeHtml(formatDisplayDate(plan.todayStr)) + ' • ' + plan.totalPendingChapters + ' chapters pending • ~' + plan.totalEstimatedHours + ' hrs planned today</p>' +
        '</div>' +
        '<div class="today-controls">' +
          '<label class="form-label" for="dailySlotsSelect">Daily target:</label>' +
          '<select id="dailySlotsSelect" class="form-control" style="width:auto;">' +
            [2, 3, 4, 5, 6].map(function (n) {
              return '<option value="' + n + '"' + (state.dailySlots === n ? ' selected' : '') + '>' + n + ' chapters/day</option>';
            }).join('') +
          '</select>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btnRebalanceAll">Rebalance All Dates</button>' +
        '</div>' +
      '</div>' +
      focusHtml +
      '<div style="display:flex;flex-direction:column;gap:10px;">' + tasksHtml + '</div>' +
      alertsHtml;
  }

  function renderTimelineView() {
    var now = new Date();
    var timeline = E.buildMasterTimeline(state.exams, state.milestones, now);

    var filtered = timeline.filter(function (item) {
      if (ui.timelineFilter === 'all') return true;
      if (ui.timelineFilter === 'exam') return item.kind === 'exam';
      return item.category === ui.timelineFilter;
    });

    var filters = [
      { id: 'all', label: 'Full 2026–27 Season' },
      { id: 'exam', label: 'Board Exams' },
      { id: 'practical', label: 'Practicals' },
      { id: 'pre-board', label: 'Pre-Boards' },
      { id: 'admit-card', label: 'Admit Card' },
      { id: 'result', label: 'Result Day' }
    ];

    var itemsHtml = filtered.length === 0
      ? '<div class="card"><p>No events match this filter.</p></div>'
      : '<div class="timeline-list">' + filtered.map(function (item) {
        var badge = item.kind === 'exam'
          ? '<span class="pill pill-primary">Board Exam</span>'
          : '<span class="pill pill-info">' + escapeHtml(item.category) + '</span>';
        var daysText = item.daysLeft < 0
          ? Math.abs(item.daysLeft) + 'd ago'
          : (item.daysLeft === 0 ? 'TODAY' : 'In ' + item.daysLeft + ' days');
        var gapPill = (item.gapFromPrev !== null && item.gapFromPrev <= 2 && item.kind === 'exam')
          ? '<span class="pill pill-danger">' + item.gapFromPrev + 'd gap</span>'
          : '';

        return (
          '<div class="card timeline-item ' + (item.isPast ? 'is-past' : '') + '">' +
            '<span class="timeline-dot" style="background:' + escapeHtml(item.color) + ';"></span>' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">' +
              '<div>' +
                '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                  '<strong style="font-size:1rem;">' + escapeHtml(item.title) + '</strong>' +
                  badge +
                  gapPill +
                '</div>' +
                '<div style="font-size:0.84rem;color:var(--text-soft);margin-top:4px;">' + escapeHtml(formatDisplayDate(item.date)) + ' • ' + escapeHtml(formatDisplayTime(item.time)) + '</div>' +
                (item.subtitle ? '<div style="font-size:0.84rem;color:var(--text-muted);margin-top:5px;">' + escapeHtml(item.subtitle) + '</div>' : '') +
              '</div>' +
              '<span class="pill ' + (item.daysLeft <= 7 && item.daysLeft >= 0 ? 'pill-warning' : 'pill-neutral') + '">' + escapeHtml(daysText) + '</span>' +
            '</div>' +
          '</div>'
        );
      }).join('') + '</div>';

    document.getElementById('view-timeline').innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<h2 class="section-title">Master 2026–27 CBSE Timeline</h2>' +
          '<p class="section-sub">Unified schedule from Pre-Boards &amp; Practicals (Jan 1 – Feb 13) through Board Exams (Feb 16 – Apr 9) to Result Day.</p>' +
        '</div>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="btnPrintTimeline">Print Date Sheet</button>' +
      '</div>' +
      '<div class="filter-pills">' +
        filters.map(function (f) {
          return '<button type="button" class="filter-pill ' + (ui.timelineFilter === f.id ? 'active' : '') + '" data-timeline-filter="' + f.id + '">' + f.label + '</button>';
        }).join('') +
      '</div>' +
      itemsHtml;
  }

  function renderExamsView() {
    var now = new Date();
    var stats = E.getSubjectStats(state.exams, state.chapters, now, state.mockScores);
    document.getElementById('tabCountExams').textContent = String(stats.length);

    var listHtml = '';
    if (stats.length === 0) {
      listHtml = '<div class="card"><p>No exams added yet. Click "+ Add Exam" to pick from official 2027 CBSE subjects.</p></div>';
    } else {
      listHtml = stats.map(function (st, idx) {
        var ex = st.exam;
        var cd = st.countdown;
        var gcalUrl = E.buildGoogleCalendarUrl(ex, 'exam');

        var gapStripHtml = '';
        if (idx > 0) {
          var prev = stats[idx - 1].exam;
          var gap = E.daysBetweenDates(prev.date, ex.date);
          var stripClass = gap <= 1 ? 'crunch' : (gap <= 3 ? 'tight' : 'comfy');
          var stripLabel = gap === 0
            ? 'Same day as ' + prev.subject + '!'
            : (gap === 1 ? '1-day crunch after ' + prev.subject : gap + ' days gap after ' + prev.subject);
          gapStripHtml =
            '<div class="gap-strip ' + stripClass + '">' +
              '<span>' + escapeHtml(stripLabel) + '</span>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-gap-plan="' + escapeHtml(ex.id) + '" style="min-height:26px;padding:2px 8px;">View Plan</button>' +
            '</div>';
        }

        var statusPill = st.status === 'no-syllabus'
          ? '<span class="pill pill-neutral">Add Chapters</span>'
          : (st.status === 'completed'
            ? '<span class="pill pill-success">Ready ✓</span>'
            : (st.status === 'behind' || st.status === 'urgent'
              ? '<span class="pill pill-danger">' + (st.overdue > 0 ? st.overdue + ' overdue' : 'Crunch time') + '</span>'
              : '<span class="pill pill-primary">Readiness ' + st.readinessScore + '%</span>'));

        return (
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
            gapStripHtml +
            '<div class="card exam-card" style="border-top-color:' + escapeHtml(ex.color || '#4f46e5') + ';">' +
              '<div class="exam-card-head">' +
                '<div>' +
                  '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                    '<h3 class="exam-subject-name">' + escapeHtml(ex.subject) + '</h3>' +
                    (ex.code ? '<span class="pill pill-neutral">' + escapeHtml(ex.code) + '</span>' : '') +
                  '</div>' +
                  '<div style="font-size:0.84rem;color:var(--text-soft);margin-top:4px;">' + escapeHtml(formatDisplayDate(ex.date)) + ' • ' + escapeHtml(formatDisplayTime(ex.time)) + '</div>' +
                '</div>' +
                statusPill +
              '</div>' +
              '<div class="exam-mini-cd" data-cd-date="' + escapeHtml(ex.date) + '" data-cd-time="' + escapeHtml(ex.time) + '">' +
                '<div><div class="val" data-cd-unit="d">' + pad2(cd.days) + '</div><div class="lbl">Days</div></div>' +
                '<div><div class="val" data-cd-unit="h">' + pad2(cd.hours) + '</div><div class="lbl">Hrs</div></div>' +
                '<div><div class="val" data-cd-unit="m">' + pad2(cd.minutes) + '</div><div class="lbl">Min</div></div>' +
                '<div><div class="val" data-cd-unit="s">' + pad2(cd.seconds) + '</div><div class="lbl">Sec</div></div>' +
              '</div>' +
              '<div>' +
                '<div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:6px;">' +
                  '<span>Syllabus: <strong>' + st.done + '/' + st.total + '</strong> (' + st.progressPct + '%)</span>' +
                  '<span>Pace: <strong>' + st.requiredPace + '</strong> ch/day</span>' +
                '</div>' +
                '<div class="progress-bar-track"><div class="progress-bar-fill" style="width:' + st.progressPct + '%;background:' + escapeHtml(ex.color || '#4f46e5') + ';"></div></div>' +
              '</div>' +
              '<div class="exam-card-actions">' +
                '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
                  '<button type="button" class="btn btn-secondary btn-sm" data-jump-subject="' + escapeHtml(ex.id) + '">Chapters</button>' +
                  '<button type="button" class="btn btn-secondary btn-sm" data-gap-plan="' + escapeHtml(ex.id) + '">Gap Battle Plan</button>' +
                  '<a class="btn btn-ghost btn-sm" href="' + escapeHtml(gcalUrl) + '" target="_blank" rel="noopener noreferrer">' + ICONS.calendar + ' Google Cal</a>' +
                '</div>' +
                '<div style="display:flex;gap:6px;">' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-edit-exam="' + escapeHtml(ex.id) + '">Edit</button>' +
                  '<button type="button" class="btn btn-danger-ghost btn-sm" data-delete-exam="' + escapeHtml(ex.id) + '">Delete</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    document.getElementById('view-exams').innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<h2 class="section-title">CBSE 2027 Board Examinations</h2>' +
          '<p class="section-sub">Official 2027 dates, visual gap-day strips, live countdowns, and Gap Battle Plans.</p>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btnAddExam">' + ICONS.plus + ' Add Exam</button>' +
      '</div>' +
      '<div class="grid-2">' + listHtml + '</div>';
  }

  function renderDatesView() {
    var now = new Date();
    var todayStr = E.toISODate(now);
    var sorted = state.milestones.slice().sort(function (a, b) {
      return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0);
    });
    document.getElementById('tabCountDates').textContent = String(sorted.filter(function (m) { return !m.done; }).length);

    var filtered = sorted.filter(function (m) {
      return ui.dateFilter === 'all' || m.category === ui.dateFilter;
    });

    var categoryMeta = {
      'practical': { label: 'Practical', pill: 'pill-info' },
      'admit-card': { label: 'Admit Card', pill: 'pill-warning' },
      'pre-board': { label: 'Pre-Board', pill: 'pill-primary' },
      'result': { label: 'Result Day', pill: 'pill-success' }
    };

    var cardsHtml = filtered.length === 0
      ? '<div class="card"><p>No important dates in this category yet.</p></div>'
      : filtered.map(function (ms) {
        var meta = categoryMeta[ms.category] || { label: ms.category, pill: 'pill-neutral' };
        var diff = E.daysBetweenDates(todayStr, ms.date);
        var cdText = diff < 0 ? Math.abs(diff) + 'd ago' : (diff === 0 ? 'TODAY' : 'In ' + diff + ' days');
        var gcalUrl = E.buildGoogleCalendarUrl(ms, 'milestone');

        return (
          '<div class="card milestone-card ' + (ms.done ? 'is-done' : '') + '">' +
            '<div class="task-left">' +
              '<button type="button" class="check-btn ' + (ms.done ? 'done' : '') + '" data-toggle-milestone="' + escapeHtml(ms.id) + '" aria-label="Toggle milestone done">' + ICONS.check + '</button>' +
              '<div>' +
                '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                  '<span class="ms-title" style="font-weight:700;font-size:1rem;">' + escapeHtml(ms.title) + '</span>' +
                  '<span class="pill ' + meta.pill + '">' + escapeHtml(meta.label) + '</span>' +
                  '<span class="pill ' + (diff <= 5 && diff >= 0 && !ms.done ? 'pill-danger' : 'pill-neutral') + '">' + escapeHtml(cdText) + '</span>' +
                '</div>' +
                '<div style="font-size:0.84rem;color:var(--text-soft);margin-top:4px;">' + escapeHtml(formatDisplayDate(ms.date)) + ' • ' + escapeHtml(formatDisplayTime(ms.time)) + '</div>' +
                (ms.notes ? '<div style="font-size:0.84rem;color:var(--text-muted);margin-top:6px;">' + escapeHtml(ms.notes) + '</div>' : '') +
              '</div>' +
            '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;flex-shrink:0;">' +
              '<a class="btn btn-ghost btn-sm" href="' + escapeHtml(gcalUrl) + '" target="_blank" rel="noopener noreferrer">' + ICONS.calendar + ' Cal</a>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-edit-milestone="' + escapeHtml(ms.id) + '">Edit</button>' +
              '<button type="button" class="btn btn-danger-ghost btn-sm" data-delete-milestone="' + escapeHtml(ms.id) + '">Delete</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

    var filters = [
      { id: 'all', label: 'All Dates' },
      { id: 'pre-board', label: 'Pre-Boards' },
      { id: 'practical', label: 'Practicals' },
      { id: 'admit-card', label: 'Admit Card' },
      { id: 'result', label: 'Result Day' }
    ];

    document.getElementById('view-dates').innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<h2 class="section-title">Important Dates Beyond Exams</h2>' +
          '<p class="section-sub">CBSE Practicals (Jan 1 – Feb 13, 2027), Pre-Boards, Admit Card, and Result Day.</p>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="btnAddMilestone">' + ICONS.plus + ' Add Date</button>' +
      '</div>' +
      '<div class="filter-pills">' +
        filters.map(function (f) {
          return '<button type="button" class="filter-pill ' + (ui.dateFilter === f.id ? 'active' : '') + '" data-date-filter="' + f.id + '">' + f.label + '</button>';
        }).join('') +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:10px;">' + cardsHtml + '</div>';
  }

  function renderPrepView() {
    var now = new Date();
    var todayStr = E.toISODate(now);
    var stats = E.getSubjectStats(state.exams, state.chapters, now, state.mockScores);
    var overall = E.computeOverallReadiness(stats);
    document.getElementById('tabCountPrep').textContent = overall.progress + '%';

    var query = ui.prepSearch.trim().toLowerCase();

    var visibleStats = stats.filter(function (st) {
      return ui.prepSubjectFilter === 'all' || st.exam.id === ui.prepSubjectFilter;
    });

    var subjectBlocks = visibleStats.map(function (st) {
      var ex = st.exam;
      var chapters = state.chapters.filter(function (ch) {
        if (ch.subjectId !== ex.id) return false;
        if (query && (ch.title + ' ' + (ch.unit || '')).toLowerCase().indexOf(query) === -1) return false;
        if (ui.prepStatusFilter === 'pending') return !ch.done;
        if (ui.prepStatusFilter === 'done') return ch.done;
        if (ui.prepStatusFilter === 'overdue') return !ch.done && ch.targetDate && ch.targetDate < todayStr;
        if (ui.prepStatusFilter === 'weak') return ch.confidence === 'weak';
        return true;
      });

      var rowsHtml = chapters.length === 0
        ? '<div style="font-size:0.86rem;color:var(--text-soft);padding:10px 0;">No chapters match this filter. Click "+ Chapter" to add topics.</div>'
        : chapters.map(function (ch) {
          var isOverdue = !ch.done && ch.targetDate && ch.targetDate < todayStr;
          return (
            '<div class="chapter-row ' + (ch.done ? 'is-done' : '') + '">' +
              '<div class="chapter-info">' +
                '<button type="button" class="check-btn ' + (ch.done ? 'done' : '') + '" data-toggle-chapter="' + escapeHtml(ch.id) + '" aria-label="Toggle chapter done">' + ICONS.check + '</button>' +
                '<div>' +
                  '<div class="chapter-name">' + escapeHtml(ch.title) + '</div>' +
                  '<div class="chapter-sub">' +
                    '<span>' + escapeHtml(ch.unit || 'NCERT') + '</span>' +
                    (ch.weightage ? '<span class="pill pill-neutral">' + escapeHtml(ch.weightage) + '</span>' : '') +
                    '<span>~' + escapeHtml(ch.estimatedHours || 2.5) + 'h</span>' +
                    (isOverdue ? '<span class="pill pill-danger">Overdue</span>' : '') +
                  '</div>' +
                '</div>' +
              '</div>' +
              '<div class="chapter-actions">' +
                '<select class="inline-select" data-chapter-confidence="' + escapeHtml(ch.id) + '" aria-label="Confidence level">' +
                  '<option value="weak"' + (ch.confidence === 'weak' ? ' selected' : '') + '>Weak</option>' +
                  '<option value="medium"' + (!ch.confidence || ch.confidence === 'medium' ? ' selected' : '') + '>Medium</option>' +
                  '<option value="strong"' + (ch.confidence === 'strong' ? ' selected' : '') + '>Strong</option>' +
                '</select>' +
                '<input type="date" class="inline-date-input" value="' + escapeHtml(ch.targetDate || '') + '" data-chapter-date="' + escapeHtml(ch.id) + '" aria-label="Target date for ' + escapeHtml(ch.title) + '" />' +
                '<button type="button" class="btn btn-danger-ghost btn-sm" data-delete-chapter="' + escapeHtml(ch.id) + '" title="Delete chapter">✕</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');

      return (
        '<div class="card subject-prep-card">' +
          '<div class="section-header">' +
            '<div>' +
              '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
                '<span style="width:10px;height:10px;border-radius:50%;background:' + escapeHtml(ex.color || '#4f46e5') + ';display:inline-block;"></span>' +
                '<h3 style="margin:0;font-size:1.05rem;">' + escapeHtml(ex.subject) + '</h3>' +
                '<span class="pill pill-neutral">' + st.done + '/' + st.total + ' (' + st.progressPct + '%)</span>' +
                (st.overdue > 0 ? '<span class="pill pill-danger">' + st.overdue + ' overdue</span>' : '') +
              '</div>' +
              '<div style="font-size:0.8rem;color:var(--text-soft);margin-top:3px;">Exam in ' + st.daysLeft + ' days (' + escapeHtml(formatDisplayDate(ex.date)) + ') • Readiness ' + st.readinessScore + '%</div>' +
            '</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
              '<button type="button" class="btn btn-secondary btn-sm" data-rebalance-subject="' + escapeHtml(ex.id) + '">Rebalance Dates</button>' +
              '<button type="button" class="btn btn-primary btn-sm" data-add-chapter="' + escapeHtml(ex.id) + '">+ Chapter</button>' +
            '</div>' +
          '</div>' +
          '<div class="progress-bar-track"><div class="progress-bar-fill" style="width:' + st.progressPct + '%;background:' + escapeHtml(ex.color || '#4f46e5') + ';"></div></div>' +
          '<div class="chapter-list">' + rowsHtml + '</div>' +
        '</div>'
      );
    }).join('');

    document.getElementById('view-prep').innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<h2 class="section-title">Preparation Timeline &amp; NCERT Syllabus</h2>' +
          '<p class="section-sub">Tag weak chapters, set target dates, and auto-rebalance before exam day.</p>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<input type="search" id="prepSearchInput" class="form-control" style="width:200px;" value="' + escapeHtml(ui.prepSearch) + '" placeholder="Search chapters..." />' +
          '<select id="prepSubjectSelect" class="form-control" style="width:auto;">' +
            '<option value="all">All Subjects</option>' +
            stats.map(function (st) {
              return '<option value="' + escapeHtml(st.exam.id) + '"' + (ui.prepSubjectFilter === st.exam.id ? ' selected' : '') + '>' + escapeHtml(st.exam.subject) + '</option>';
            }).join('') +
          '</select>' +
          '<select id="prepStatusSelect" class="form-control" style="width:auto;">' +
            '<option value="all"' + (ui.prepStatusFilter === 'all' ? ' selected' : '') + '>All Chapters</option>' +
            '<option value="pending"' + (ui.prepStatusFilter === 'pending' ? ' selected' : '') + '>Pending Only</option>' +
            '<option value="overdue"' + (ui.prepStatusFilter === 'overdue' ? ' selected' : '') + '>Overdue Only</option>' +
            '<option value="weak"' + (ui.prepStatusFilter === 'weak' ? ' selected' : '') + '>Weak Only</option>' +
            '<option value="done"' + (ui.prepStatusFilter === 'done' ? ' selected' : '') + '>Completed Only</option>' +
          '</select>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:14px;">' + subjectBlocks + '</div>';
  }

  function renderVelocityChartSvg(series) {
    var w = 540;
    var h = 150;
    var padL = 24;
    var padB = 22;
    var plotH = h - padB - 14;
    var maxMin = Math.max(30, Math.max.apply(null, series.map(function (d) { return d.minutes; })));
    var barW = Math.floor((w - padL - 10) / series.length) - 6;

    var bars = series.map(function (d, i) {
      var x = padL + i * ((w - padL - 10) / series.length) + 3;
      var bh = Math.round((d.minutes / maxMin) * plotH);
      var y = 14 + (plotH - bh);
      var dotY = Math.max(12, 14 + plotH - Math.min(plotH, d.chaptersDone * 22));
      return (
        '<g>' +
          '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + barW + '" height="' + Math.max(2, bh) + '" rx="4" fill="var(--primary)" opacity="' + (d.minutes > 0 ? '0.85' : '0.18') + '"><title>' + escapeHtml(d.iso) + ': ' + d.minutes + ' min, ' + d.chaptersDone + ' ch</title></rect>' +
          (d.chaptersDone > 0 ? '<circle cx="' + (x + barW / 2).toFixed(1) + '" cy="' + dotY + '" r="4" fill="var(--success)" />' : '') +
          '<text x="' + (x + barW / 2).toFixed(1) + '" y="' + (h - 5) + '" text-anchor="middle" font-size="10" fill="var(--text-soft)">' + escapeHtml(d.label) + '</text>' +
        '</g>'
      );
    }).join('');

    return (
      '<div class="svg-chart-wrap">' +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;max-width:100%;height:auto;display:block;">' +
          '<line x1="' + padL + '" y1="' + (14 + plotH) + '" x2="' + (w - 8) + '" y2="' + (14 + plotH) + '" stroke="var(--border)" stroke-width="1" />' +
          bars +
        '</svg>' +
      '</div>'
    );
  }

  function renderAnalyticsView() {
    var now = new Date();
    var stats = E.getSubjectStats(state.exams, state.chapters, now, state.mockScores);
    var streak = E.computeStreak(state.studyDates, now);
    var pred = E.computePredictedBoardPercentage(stats, state.predictorOverrides, state.useBestOf5);
    var goal = Number(state.targetPercentage) || 95;
    var topLeaks = E.getTopMarksLeakingChapters(state.mockScores, state.chapters, state.exams);
    var velocitySeries = E.get14DayVelocityData(state.studyMinutes, state.chapters, now);

    var subjectBars = stats.map(function (st) {
      var badge = st.readinessScore >= 75 ? 'pill-success' : (st.readinessScore >= 45 ? 'pill-warning' : 'pill-danger');
      var mockBadge = st.mockAvgPct !== null
        ? '<span class="pill pill-info">Mocks ' + st.mockAvgPct + '% (' + st.mockCount + ')</span>'
        : '';
      return (
        '<div style="display:flex;flex-direction:column;gap:6px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;font-size:0.9rem;flex-wrap:wrap;gap:6px;">' +
            '<strong>' + escapeHtml(st.exam.subject) + '</strong>' +
            '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">' +
              mockBadge +
              '<span style="font-size:0.8rem;color:var(--text-soft);">' + st.done + '/' + st.total + ' ch</span>' +
              '<span class="pill ' + badge + '">Readiness ' + st.readinessScore + '%</span>' +
            '</div>' +
          '</div>' +
          '<div class="progress-bar-track"><div class="progress-bar-fill" style="width:' + st.readinessScore + '%;background:' + escapeHtml(st.exam.color || '#4f46e5') + ';"></div></div>' +
        '</div>'
      );
    }).join('');

    var predictorRows = pred.subjects.map(function (item) {
      return (
        '<div class="predictor-row" style="' + (!item.countedInBestOf5 ? 'opacity:0.58;' : '') + '">' +
          '<div>' +
            '<strong>' + escapeHtml(item.exam.subject) + '</strong>' +
            (!item.countedInBestOf5 ? ' <span class="pill pill-neutral">Excluded (6th)</span>' : '') +
            '<div style="font-size:0.76rem;color:var(--text-soft);">Theory /' + item.theoryMax + ' + Practical /' + item.practicalMax + '</div>' +
          '</div>' +
          '<div class="predictor-sliders">' +
            '<div>' +
              '<input type="range" class="range-slider" min="0" max="' + item.theoryMax + '" value="' + item.theoryScore + '" data-pred-theory="' + escapeHtml(item.exam.id) + '" aria-label="Theory marks for ' + escapeHtml(item.exam.subject) + '" />' +
              '<div style="font-size:0.76rem;color:var(--text-soft);">Theory: <strong id="pred-theory-val-' + escapeHtml(item.exam.id) + '">' + item.theoryScore + '/' + item.theoryMax + '</strong></div>' +
            '</div>' +
            '<div>' +
              '<input type="range" class="range-slider" min="0" max="' + item.practicalMax + '" value="' + item.practicalScore + '" data-pred-practical="' + escapeHtml(item.exam.id) + '" aria-label="Practical marks for ' + escapeHtml(item.exam.subject) + '" />' +
              '<div style="font-size:0.76rem;color:var(--text-soft);">Practical/IA: <strong id="pred-prac-val-' + escapeHtml(item.exam.id) + '">' + item.practicalScore + '/' + item.practicalMax + '</strong></div>' +
            '</div>' +
          '</div>' +
          '<div style="text-align:right;">' +
            '<span class="pill ' + (item.totalScore >= 90 ? 'pill-success' : (item.totalScore >= 75 ? 'pill-primary' : 'pill-warning')) + '" id="pred-total-' + escapeHtml(item.exam.id) + '" style="font-size:0.86rem;">' + item.totalScore + '/100</span>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var leaksHtml = topLeaks.length === 0
      ? '<p style="font-size:0.86rem;color:var(--text-soft);margin:0;">Tag chapters where you lost marks when logging a Sample Paper to surface your biggest marks-leaks.</p>'
      : topLeaks.slice(0, 6).map(function (lk, idx) {
        return (
          '<div class="chapter-row">' +
            '<div>' +
              '<div style="font-weight:700;font-size:0.9rem;">#' + (idx + 1) + ' ' + escapeHtml(lk.title) + '</div>' +
              '<div style="font-size:0.78rem;color:var(--text-soft);">' + escapeHtml(lk.subject) + ' • Flagged across ' + lk.count + ' paper(s)</div>' +
            '</div>' +
            '<span class="pill pill-danger">-' + lk.totalLost + 'M leaked</span>' +
          '</div>'
        );
      }).join('');

    var mocksHtml = (state.mockScores || []).length === 0
      ? '<p style="font-size:0.86rem;color:var(--text-soft);margin:0;">No CBSE sample paper or pre-board mock scores logged yet.</p>'
      : (state.mockScores || []).slice().reverse().map(function (m) {
        var ex = state.exams.find(function (e) { return e.id === m.subjectId; });
        var pct = Math.round(((Number(m.scored) || 0) / (Number(m.maxMarks) || 80)) * 100);
        return (
          '<div class="chapter-row">' +
            '<div>' +
              '<div style="font-weight:700;font-size:0.9rem;">' + escapeHtml(ex ? ex.subject : 'Subject') + ' — ' + escapeHtml(m.title) + '</div>' +
              '<div style="font-size:0.78rem;color:var(--text-soft);">' + escapeHtml(formatDisplayDate(m.date)) + ((m.leakedChapters && m.leakedChapters.length) ? ' • ' + m.leakedChapters.length + ' weak chapter(s) tagged' : '') + '</div>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:8px;">' +
              '<span class="pill ' + (pct >= 80 ? 'pill-success' : (pct >= 60 ? 'pill-primary' : 'pill-warning')) + '">' + escapeHtml(m.scored) + '/' + escapeHtml(m.maxMarks) + ' (' + pct + '%)</span>' +
              '<button type="button" class="btn btn-danger-ghost btn-sm" data-delete-mock="' + escapeHtml(m.id) + '">✕</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

    var checklistHtml = (state.checklist || []).map(function (item) {
      return (
        '<div class="checklist-row ' + (item.done ? 'is-done' : '') + '">' +
          '<button type="button" class="check-btn ' + (item.done ? 'done' : '') + '" data-toggle-check="' + escapeHtml(item.id) + '">' + ICONS.check + '</button>' +
          '<span>' + escapeHtml(item.text) + '</span>' +
        '</div>'
      );
    }).join('');

    document.getElementById('view-analytics').innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<h2 class="section-title">Readiness, Board % Predictor &amp; Marks-Leak Insights</h2>' +
          '<p class="section-sub">Simulate Theory + Practical marks, track 14-day study velocity, and export a shareable Readiness Card.</p>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btnDownloadCardPng">' + ICONS.download + ' Readiness Card PNG</button>' +
          '<button type="button" class="btn btn-primary btn-sm" id="btnAddMock">' + ICONS.plus + ' Log Sample Paper Score</button>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="section-header" style="margin-bottom:12px;">' +
          '<div>' +
            '<h3 style="margin:0;font-size:1.05rem;">CBSE 2027 Board Percentage "What-If" Simulator</h3>' +
            '<p style="margin:2px 0 0;font-size:0.82rem;color:var(--text-soft);">Goal: <strong>' + goal + '%</strong>' + (pred.bestOf5Applied ? ' • <strong>CBSE Best-of-5 active</strong> (English + top 4)' : '') + '</p>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            (stats.length >= 6
              ? '<label style="display:inline-flex;align-items:center;gap:6px;font-size:0.82rem;font-weight:600;cursor:pointer;"><input type="checkbox" id="chkBestOf5"' + (state.useBestOf5 ? ' checked' : '') + ' /> Best-of-5</label>'
              : '') +
            '<span class="pill ' + (pred.overallPct >= goal ? 'pill-success' : 'pill-warning') + '" id="predProjectedBadge" style="font-size:0.95rem;padding:5px 12px;">Projected: ' + pred.overallPct + '%</span>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="btnResetPredictor">Reset Sliders</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;">' + predictorRows + '</div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card">' +
          '<h3 style="margin:0 0 12px;font-size:1rem;">Subject Readiness Breakdown</h3>' +
          '<div style="display:flex;flex-direction:column;gap:14px;">' + subjectBars + '</div>' +
        '</div>' +
        '<div class="card" style="display:flex;flex-direction:column;gap:14px;">' +
          '<div>' +
            '<h3 style="margin:0 0 4px;font-size:1rem;">14-Day Study Minutes &amp; Chapter Velocity</h3>' +
            '<p style="margin:0 0 8px;font-size:0.82rem;color:var(--text-soft);">Bars = focused minutes • Green dots = chapters completed • Streak: <strong>' + streak.current + 'd</strong></p>' +
            renderVelocityChartSvg(velocitySeries) +
          '</div>' +
          '<div>' +
            '<h3 style="margin:0 0 8px;font-size:1rem;">CBSE Exam &amp; Practical Checklist</h3>' +
            '<div style="display:flex;flex-direction:column;gap:6px;">' + checklistHtml + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="grid-2">' +
        '<div class="card">' +
          '<h3 style="margin:0 0 12px;font-size:1rem;">Top Marks-Leaking Chapters</h3>' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' + leaksHtml + '</div>' +
        '</div>' +
        '<div class="card">' +
          '<h3 style="margin:0 0 12px;font-size:1rem;">CBSE Sample Paper &amp; Pre-Board Scores</h3>' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' + mocksHtml + '</div>' +
        '</div>' +
      '</div>';
  }

  function renderToolkitView() {
    var todayStr = E.toISODate(new Date());
    var cards = state.flashcards || [];
    var dueCount = cards.filter(function (c) { return !c.dueDate || c.dueDate <= todayStr; }).length;
    var subjects = ['all'];
    cards.forEach(function (c) {
      if (subjects.indexOf(c.subject) === -1) subjects.push(c.subject);
    });

    var visibleCards = cards.filter(function (c) {
      return ui.flashcardFilter === 'all' || c.subject === ui.flashcardFilter;
    });

    var cardsHtml = visibleCards.map(function (fc) {
      var flipped = Boolean(ui.flippedCards[fc.id]);
      var boxLabel = 'Box ' + (fc.box || 1);
      return (
        '<div class="flashcard ' + (flipped ? 'is-flipped' : '') + '" data-flip-card="' + escapeHtml(fc.id) + '" role="button" tabindex="0" aria-pressed="' + (flipped ? 'true' : 'false') + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
            '<div style="display:flex;gap:6px;align-items:center;">' +
              '<span class="pill pill-primary">' + escapeHtml(fc.subject) + '</span>' +
              '<span class="pill pill-neutral">' + boxLabel + '</span>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:6px;">' +
              '<span style="font-size:0.74rem;color:var(--text-soft);">' + (flipped ? 'Answer' : 'Flip') + '</span>' +
              '<button type="button" class="btn btn-danger-ghost btn-sm" data-delete-flashcard="' + escapeHtml(fc.id) + '" title="Delete card" style="padding:2px 6px;min-height:24px;">✕</button>' +
            '</div>' +
          '</div>' +
          '<div style="font-weight:' + (flipped ? '500' : '700') + ';font-size:' + (flipped ? '0.9rem' : '1rem') + ';">' +
            escapeHtml(flipped ? fc.back : fc.front) +
          '</div>' +
        '</div>'
      );
    }).join('');

    var activePhase = PACER_PHASES[examHallPacer.phaseIdx];
    var pacerSegmentsHtml = PACER_PHASES.map(function (ph, idx) {
      var cls = idx < examHallPacer.phaseIdx ? 'done' : (idx === examHallPacer.phaseIdx ? 'active' : '');
      return '<div class="pacer-seg ' + cls + '">' + escapeHtml(ph.name) + '<br><strong>' + ph.minutes + 'm</strong></div>';
    }).join('');

    document.getElementById('view-toolkit').innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<h2 class="section-title">Revision Toolkit &amp; Exam Hall Pacer</h2>' +
          '<p class="section-sub">Spaced-repetition rapid-fire flashcards and live CBSE 3h15m Exam Hall Bell Simulator.</p>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btnGenWeakCards">Auto-Generate Weak Cards</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="btnStartDrill">Rapid-Fire Drill (' + dueCount + ' due)</button>' +
          '<button type="button" class="btn btn-primary btn-sm" id="btnAddFlashcard">' + ICONS.plus + ' Add Flashcard</button>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">' +
          '<div>' +
            '<div style="font-size:0.76rem;font-weight:700;text-transform:uppercase;color:var(--primary);">CBSE Exam Hall Bell &amp; Section Pacer</div>' +
            '<h3 style="margin:2px 0 4px;font-size:1.02rem;">Active Phase: ' + escapeHtml(activePhase.name) + ' (' + activePhase.minutes + ' mins)</h3>' +
            '<p style="margin:0;font-size:0.82rem;color:var(--text-soft);">Plays synthesized school bell chimes at 10:15 AM Reading Start, 10:30 AM Writing Start, and Section A–E checkpoints.</p>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<div class="focus-clock" id="pacerClockDisplay">' + formatTimerClock(examHallPacer.remainingSec) + '</div>' +
            (examHallPacer.running
              ? '<button type="button" class="btn btn-secondary btn-sm" id="btnPacerPause">' + ICONS.pause + ' Pause</button>'
              : '<button type="button" class="btn btn-primary btn-sm" id="btnPacerStart">' + ICONS.play + ' Start Hall Mode</button>') +
            '<button type="button" class="btn btn-ghost btn-sm" id="btnPacerNext">Next Sec →</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="btnPacerReset">Reset</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="btnTestBell">' + ICONS.bell + ' Bell</button>' +
          '</div>' +
        '</div>' +
        '<div class="pacer-segments">' + pacerSegmentsHtml + '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="section-header" style="margin-bottom:12px;">' +
          '<h3 style="margin:0;font-size:1rem;">Formula, Concept &amp; Viva Flashcards (' + visibleCards.length + ')</h3>' +
          '<div class="filter-pills">' +
            subjects.map(function (s) {
              return '<button type="button" class="filter-pill ' + (ui.flashcardFilter === s ? 'active' : '') + '" data-flash-filter="' + escapeHtml(s) + '">' + (s === 'all' ? 'All Subjects' : escapeHtml(s)) + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="grid-3">' + cardsHtml + '</div>' +
      '</div>';
  }

  function renderPrintSheet() {
    var exams = E.sortExamsChronologically(state.exams);
    var milestones = state.milestones.slice().sort(function (a, b) {
      return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0);
    });

    document.getElementById('printSheet').innerHTML =
      '<h1>BoardPulse — ' + escapeHtml(state.presetLabel) + ' (2026–27)</h1>' +
      '<p>Student: ' + escapeHtml(state.studentName || 'CBSE Candidate') + ' • Target: ' + escapeHtml(state.targetPercentage || 95) + '%</p>' +
      '<h2>Board Theory Examinations</h2>' +
      '<table class="print-table">' +
        '<thead><tr><th>Subject</th><th>Code</th><th>Date</th><th>Time</th><th>Centre</th></tr></thead>' +
        '<tbody>' +
          exams.map(function (ex) {
            return '<tr><td>' + escapeHtml(ex.subject) + '</td><td>' + escapeHtml(ex.code || '-') + '</td><td>' + escapeHtml(formatDisplayDate(ex.date)) + '</td><td>' + escapeHtml(formatDisplayTime(ex.time)) + '</td><td>' + escapeHtml(ex.center || 'CBSE Exam Centre') + '</td></tr>';
          }).join('') +
        '</tbody>' +
      '</table>' +
      '<h2 style="margin-top:20px;">Important Dates &amp; Practicals</h2>' +
      '<table class="print-table">' +
        '<thead><tr><th>Milestone</th><th>Category</th><th>Date</th><th>Notes</th></tr></thead>' +
        '<tbody>' +
          milestones.map(function (ms) {
            return '<tr><td>' + escapeHtml(ms.title) + '</td><td>' + escapeHtml(ms.category) + '</td><td>' + escapeHtml(formatDisplayDate(ms.date)) + '</td><td>' + escapeHtml(ms.notes || '') + '</td></tr>';
          }).join('') +
        '</tbody>' +
      '</table>';
  }

  function switchTab(tabId) {
    ui.activeTab = tabId;
    document.querySelectorAll('.tab-btn, .mobile-nav-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
    });
    document.querySelectorAll('.view-panel').forEach(function (panel) {
      panel.classList.toggle('active', panel.id === 'view-' + tabId);
    });
  }

  function openModal(title, html) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = html;
    document.getElementById('modalBackdrop').classList.remove('hidden');
  }

  function closeModal() {
    ui.drill = null;
    document.getElementById('modalBackdrop').classList.add('hidden');
    document.getElementById('modalBody').innerHTML = '';
  }

  function openRapidFireDrill() {
    var todayStr = E.toISODate(new Date());
    var cards = (state.flashcards || []).slice().sort(function (a, b) {
      var da = a.dueDate || '0000-00-00';
      var db = b.dueDate || '0000-00-00';
      return da < db ? -1 : (da > db ? 1 : 0);
    });
    var due = cards.filter(function (c) { return !c.dueDate || c.dueDate <= todayStr; });
    var deck = due.length > 0 ? due : cards;
    if (deck.length === 0) {
      showToast('Add some flashcards first to start a drill.');
      return;
    }
    ui.drill = {
      deck: deck,
      index: 0,
      flipped: false
    };
    renderRapidFireModal();
  }

  function renderRapidFireModal() {
    if (!ui.drill) return;
    if (ui.drill.index >= ui.drill.deck.length) {
      closeModal();
      showToast('Rapid-Fire Drill complete! Leitner schedule updated.');
      renderToolkitView();
      return;
    }
    var card = ui.drill.deck[ui.drill.index];
    openModal('Rapid-Fire Viva Drill (' + (ui.drill.index + 1) + ' / ' + ui.drill.deck.length + ')',
      '<div class="rapid-fire-card" id="drillCardSurface">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<span class="pill pill-primary">' + escapeHtml(card.subject) + '</span>' +
          '<span class="pill pill-neutral">Box ' + (card.box || 1) + ' • Space to flip</span>' +
        '</div>' +
        '<div style="font-size:1.08rem;font-weight:' + (ui.drill.flipped ? '500' : '800') + ';">' +
          escapeHtml(ui.drill.flipped ? card.back : card.front) +
        '</div>' +
        '<div style="font-size:0.78rem;color:var(--text-soft);">' + (ui.drill.flipped ? 'Rate recall: [1] Again • [2] Good • [3] Mastered' : 'Click card or press Space to reveal answer') + '</div>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" class="btn btn-secondary btn-sm" id="btnDrillFlip">Flip Card (Space)</button>' +
        '<div style="display:flex;gap:6px;">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-drill-rate="1">1 • Again</button>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-drill-rate="2">2 • Good</button>' +
          '<button type="button" class="btn btn-primary btn-sm" data-drill-rate="3">3 • Mastered</button>' +
        '</div>' +
      '</div>'
    );

    document.getElementById('drillCardSurface').onclick = function () {
      ui.drill.flipped = !ui.drill.flipped;
      renderRapidFireModal();
    };
    document.getElementById('btnDrillFlip').onclick = function () {
      ui.drill.flipped = !ui.drill.flipped;
      renderRapidFireModal();
    };
    document.querySelectorAll('[data-drill-rate]').forEach(function (btn) {
      btn.onclick = function () {
        rateDrillCard(Number(btn.getAttribute('data-drill-rate')));
      };
    });
  }

  function rateDrillCard(rating) {
    if (!ui.drill || ui.drill.index >= ui.drill.deck.length) return;
    var card = ui.drill.deck[ui.drill.index];
    var now = new Date();
    var addDays = rating === 1 ? 0 : (rating === 2 ? 2 : 5);
    var nextBox = rating === 1 ? 1 : (rating === 2 ? Math.min(3, (card.box || 1) + 1) : 3);
    var dueStr = E.toISODate(new Date(now.getTime() + addDays * 86400000));

    state.flashcards = state.flashcards.map(function (c) {
      return c.id === card.id ? Object.assign({}, c, { box: nextBox, dueDate: dueStr }) : c;
    });
    recordStudyToday(0);
    saveState();

    ui.drill.index++;
    ui.drill.flipped = false;
    renderRapidFireModal();
  }

  function generateWeakFlashcards() {
    var weak = state.chapters.filter(function (c) { return c.confidence === 'weak'; });
    if (weak.length === 0) {
      showToast('No weak chapters flagged! Tag weak chapters in Syllabus or via Mock Marks-Leak.');
      return;
    }
    var examMap = {};
    state.exams.forEach(function (e) { examMap[e.id] = e.subject; });
    var added = 0;
    weak.forEach(function (ch) {
      var exists = state.flashcards.some(function (fc) { return fc.sourceChapterId === ch.id; });
      if (!exists) {
        state.flashcards.unshift({
          id: 'fc-wk-' + ch.id,
          sourceChapterId: ch.id,
          autoWeak: true,
          subject: examMap[ch.subjectId] || 'Revision',
          front: 'Key Formulas & NCERT Mistakes: ' + ch.title,
          back: 'Unit: ' + (ch.unit || 'NCERT') + (ch.weightage ? ' (' + ch.weightage + ')' : '') + '. Revise solved examples, diagrams/derivations, and PYQs for this weak chapter.',
          box: 1,
          dueDate: E.toISODate(new Date())
        });
        added++;
      }
    });
    saveState();
    renderToolkitView();
    showToast(added > 0 ? 'Generated ' + added + ' flashcard(s) for weak chapters!' : 'Cards already exist for all weak chapters.');
  }

  function downloadReadinessCardPng() {
    try {
      var canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 480;
      var ctx = canvas.getContext('2d');
      if (!ctx) {
        showToast('Canvas export not supported in this browser.');
        return;
      }

      var now = new Date();
      var stats = E.getSubjectStats(state.exams, state.chapters, now, state.mockScores);
      var overall = E.computeOverallReadiness(stats);
      var streak = E.computeStreak(state.studyDates, now);
      var pred = E.computePredictedBoardPercentage(stats, state.predictorOverrides, state.useBestOf5);
      var next = E.getNextExam(state.exams, now);
      var daysLeft = next ? E.daysBetweenDates(E.toISODate(now), next.date) : 0;

      // Background gradient
      var grad = ctx.createLinearGradient(0, 0, 900, 480);
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(0.6, '#312e81');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 900, 480);

      // Header
      ctx.fillStyle = '#c7d2fe';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('BOARDPULSE CBSE 2027 • READINESS REPORT', 48, 56);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 38px sans-serif';
      ctx.fillText((state.studentName || 'CBSE Scholar') + ' — ' + (state.presetLabel || 'Class 12'), 48, 108);

      // Metric boxes
      var cards = [
        { label: 'NEXT EXAM', val: next ? next.subject + ' (' + daysLeft + 'd)' : 'Complete' },
        { label: 'BOARD READINESS', val: overall.readiness + '%' },
        { label: 'PROJECTED %', val: pred.overallPct + '% (Goal ' + (state.targetPercentage || 95) + '%)' },
        { label: 'STUDY STREAK', val: streak.current + ' Days (' + overall.doneChapters + '/' + overall.totalChapters + ' ch)' }
      ];
      cards.forEach(function (c, i) {
        var col = i % 2;
        var row = Math.floor(i / 2);
        var x = 48 + col * 410;
        var y = 148 + row * 124;
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        ctx.fillRect(x, y, 386, 102);
        ctx.fillStyle = '#c7d2fe';
        ctx.font = 'bold 15px sans-serif';
        ctx.fillText(c.label, x + 22, y + 34);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText(c.val, x + 22, y + 74);
      });

      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px sans-serif';
      ctx.fillText('Generated ' + formatDisplayDate(E.toISODate(now)) + ' • BoardPulse CBSE 2027', 48, 438);

      var url = canvas.toDataURL('image/png');
      var a = document.createElement('a');
      a.href = url;
      a.download = 'boardpulse-readiness-card.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast('Downloaded boardpulse-readiness-card.png!');
    } catch (err) {
      showToast('Could not generate PNG card.');
    }
  }

  function openWelcomeProfileModal(isFirstVisit) {
    var tg = E.getTimeGreeting(new Date());
    openModal(isFirstVisit ? tg.greeting + '! Welcome to BoardPulse CBSE 2027' : 'Student Profile & Target Goal',
      '<p style="margin:0;font-size:0.86rem;color:var(--text-soft);">Personalize your dashboard. Your name, goal, and progress stay saved in your browser.</p>' +
      '<form id="profileForm">' +
        '<div class="form-row">' +
          '<div class="form-group">' +
            '<label class="form-label">Your Name *</label>' +
            '<input class="form-control" name="studentName" id="studentNameInput" required value="' + escapeHtml(state.studentName || '') + '" placeholder="e.g. Aarav / Diya" />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Target Board % Goal</label>' +
            '<input class="form-control" type="number" name="targetPercentage" min="40" max="100" value="' + escapeHtml(state.targetPercentage || 95) + '" />' +
          '</div>' +
        '</div>' +
        (isFirstVisit
          ? '<div class="form-group" style="margin-top:12px;">' +
              '<label class="form-label">Your CBSE Class &amp; Stream</label>' +
              '<select class="form-control" name="presetId">' +
                Object.keys(PRESETS).map(function (key) {
                  return '<option value="' + escapeHtml(key) + '"' + (state.presetId === key ? ' selected' : '') + '>' + escapeHtml(PRESETS[key].label) + '</option>';
                }).join('') +
              '</select>' +
            '</div>'
          : '') +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">' +
          '<button type="button" class="btn btn-ghost" id="skipProfileBtn">' + (isFirstVisit ? 'Skip for now' : 'Cancel') + '</button>' +
          '<button type="submit" class="btn btn-primary">Save &amp; Continue</button>' +
        '</div>' +
      '</form>'
    );

    var inp = document.getElementById('studentNameInput');
    if (inp && typeof inp.focus === 'function') inp.focus();

    document.getElementById('skipProfileBtn').onclick = function () {
      state.namePromptSkipped = true;
      saveState();
      closeModal();
    };

    document.getElementById('profileForm').onsubmit = function (ev) {
      ev.preventDefault();
      var fd = new FormData(ev.target);
      var newName = String(fd.get('studentName') || '').trim();
      var goal = Number(fd.get('targetPercentage')) || 95;
      var chosenPreset = fd.get('presetId');

      if (chosenPreset && chosenPreset !== state.presetId) {
        var keptFlashcards = mergeFlashcardsWithCustom(state.flashcards);
        var fresh = createDefaultState(String(chosenPreset));
        fresh.theme = state.theme;
        fresh.studyDates = state.studyDates;
        fresh.studyMinutes = state.studyMinutes;
        fresh.dailySlots = state.dailySlots;
        fresh.flashcards = keptFlashcards;
        state = fresh;
      }
      state.studentName = newName;
      state.targetPercentage = Math.min(100, Math.max(40, goal));
      state.namePromptSkipped = true;
      state.onboardingDismissed = true;
      saveState();
      closeModal();
      showToast(tg.greeting + (newName ? ', ' + newName : '') + '! You\'re all set.');
      renderAll();
    };
  }

  function openGapBattlePlanModal(examId) {
    var now = new Date();
    var sorted = E.sortExamsChronologically(state.exams);
    var idx = sorted.findIndex(function (e) { return e.id === examId; });
    if (idx === -1) return;
    var exam = sorted[idx];
    var prevExam = idx > 0 ? sorted[idx - 1] : null;
    var subjectChapters = state.chapters.filter(function (c) { return c.subjectId === exam.id; });
    var plan = E.buildGapBattlePlan(exam, prevExam, subjectChapters, now);

    openModal('Gap Battle Plan — ' + exam.subject,
      '<p style="margin:0;font-size:0.86rem;color:var(--text-soft);">' +
        (prevExam
          ? '<strong>' + plan.gapDays + ' day(s)</strong> between ' + escapeHtml(prevExam.subject) + ' (' + escapeHtml(formatDisplayDate(prevExam.date)) + ') and ' + escapeHtml(exam.subject) + ' (' + escapeHtml(formatDisplayDate(exam.date)) + ').'
          : 'Pre-exam final sprint before ' + escapeHtml(exam.subject) + ' on ' + escapeHtml(formatDisplayDate(exam.date)) + '.') +
      '</p>' +
      '<div style="display:flex;flex-direction:column;gap:10px;">' +
        plan.days.map(function (d) {
          return (
            '<div class="gap-day-card">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
                '<strong>' + escapeHtml(d.label) + '</strong>' +
                '<span class="pill pill-neutral">' + escapeHtml(formatDisplayDate(d.date)) + '</span>' +
              '</div>' +
              '<div style="font-size:0.84rem;color:var(--text-muted);margin-top:4px;">' + escapeHtml(d.focus) + '</div>' +
              (d.items.length > 0
                ? '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">' + d.items.map(function (t) { return '<span class="pill pill-primary">' + escapeHtml(t) + '</span>'; }).join('') + '</div>'
                : '') +
            '</div>'
          );
        }).join('') +
      '</div>'
    );
  }

  function openFlashcardModal() {
    openModal('Add Formula / Viva Flashcard',
      '<form id="flashcardForm">' +
        '<div class="form-group">' +
          '<label class="form-label">Subject *</label>' +
          '<input class="form-control" name="subject" required placeholder="e.g. Physics, Chemistry, Accountancy" />' +
        '</div>' +
        '<div class="form-group" style="margin-top:12px;">' +
          '<label class="form-label">Front (Prompt / Formula Name / Question) *</label>' +
          '<input class="form-control" name="front" required placeholder="e.g. Wheatstone Bridge Balanced Condition" />' +
        '</div>' +
        '<div class="form-group" style="margin-top:12px;">' +
          '<label class="form-label">Back (Answer / Key Formula / Mistake Note) *</label>' +
          '<textarea class="form-control" name="back" rows="3" required placeholder="e.g. R₁ / R₂ = R₃ / R₄ when galvanometer current Ig = 0."></textarea>' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">' +
          '<button type="button" class="btn btn-ghost" id="cancelModalBtn">Cancel</button>' +
          '<button type="submit" class="btn btn-primary">Save Flashcard</button>' +
        '</div>' +
      '</form>'
    );

    document.getElementById('cancelModalBtn').onclick = closeModal;
    document.getElementById('flashcardForm').onsubmit = function (ev) {
      ev.preventDefault();
      var fd = new FormData(ev.target);
      state.flashcards = state.flashcards || [];
      state.flashcards.unshift({
        id: 'fc-' + Date.now(),
        custom: true,
        box: 1,
        dueDate: E.toISODate(new Date()),
        subject: String(fd.get('subject')).trim(),
        front: String(fd.get('front')).trim(),
        back: String(fd.get('back')).trim()
      });
      saveState();
      closeModal();
      showToast('Flashcard saved!');
      renderToolkitView();
    };
  }

  function openExamModal(existing) {
    var isEdit = Boolean(existing);
    var ex = existing || {
      subject: '',
      code: '',
      date: '2027-02-16',
      time: '10:30',
      maxMarks: 80,
      durationMinutes: 180,
      center: 'CBSE Exam Centre',
      color: COLORS[state.exams.length % COLORS.length]
    };

    var isClass10 = state.presetId === 'cbse-10';
    var catList = isClass10 ? CATALOG['10'] : CATALOG['12'];
    var catalogChipsHtml = !isEdit
      ? '<div>' +
          '<div class="form-label" style="margin-bottom:6px;">Quick-Fill Official CBSE 2027 ' + (isClass10 ? 'Class 10' : 'Class 12') + ' Subject:</div>' +
          '<div class="catalog-chip-grid">' +
            catList.map(function (c) {
              return '<button type="button" class="catalog-chip" data-pick-catalog="' + escapeHtml(c.id) + '">' + escapeHtml(c.subject + ' (' + c.code + ')') + '</button>';
            }).join('') +
          '</div>' +
        '</div>'
      : '';

    openModal(isEdit ? 'Edit Board Exam' : 'Add Board Exam (CBSE 2027)',
      catalogChipsHtml +
      '<form id="examForm">' +
        '<input type="hidden" name="catalogId" id="examCatalogId" value="" />' +
        '<div class="form-row">' +
          '<div class="form-group">' +
            '<label class="form-label">Subject Name *</label>' +
            '<input class="form-control" name="subject" id="examSubjectInput" required value="' + escapeHtml(ex.subject) + '" placeholder="e.g. Physics" />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Subject Code</label>' +
            '<input class="form-control" name="code" id="examCodeInput" value="' + escapeHtml(ex.code || '') + '" placeholder="e.g. 042" />' +
          '</div>' +
        '</div>' +
        '<div class="form-row" style="margin-top:12px;">' +
          '<div class="form-group">' +
            '<label class="form-label" for="examMaxMarksInput">Theory Max Marks</label>' +
            '<input class="form-control" type="number" name="maxMarks" id="examMaxMarksInput" min="1" max="100" step="1" required value="' + escapeHtml(ex.maxMarks || 80) + '" />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label" for="examDurationInput">Duration (minutes)</label>' +
            '<input class="form-control" type="number" name="durationMinutes" id="examDurationInput" min="1" max="600" step="1" required value="' + escapeHtml(ex.durationMinutes || 180) + '" />' +
          '</div>' +
        '</div>' +
        '<div class="form-row" style="margin-top:12px;">' +
          '<div class="form-group">' +
            '<label class="form-label">Exam Date *</label>' +
            '<input class="form-control" type="date" name="date" id="examDateInput" required value="' + escapeHtml(ex.date) + '" />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Start Time *</label>' +
            '<input class="form-control" type="time" name="time" id="examTimeInput" required value="' + escapeHtml(ex.time || '10:30') + '" />' +
          '</div>' +
        '</div>' +
        '<div class="form-row" style="margin-top:12px;">' +
          '<div class="form-group">' +
            '<label class="form-label">Exam Centre</label>' +
            '<input class="form-control" name="center" value="' + escapeHtml(ex.center || 'CBSE Exam Centre') + '" />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Accent Color</label>' +
            '<input class="form-control" type="color" name="color" id="examColorInput" value="' + escapeHtml(ex.color || '#4f46e5') + '" style="height:40px;padding:4px;" />' +
          '</div>' +
        '</div>' +
        (!isEdit
          ? '<label style="display:flex;align-items:center;gap:8px;font-size:0.84rem;margin-top:12px;"><input type="checkbox" name="importChapters" checked /> Auto-import official NCERT chapters if available</label>'
          : '') +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">' +
          '<button type="button" class="btn btn-ghost" id="cancelModalBtn">Cancel</button>' +
          '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Save Changes' : 'Add Exam') + '</button>' +
        '</div>' +
      '</form>'
    );

    document.querySelectorAll('[data-pick-catalog]').forEach(function (chip) {
      chip.onclick = function () {
        var cid = chip.getAttribute('data-pick-catalog');
        var found = catList.find(function (x) { return x.id === cid; });
        if (!found) return;
        document.getElementById('examCatalogId').value = found.id;
        document.getElementById('examSubjectInput').value = found.subject;
        document.getElementById('examCodeInput').value = found.code;
        document.getElementById('examDateInput').value = found.date;
        document.getElementById('examTimeInput').value = found.time;
        document.getElementById('examColorInput').value = found.color;
        document.getElementById('examMaxMarksInput').value = found.maxMarks || 80;
        document.getElementById('examDurationInput').value = found.durationMinutes || 180;
      };
    });

    document.getElementById('cancelModalBtn').onclick = closeModal;
    document.getElementById('examForm').onsubmit = function (ev) {
      ev.preventDefault();
      var fd = new FormData(ev.target);
      var catalogId = String(fd.get('catalogId') || '');
      var newId = isEdit ? ex.id : (catalogId || ('ex-' + Date.now()));
      if (!isEdit && state.exams.some(function (e) { return e.id === newId; })) {
        newId = newId + '-' + Date.now();
      }
      var payload = {
        id: newId,
        subject: String(fd.get('subject')).trim(),
        code: String(fd.get('code') || '').trim(),
        date: String(fd.get('date')),
        time: String(fd.get('time') || '10:30'),
        durationMinutes: Number(fd.get('durationMinutes')) || 180,
        maxMarks: Number(fd.get('maxMarks')) || 80,
        center: String(fd.get('center') || 'CBSE Exam Centre').trim(),
        color: String(fd.get('color') || '#4f46e5')
      };
      if (isEdit) {
        state.exams = state.exams.map(function (item) { return item.id === ex.id ? payload : item; });
        showToast('Updated ' + payload.subject);
      } else {
        state.exams.push(payload);
        // Bug fix: call GET_CHAPTERS(catalogId, newId) once instead of concatenating overlapping PRESETS
        if (fd.get('importChapters') && catalogId) {
          var imported = GET_CHAPTERS(catalogId, newId);
          if (imported.length > 0) {
            state.chapters = state.chapters.concat(imported);
          }
        }
        showToast('Added ' + payload.subject + ' (' + formatDisplayDate(payload.date) + ')');
      }
      saveState();
      closeModal();
      renderAll();
    };
  }

  function openMilestoneModal(existing) {
    var isEdit = Boolean(existing);
    var ms = existing || {
      title: '',
      category: 'practical',
      date: '2027-01-20',
      time: '09:00',
      notes: ''
    };

    openModal(isEdit ? 'Edit Important Date' : 'Add Important Date',
      '<form id="milestoneForm">' +
        '<div class="form-group">' +
          '<label class="form-label">Event / Milestone Title *</label>' +
          '<input class="form-control" name="title" required value="' + escapeHtml(ms.title) + '" placeholder="e.g. Physics External Practical" />' +
        '</div>' +
        '<div class="form-row" style="margin-top:12px;">' +
          '<div class="form-group">' +
            '<label class="form-label">Category *</label>' +
            '<select class="form-control" name="category">' +
              '<option value="practical"' + (ms.category === 'practical' ? ' selected' : '') + '>Practical</option>' +
              '<option value="pre-board"' + (ms.category === 'pre-board' ? ' selected' : '') + '>Pre-Board</option>' +
              '<option value="admit-card"' + (ms.category === 'admit-card' ? ' selected' : '') + '>Admit Card</option>' +
              '<option value="result"' + (ms.category === 'result' ? ' selected' : '') + '>Result Day</option>' +
            '</select>' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Date *</label>' +
            '<input class="form-control" type="date" name="date" required value="' + escapeHtml(ms.date) + '" />' +
          '</div>' +
        '</div>' +
        '<div class="form-group" style="margin-top:12px;">' +
          '<label class="form-label">Time</label>' +
          '<input class="form-control" type="time" name="time" value="' + escapeHtml(ms.time || '09:00') + '" />' +
        '</div>' +
        '<div class="form-group" style="margin-top:12px;">' +
          '<label class="form-label">Checklist / Notes</label>' +
          '<textarea class="form-control" name="notes" rows="2" placeholder="What to bring or prepare...">' + escapeHtml(ms.notes || '') + '</textarea>' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">' +
          '<button type="button" class="btn btn-ghost" id="cancelModalBtn">Cancel</button>' +
          '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Save Changes' : 'Add Date') + '</button>' +
        '</div>' +
      '</form>'
    );

    document.getElementById('cancelModalBtn').onclick = closeModal;
    document.getElementById('milestoneForm').onsubmit = function (ev) {
      ev.preventDefault();
      var fd = new FormData(ev.target);
      var payload = {
        id: isEdit ? ms.id : 'ms-' + Date.now(),
        title: String(fd.get('title')).trim(),
        category: String(fd.get('category')),
        date: String(fd.get('date')),
        time: String(fd.get('time') || '09:00'),
        notes: String(fd.get('notes') || '').trim(),
        done: isEdit ? Boolean(ms.done) : false
      };
      if (isEdit) {
        state.milestones = state.milestones.map(function (item) { return item.id === ms.id ? payload : item; });
        showToast('Updated ' + payload.title);
      } else {
        state.milestones.push(payload);
        showToast('Added ' + payload.title);
      }
      saveState();
      closeModal();
      renderAll();
    };
  }

  function openChapterModal(subjectId) {
    var exam = state.exams.find(function (e) { return e.id === subjectId; });
    var defaultTarget = E.toISODate(new Date(Date.now() + 5 * 86400000));

    openModal('Add Chapter — ' + (exam ? exam.subject : ''),
      '<form id="chapterForm">' +
        '<div class="form-group">' +
          '<label class="form-label">Chapter / Topic Name *</label>' +
          '<input class="form-control" name="title" required placeholder="e.g. Semiconductor Electronics" />' +
        '</div>' +
        '<div class="form-row" style="margin-top:12px;">' +
          '<div class="form-group">' +
            '<label class="form-label">Unit / Weightage</label>' +
            '<input class="form-control" name="unit" placeholder="e.g. Unit IX (7M)" />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Est. Study Hours</label>' +
            '<input class="form-control" type="number" step="0.5" min="0.5" max="20" name="hours" value="2.5" />' +
          '</div>' +
        '</div>' +
        '<div class="form-row" style="margin-top:12px;">' +
          '<div class="form-group">' +
            '<label class="form-label">Target Completion Date *</label>' +
            '<input class="form-control" type="date" name="targetDate" required value="' + escapeHtml(defaultTarget) + '" />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Confidence</label>' +
            '<select class="form-control" name="confidence">' +
              '<option value="weak">Weak (Prioritize)</option>' +
              '<option value="medium" selected>Medium</option>' +
              '<option value="strong">Strong</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">' +
          '<button type="button" class="btn btn-ghost" id="cancelModalBtn">Cancel</button>' +
          '<button type="submit" class="btn btn-primary">Add Chapter</button>' +
        '</div>' +
      '</form>'
    );

    document.getElementById('cancelModalBtn').onclick = closeModal;
    document.getElementById('chapterForm').onsubmit = function (ev) {
      ev.preventDefault();
      var fd = new FormData(ev.target);
      state.chapters.push({
        id: 'ch-' + Date.now(),
        subjectId: subjectId,
        title: String(fd.get('title')).trim(),
        unit: String(fd.get('unit') || 'NCERT').trim(),
        targetDate: String(fd.get('targetDate')),
        done: false,
        completedAt: null,
        estimatedHours: Number(fd.get('hours')) || 2.5,
        confidence: String(fd.get('confidence') || 'medium')
      });
      saveState();
      closeModal();
      showToast('Chapter added to ' + (exam ? exam.subject : 'syllabus'));
      renderAll();
    };
  }

  function openMockScoreModal() {
    if (state.exams.length === 0) {
      showToast('Add an exam first before logging mock scores.');
      return;
    }
    var selectedLeakIds = {};

    function renderLeakChips(subjectId) {
      var list = state.chapters.filter(function (c) { return c.subjectId === subjectId; });
      var wrap = document.getElementById('mockLeakChips');
      if (!wrap) return;
      if (list.length === 0) {
        wrap.innerHTML = '<span style="font-size:0.8rem;color:var(--text-soft);">No chapters in this subject yet.</span>';
        return;
      }
      wrap.innerHTML = list.map(function (c) {
        var sel = Boolean(selectedLeakIds[c.id]);
        return '<button type="button" class="leak-chip ' + (sel ? 'selected' : '') + '" data-toggle-leak="' + escapeHtml(c.id) + '">' + escapeHtml(c.title) + '</button>';
      }).join('');

      wrap.querySelectorAll('[data-toggle-leak]').forEach(function (btn) {
        btn.onclick = function () {
          var cid = btn.getAttribute('data-toggle-leak');
          selectedLeakIds[cid] = !selectedLeakIds[cid];
          btn.classList.toggle('selected', Boolean(selectedLeakIds[cid]));
        };
      });
    }

    var firstExam = state.exams[0];
    openModal('Log CBSE Sample Paper & Marks-Leak',
      '<form id="mockForm">' +
        '<div class="form-group">' +
          '<label class="form-label">Subject *</label>' +
          '<select class="form-control" name="subjectId" id="mockSubjectSelect">' +
            state.exams.map(function (ex) {
              return '<option value="' + escapeHtml(ex.id) + '">' + escapeHtml(ex.subject) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        '<div class="form-group" style="margin-top:12px;">' +
          '<label class="form-label">Paper / Test Name *</label>' +
          '<input class="form-control" name="title" required placeholder="e.g. CBSE Official SQP 2027 / Pre-Board I" />' +
        '</div>' +
        '<div class="form-row" style="margin-top:12px;">' +
          '<div class="form-group">' +
            '<label class="form-label">Marks Scored *</label>' +
            '<input class="form-control" type="number" name="scored" min="0" max="100" required value="58" />' +
          '</div>' +
          '<div class="form-group">' +
            '<label class="form-label">Max Marks *</label>' +
            '<input class="form-control" type="number" name="maxMarks" id="mockMaxMarksInput" min="10" max="100" required value="' + escapeHtml(firstExam.maxMarks || 80) + '" />' +
          '</div>' +
        '</div>' +
        '<div class="form-group" style="margin-top:12px;">' +
          '<label class="form-label">Chapters Where Marks Were Lost (auto-tagged Weak for Today\'s Plan)</label>' +
          '<div class="catalog-chip-grid" id="mockLeakChips"></div>' +
        '</div>' +
        '<div class="form-group" style="margin-top:12px;">' +
          '<label class="form-label">Date Attempted</label>' +
          '<input class="form-control" type="date" name="date" value="' + escapeHtml(E.toISODate(new Date())) + '" />' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px;">' +
          '<button type="button" class="btn btn-ghost" id="cancelModalBtn">Cancel</button>' +
          '<button type="submit" class="btn btn-primary">Save Score &amp; Update Plan</button>' +
        '</div>' +
      '</form>'
    );

    renderLeakChips(firstExam.id);
    document.getElementById('mockSubjectSelect').onchange = function (ev) {
      var sid = ev.target.value;
      selectedLeakIds = {};
      var ex = state.exams.find(function (e) { return e.id === sid; });
      if (ex) document.getElementById('mockMaxMarksInput').value = ex.maxMarks || 80;
      renderLeakChips(sid);
    };

    document.getElementById('cancelModalBtn').onclick = closeModal;
    document.getElementById('mockForm').onsubmit = function (ev) {
      ev.preventDefault();
      var fd = new FormData(ev.target);
      var scored = Number(fd.get('scored')) || 0;
      var maxMarks = Number(fd.get('maxMarks')) || 80;
      var leakedIds = Object.keys(selectedLeakIds).filter(function (k) { return selectedLeakIds[k]; });
      var lostTotal = Math.max(leakedIds.length * 2, maxMarks - scored);
      var perChapterLost = leakedIds.length > 0 ? Math.max(1, Math.round(lostTotal / leakedIds.length)) : 0;

      var leakedChapters = leakedIds.map(function (cid) {
        return { chapterId: cid, lostMarks: perChapterLost };
      });

      // Closed-loop intelligence: automatically downgrade leaked chapters to weak
      if (leakedIds.length > 0) {
        state.chapters = state.chapters.map(function (ch) {
          if (selectedLeakIds[ch.id]) {
            return Object.assign({}, ch, { confidence: 'weak' });
          }
          return ch;
        });
      }

      state.mockScores = state.mockScores || [];
      state.mockScores.push({
        id: 'mk-' + Date.now(),
        subjectId: String(fd.get('subjectId')),
        title: String(fd.get('title')).trim(),
        scored: scored,
        maxMarks: maxMarks,
        leakedChapters: leakedChapters,
        date: String(fd.get('date') || E.toISODate(new Date()))
      });
      recordStudyToday(0);
      saveState();
      closeModal();
      showToast(leakedIds.length > 0
        ? 'Score saved & ' + leakedIds.length + ' weak chapter(s) boosted in Today\'s Plan!'
        : 'Mock score logged & Readiness updated!');
      renderAll();
    };
  }

  function applyPreset(pid) {
    showTransientLoader('Loading ' + (PRESETS[pid] ? PRESETS[pid].label : 'CBSE Preset') + '...', function () {
      var keptFlashcards = mergeFlashcardsWithCustom(state.flashcards);
      var fresh = createDefaultState(pid);
      fresh.theme = state.theme;
      fresh.studentName = state.studentName;
      fresh.targetPercentage = state.targetPercentage;
      fresh.namePromptSkipped = state.namePromptSkipped;
      fresh.studyDates = state.studyDates;
      fresh.studyMinutes = state.studyMinutes;
      fresh.dailySlots = state.dailySlots;
      fresh.flashcards = keptFlashcards;
      fresh.onboardingDismissed = true;
      state = fresh;
      saveState();
      showToast('Loaded ' + state.presetLabel);
      renderAll();
    });
  }

  function openPresetModal() {
    var optionsHtml = Object.keys(PRESETS).map(function (key) {
      var p = PRESETS[key];
      var isActive = state.presetId === p.id;
      return (
        '<button type="button" class="preset-option ' + (isActive ? 'active' : '') + '" data-select-preset="' + escapeHtml(p.id) + '">' +
          '<div>' +
            '<div style="font-weight:700;">' + escapeHtml(p.label) + '</div>' +
            '<div style="font-size:0.8rem;color:var(--text-soft);">' + p.exams.length + ' Official 2027 Exams • ' + p.chapters.length + ' NCERT Chapters • ' + p.milestones.length + ' Key Dates</div>' +
          '</div>' +
          '<span class="pill ' + (isActive ? 'pill-primary' : 'pill-neutral') + '">' + (isActive ? 'Active' : 'Load') + '</span>' +
        '</button>'
      );
    }).join('');

    openModal('Choose CBSE 2027 Class & Stream Preset',
      '<p style="margin:0;font-size:0.86rem;color:var(--text-soft);">All presets use official CBSE 2027 board examination dates. Your custom flashcards &amp; profile are preserved.</p>' +
      '<div style="display:flex;flex-direction:column;gap:8px;">' + optionsHtml + '</div>'
    );

    document.querySelectorAll('[data-select-preset]').forEach(function (btn) {
      btn.onclick = function () {
        applyPreset(btn.getAttribute('data-select-preset'));
        closeModal();
      };
    });
  }

  function openNotificationsModal() {
    var now = new Date();
    var todayStr = E.toISODate(now);
    var lead = Number(state.reminderLeadDays) || 3;
    var upcoming = [];

    state.exams.forEach(function (ex) {
      var diff = E.daysBetweenDates(todayStr, ex.date);
      if (diff >= 0 && diff <= lead) {
        upcoming.push(ex.subject + ' exam in ' + diff + ' day(s)');
      }
    });
    state.milestones.forEach(function (ms) {
      if (ms.done) return;
      var diff = E.daysBetweenDates(todayStr, ms.date);
      if (diff >= 0 && diff <= lead) {
        upcoming.push(ms.title + ' in ' + diff + ' day(s)');
      }
    });

    var permStatus = ('Notification' in window) ? Notification.permission : 'unsupported';

    openModal('Reminders & Notifications',
      '<div style="font-size:0.88rem;color:var(--text-muted);">Browser Notification Status: <strong>' + escapeHtml(permStatus) + '</strong></div>' +
      '<div class="form-group">' +
        '<label class="form-label">Alert Lead Window</label>' +
        '<select id="leadDaysSelect" class="form-control">' +
          [1, 3, 7, 14].map(function (d) {
            return '<option value="' + d + '"' + (lead === d ? ' selected' : '') + '>' + d + ' day' + (d === 1 ? '' : 's') + ' before exam / milestone</option>';
          }).join('') +
        '</select>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
        '<button type="button" class="btn btn-primary btn-sm" id="btnEnableBrowserNotif">Enable Browser Alerts</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="btnTestNotif">Send Test Reminder</button>' +
      '</div>' +
      '<div style="border-top:1px solid var(--border);padding-top:12px;">' +
        '<div style="font-weight:700;font-size:0.88rem;margin-bottom:6px;">Upcoming within ' + lead + ' days:</div>' +
        (upcoming.length === 0
          ? '<div style="font-size:0.84rem;color:var(--text-soft);">No exams or milestones in the next ' + lead + ' days.</div>'
          : '<ul style="margin:0;padding-left:18px;font-size:0.85rem;">' + upcoming.map(function (u) { return '<li>' + escapeHtml(u) + '</li>'; }).join('') + '</ul>') +
      '</div>'
    );

    document.getElementById('leadDaysSelect').onchange = function (ev) {
      state.reminderLeadDays = Number(ev.target.value);
      saveState();
      openNotificationsModal();
    };

    document.getElementById('btnEnableBrowserNotif').onclick = function () {
      if (!('Notification' in window)) {
        showToast('Browser notifications not supported here.');
        return;
      }
      Notification.requestPermission().then(function (perm) {
        state.notificationsEnabled = perm === 'granted';
        saveState();
        showToast(perm === 'granted' ? 'Notifications enabled!' : 'Permission: ' + perm);
        openNotificationsModal();
      });
    };

    document.getElementById('btnTestNotif').onclick = function () {
      var next = E.getNextExam(state.exams, new Date());
      var msg = next
        ? 'Next CBSE Exam: ' + next.subject + ' on ' + formatDisplayDate(next.date)
        : 'BoardPulse study reminder active!';
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('BoardPulse CBSE Reminder', { body: msg });
      }
      showToast(msg);
    };
  }

  function openDataModal() {
    openModal('Backup, Restore & Settings',
      '<p style="margin:0;font-size:0.86rem;color:var(--text-soft);">Your profile, chapters, flashcards, and mock scores are automatically saved in this browser.</p>' +
      '<div style="display:flex;flex-direction:column;gap:8px;">' +
        '<button type="button" class="btn btn-secondary" id="btnBackupJson">Download JSON Backup</button>' +
        '<label class="btn btn-secondary" style="cursor:pointer;">Restore JSON Backup <input type="file" id="inputRestoreJson" accept=".json,application/json" style="display:none;" /></label>' +
        '<button type="button" class="btn btn-secondary" id="btnRestoreWarnings">Restore Dismissed Warnings</button>' +
        '<button type="button" class="btn btn-danger-ghost" id="btnResetPreset">Reset Current Preset to Defaults</button>' +
      '</div>'
    );

    document.getElementById('btnBackupJson').onclick = function () {
      downloadFile('boardpulse-cbse-2027-backup.json', JSON.stringify(state, null, 2), 'application/json');
      showToast('Backup downloaded');
    };

    document.getElementById('inputRestoreJson').onchange = function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(reader.result);
          if (!parsed || !Array.isArray(parsed.exams)) throw new Error('Invalid format');
          state = Object.assign(createDefaultState('cbse-12-pcm'), parsed);
          saveState();
          closeModal();
          showToast('Backup restored!');
          renderAll();
        } catch (err) {
          showToast('Invalid backup file.');
        }
      };
      reader.readAsText(file);
    };

    document.getElementById('btnRestoreWarnings').onclick = function () {
      state.dismissedWarnings = [];
      saveState();
      closeModal();
      renderAll();
      showToast('Smart warnings restored');
    };

    document.getElementById('btnResetPreset').onclick = function () {
      var theme = state.theme;
      var sName = state.studentName;
      var tGoal = state.targetPercentage;
      state = createDefaultState(state.presetId);
      state.theme = theme;
      state.studentName = sName;
      state.targetPercentage = tGoal;
      state.namePromptSkipped = true;
      saveState();
      closeModal();
      renderAll();
      showToast('Reset to ' + state.presetLabel);
    };
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function updatePredictorReadoutsInPlace(examId) {
    var now = new Date();
    var stats = E.getSubjectStats(state.exams, state.chapters, now, state.mockScores);
    var pred = E.computePredictedBoardPercentage(stats, state.predictorOverrides, state.useBestOf5);
    var item = pred.subjects.find(function (s) { return s.exam.id === examId; });
    var goal = Number(state.targetPercentage) || 95;

    if (item) {
      var thEl = document.getElementById('pred-theory-val-' + examId);
      var prEl = document.getElementById('pred-prac-val-' + examId);
      var totEl = document.getElementById('pred-total-' + examId);
      if (thEl) thEl.textContent = item.theoryScore + '/' + item.theoryMax;
      if (prEl) prEl.textContent = item.practicalScore + '/' + item.practicalMax;
      if (totEl) {
        totEl.textContent = item.totalScore + '/100';
        totEl.className = 'pill ' + (item.totalScore >= 90 ? 'pill-success' : (item.totalScore >= 75 ? 'pill-primary' : 'pill-warning'));
      }
    }

    var badge = document.getElementById('predProjectedBadge');
    if (badge) {
      badge.textContent = 'Projected: ' + pred.overallPct + '%';
      badge.className = 'pill ' + (pred.overallPct >= goal ? 'pill-success' : 'pill-warning');
    }
    var gBadge = document.getElementById('greeterProjectedBadge');
    if (gBadge) {
      gBadge.textContent = 'Projected: ' + pred.overallPct + '%';
      gBadge.className = 'pill ' + (pred.overallPct >= goal ? 'pill-success' : 'pill-neutral');
    }
  }

  function renderAll() {
    applyTheme();
    document.getElementById('activePresetLabel').textContent = state.presetLabel || 'CBSE Class 12';
    renderGreeter();
    renderOnboarding();
    renderHero();
    renderWarnings();
    renderTodayView();
    renderTimelineView();
    renderExamsView();
    renderDatesView();
    renderPrepView();
    renderAnalyticsView();
    renderToolkitView();
    renderPrintSheet();
  }

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') {
      var backdrop = document.getElementById('modalBackdrop');
      if (backdrop && !backdrop.classList.contains('hidden')) {
        closeModal();
      }
      return;
    }

    if (ui.drill) {
      if (ev.key === ' ' || ev.code === 'Space') {
        ev.preventDefault();
        ui.drill.flipped = !ui.drill.flipped;
        renderRapidFireModal();
      } else if (ev.key === '1' || ev.key === '2' || ev.key === '3') {
        rateDrillCard(Number(ev.key));
      }
      return;
    }

    if ((ev.key === 'Enter' || ev.key === ' ') && document.activeElement && document.activeElement.hasAttribute('data-flip-card')) {
      ev.preventDefault();
      var fid = document.activeElement.getAttribute('data-flip-card');
      ui.flippedCards[fid] = !ui.flippedCards[fid];
      renderToolkitView();
    }
  });

  document.addEventListener('click', function (ev) {
    var delFlashBtn = ev.target.closest('[data-delete-flashcard]');
    if (delFlashBtn) {
      ev.stopPropagation();
      var fidDel = delFlashBtn.getAttribute('data-delete-flashcard');
      state.flashcards = (state.flashcards || []).filter(function (c) { return c.id !== fidDel; });
      saveState();
      renderToolkitView();
      showToast('Flashcard removed');
      return;
    }

    var flipEl = ev.target.closest('[data-flip-card]');
    if (flipEl) {
      var fid = flipEl.getAttribute('data-flip-card');
      ui.flippedCards[fid] = !ui.flippedCards[fid];
      renderToolkitView();
      return;
    }

    var target = ev.target.closest('button, [data-tab]');
    if (!target) return;

    if (target.hasAttribute('data-tab')) {
      switchTab(target.getAttribute('data-tab'));
      return;
    }

    if (target.id === 'btnEditProfile') {
      openWelcomeProfileModal(false);
      return;
    }

    if (target.hasAttribute('data-quick-preset')) {
      applyPreset(target.getAttribute('data-quick-preset'));
      return;
    }

    if (target.id === 'btnDismissOnboarding') {
      state.onboardingDismissed = true;
      saveState();
      renderOnboarding();
      return;
    }

    if (target.id === 'btnCheckInToday') {
      recordStudyToday(0);
      saveState();
      showToast('Daily study check-in recorded!');
      renderAll();
      return;
    }

    if (target.hasAttribute('data-timer-mode')) {
      resetFocusTimer(Number(target.getAttribute('data-timer-mode')));
      return;
    }
    if (target.id === 'btnFocusStart') {
      startFocusTimer();
      return;
    }
    if (target.id === 'btnFocusPause') {
      pauseFocusTimer();
      renderTodayView();
      return;
    }
    if (target.id === 'btnFocusReset') {
      resetFocusTimer();
      return;
    }
    if (target.id === 'btnFocusComplete') {
      completeFocusSession();
      return;
    }
    if (target.hasAttribute('data-focus-chapter')) {
      pauseFocusTimer();
      focusTimer.remainingSec = focusTimer.modeMinutes * 60;
      startFocusTimer(target.getAttribute('data-focus-chapter'), target.getAttribute('data-focus-label'));
      return;
    }

    if (target.id === 'btnPacerStart') {
      startPacerTimer();
      return;
    }
    if (target.id === 'btnPacerPause') {
      pausePacerTimer();
      renderToolkitView();
      return;
    }
    if (target.id === 'btnPacerNext') {
      nextPacerPhase();
      return;
    }
    if (target.id === 'btnPacerReset') {
      resetPacerTimer();
      return;
    }
    if (target.id === 'btnTestBell') {
      playSchoolBell();
      showToast('Exam Hall Bell chimed!');
      return;
    }

    if (target.id === 'btnStartDrill') {
      openRapidFireDrill();
      return;
    }
    if (target.id === 'btnGenWeakCards') {
      generateWeakFlashcards();
      return;
    }
    if (target.id === 'btnDownloadCardPng') {
      downloadReadinessCardPng();
      return;
    }

    if (target.id === 'btnAddFlashcard') {
      openFlashcardModal();
      return;
    }
    if (target.hasAttribute('data-flash-filter')) {
      ui.flashcardFilter = target.getAttribute('data-flash-filter');
      renderToolkitView();
      return;
    }

    if (target.id === 'btnResetPredictor') {
      state.predictorOverrides = {};
      saveState();
      renderAnalyticsView();
      renderGreeter();
      return;
    }

    if (target.hasAttribute('data-gap-plan')) {
      openGapBattlePlanModal(target.getAttribute('data-gap-plan'));
      return;
    }

    if (target.id === 'heroAddExamBtn' || target.id === 'btnAddExam') {
      openExamModal(null);
      return;
    }

    if (target.id === 'btnAddMilestone') {
      openMilestoneModal(null);
      return;
    }

    if (target.id === 'btnAddMock') {
      openMockScoreModal();
      return;
    }

    if (target.id === 'btnPrintTimeline') {
      if (typeof window.print === 'function') window.print();
      return;
    }

    if (target.id === 'btnRebalanceAll') {
      var now = new Date();
      state.exams.forEach(function (ex) {
        state.chapters = E.rebalanceTargetDates(ex, state.chapters, now);
      });
      saveState();
      showToast('Target dates rebalanced across all subjects!');
      renderAll();
      return;
    }

    if (target.hasAttribute('data-rebalance-subject')) {
      var sid = target.getAttribute('data-rebalance-subject');
      var ex = state.exams.find(function (e) { return e.id === sid; });
      if (ex) {
        state.chapters = E.rebalanceTargetDates(ex, state.chapters, new Date());
        saveState();
        showToast('Rebalanced target dates for ' + ex.subject);
        renderAll();
      }
      return;
    }

    if (target.hasAttribute('data-dismiss-warning')) {
      var wid = target.getAttribute('data-dismiss-warning');
      if (state.dismissedWarnings.indexOf(wid) === -1) {
        state.dismissedWarnings.push(wid);
        saveState();
        renderWarnings();
      }
      return;
    }

    if (target.hasAttribute('data-toggle-chapter')) {
      toggleChapterDone(target.getAttribute('data-toggle-chapter'));
      return;
    }

    if (target.hasAttribute('data-toggle-check')) {
      var chkid = target.getAttribute('data-toggle-check');
      state.checklist = (state.checklist || []).map(function (c) {
        return c.id === chkid ? Object.assign({}, c, { done: !c.done }) : c;
      });
      saveState();
      renderAnalyticsView();
      return;
    }

    if (target.hasAttribute('data-delete-chapter')) {
      var cid = target.getAttribute('data-delete-chapter');
      var snapshot = clone(state.chapters);
      state.chapters = state.chapters.filter(function (c) { return c.id !== cid; });
      saveState();
      renderAll();
      showToast('Chapter deleted', 'Undo', function () {
        state.chapters = snapshot;
        saveState();
        renderAll();
      });
      return;
    }

    if (target.hasAttribute('data-delete-mock')) {
      var mkid = target.getAttribute('data-delete-mock');
      state.mockScores = (state.mockScores || []).filter(function (m) { return m.id !== mkid; });
      saveState();
      renderAll();
      showToast('Mock score removed');
      return;
    }

    if (target.hasAttribute('data-add-chapter')) {
      openChapterModal(target.getAttribute('data-add-chapter'));
      return;
    }

    if (target.hasAttribute('data-jump-subject')) {
      ui.prepSubjectFilter = target.getAttribute('data-jump-subject');
      switchTab('prep');
      renderPrepView();
      return;
    }

    if (target.hasAttribute('data-edit-exam')) {
      var exId = target.getAttribute('data-edit-exam');
      var foundEx = state.exams.find(function (e) { return e.id === exId; });
      if (foundEx) openExamModal(foundEx);
      return;
    }

    if (target.hasAttribute('data-delete-exam')) {
      var delId = target.getAttribute('data-delete-exam');
      var prevExams = clone(state.exams);
      var prevChapters = clone(state.chapters);
      state.exams = state.exams.filter(function (e) { return e.id !== delId; });
      state.chapters = state.chapters.filter(function (c) { return c.subjectId !== delId; });
      saveState();
      renderAll();
      showToast('Exam deleted', 'Undo', function () {
        state.exams = prevExams;
        state.chapters = prevChapters;
        saveState();
        renderAll();
      });
      return;
    }

    if (target.hasAttribute('data-date-filter')) {
      ui.dateFilter = target.getAttribute('data-date-filter');
      renderDatesView();
      return;
    }

    if (target.hasAttribute('data-timeline-filter')) {
      ui.timelineFilter = target.getAttribute('data-timeline-filter');
      renderTimelineView();
      return;
    }

    if (target.hasAttribute('data-toggle-milestone')) {
      toggleMilestoneDone(target.getAttribute('data-toggle-milestone'));
      return;
    }

    if (target.hasAttribute('data-edit-milestone')) {
      var mid = target.getAttribute('data-edit-milestone');
      var foundMs = state.milestones.find(function (m) { return m.id === mid; });
      if (foundMs) openMilestoneModal(foundMs);
      return;
    }

    if (target.hasAttribute('data-delete-milestone')) {
      var delMid = target.getAttribute('data-delete-milestone');
      var prevMs = clone(state.milestones);
      state.milestones = state.milestones.filter(function (m) { return m.id !== delMid; });
      saveState();
      renderAll();
      showToast('Important date deleted', 'Undo', function () {
        state.milestones = prevMs;
        saveState();
        renderAll();
      });
    }
  });

  // In-place slider updates during drag (prevents destroying active range DOM node)
  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t) return;
    if (t.id === 'prepSearchInput') {
      ui.prepSearch = t.value;
      var caret = t.selectionStart;
      renderPrepView();
      var freshInput = document.getElementById('prepSearchInput');
      if (freshInput) {
        freshInput.focus();
        freshInput.setSelectionRange(caret, caret);
      }
    } else if (t.hasAttribute('data-pred-theory')) {
      var exId = t.getAttribute('data-pred-theory');
      state.predictorOverrides = state.predictorOverrides || {};
      state.predictorOverrides[exId] = Object.assign({}, state.predictorOverrides[exId], {
        theory: Number(t.value)
      });
      updatePredictorReadoutsInPlace(exId);
    } else if (t.hasAttribute('data-pred-practical')) {
      var exIdP = t.getAttribute('data-pred-practical');
      state.predictorOverrides = state.predictorOverrides || {};
      state.predictorOverrides[exIdP] = Object.assign({}, state.predictorOverrides[exIdP], {
        practical: Number(t.value)
      });
      updatePredictorReadoutsInPlace(exIdP);
    }
  });

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.hasAttribute('data-pred-theory') || t.hasAttribute('data-pred-practical')) {
      saveState();
      renderAnalyticsView();
      renderGreeter();
    } else if (t.id === 'chkBestOf5') {
      state.useBestOf5 = Boolean(t.checked);
      saveState();
      renderAnalyticsView();
      renderGreeter();
    } else if (t.id === 'dailySlotsSelect') {
      state.dailySlots = Number(t.value) || 3;
      saveState();
      renderTodayView();
    } else if (t.id === 'prepSubjectSelect') {
      ui.prepSubjectFilter = t.value;
      renderPrepView();
    } else if (t.id === 'prepStatusSelect') {
      ui.prepStatusFilter = t.value;
      renderPrepView();
    } else if (t.hasAttribute('data-chapter-date')) {
      var cid = t.getAttribute('data-chapter-date');
      state.chapters = state.chapters.map(function (ch) {
        return ch.id === cid ? Object.assign({}, ch, { targetDate: t.value }) : ch;
      });
      saveState();
      showToast('Target date updated');
      renderAll();
    } else if (t.hasAttribute('data-chapter-confidence')) {
      var chid = t.getAttribute('data-chapter-confidence');
      state.chapters = state.chapters.map(function (ch) {
        return ch.id === chid ? Object.assign({}, ch, { confidence: t.value }) : ch;
      });
      saveState();
      showToast('Chapter confidence updated');
      renderAll();
    }
  });

  document.getElementById('btnSwitchPreset').onclick = openPresetModal;
  document.getElementById('btnPrintSchedule').onclick = function () {
    if (typeof window.print === 'function') window.print();
  };
  document.getElementById('btnExportICS').onclick = function () {
    var ics = E.buildICS(state);
    downloadFile('cbse-2027-board-schedule.ics', ics, 'text/calendar;charset=utf-8');
    showToast('Exported cbse-2027-board-schedule.ics!');
  };
  document.getElementById('btnNotifications').onclick = openNotificationsModal;
  document.getElementById('btnTheme').onclick = function () {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState();
    applyTheme();
  };
  document.getElementById('btnDataMenu').onclick = openDataModal;
  document.getElementById('modalClose').onclick = closeModal;
  document.getElementById('modalBackdrop').onclick = function (ev) {
    if (ev.target.id === 'modalBackdrop') closeModal();
  };

  if (typeof navigator !== 'undefined' && navigator.serviceWorker && typeof location !== 'undefined' && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  }

  renderAll();
  setTimeout(function () {
    hideBootLoader();
    if (!state.studentName && !state.namePromptSkipped) {
      openWelcomeProfileModal(true);
    }
  }, 350);
  setInterval(updateLiveCountdowns, 1000);
})();
