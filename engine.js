(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.ExamEngine = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var MS_PER_MIN = 60 * 1000;
  var MS_PER_HOUR = 60 * MS_PER_MIN;
  var MS_PER_DAY = 24 * MS_PER_HOUR;

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function toISODate(date) {
    var d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function parseDateTime(dateStr, timeStr) {
    if (!dateStr || typeof dateStr !== 'string') return null;
    var parts = dateStr.split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    var tParts = (timeStr || '09:00').split(':').map(Number);
    var hh = isNaN(tParts[0]) ? 9 : tParts[0];
    var mm = isNaN(tParts[1]) ? 0 : tParts[1];
    var d = new Date(parts[0], parts[1] - 1, parts[2], hh, mm, 0, 0);
    if (isNaN(d.getTime())) return null;
    return d;
  }

  function startOfDay(date) {
    var d = date instanceof Date ? new Date(date.getTime()) : new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function daysBetweenDates(fromDateStr, toDateStr) {
    var a = parseDateTime(fromDateStr, '00:00');
    var b = parseDateTime(toDateStr, '00:00');
    if (!a || !b || isNaN(a.getTime()) || isNaN(b.getTime())) return 0;
    return Math.round((b.getTime() - a.getTime()) / MS_PER_DAY);
  }

  function getCountdown(dateStr, timeStr, now) {
    var current = now instanceof Date ? now : new Date();
    var target = parseDateTime(dateStr, timeStr || '10:30');
    if (!target || isNaN(target.getTime())) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0, isPast: true, isToday: false };
    }
    var diff = target.getTime() - current.getTime();
    var isToday = toISODate(current) === dateStr;
    if (diff <= 0) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        totalMs: diff,
        isPast: true,
        isToday: isToday
      };
    }
    var days = Math.floor(diff / MS_PER_DAY);
    var hours = Math.floor((diff % MS_PER_DAY) / MS_PER_HOUR);
    var minutes = Math.floor((diff % MS_PER_HOUR) / MS_PER_MIN);
    var seconds = Math.floor((diff % MS_PER_MIN) / 1000);
    return {
      days: days,
      hours: hours,
      minutes: minutes,
      seconds: seconds,
      totalMs: diff,
      isPast: false,
      isToday: isToday
    };
  }

  function sortExamsChronologically(exams) {
    return (exams || []).slice().sort(function (a, b) {
      var da = parseDateTime(a.date, a.time || '10:30');
      var db = parseDateTime(b.date, b.time || '10:30');
      var ta = da ? da.getTime() : 0;
      var tb = db ? db.getTime() : 0;
      return ta - tb;
    });
  }

  function getNextExam(exams, now) {
    var current = now instanceof Date ? now : new Date();
    var sorted = sortExamsChronologically(exams);
    for (var i = 0; i < sorted.length; i++) {
      var target = parseDateTime(sorted[i].date, sorted[i].time || '10:30');
      if (target && target.getTime() > current.getTime()) {
        return sorted[i];
      }
    }
    return null;
  }

  function getSubjectStats(exams, chapters, now, mockScores) {
    var current = now instanceof Date ? now : new Date();
    var todayStr = toISODate(current);
    var sortedExams = sortExamsChronologically(exams);
    var mocks = mockScores || [];

    return sortedExams.map(function (exam) {
      var subjectChapters = (chapters || []).filter(function (ch) {
        return ch.subjectId === exam.id;
      });
      var subjectMocks = mocks.filter(function (m) {
        return m.subjectId === exam.id;
      });
      var total = subjectChapters.length;
      var doneList = subjectChapters.filter(function (ch) { return ch.done; });
      var pendingList = subjectChapters.filter(function (ch) { return !ch.done; });
      var overdueList = pendingList.filter(function (ch) {
        return ch.targetDate && ch.targetDate < todayStr;
      });
      var weakCount = subjectChapters.filter(function (ch) {
        return ch.confidence === 'weak';
      }).length;
      var dueTodayList = pendingList.filter(function (ch) {
        return ch.targetDate && ch.targetDate === todayStr;
      });

      var done = doneList.length;
      var pending = pendingList.length;
      var overdue = overdueList.length;
      var progressPct = total === 0 ? 0 : Math.round((done / total) * 100);

      var mockAvgPct = null;
      if (subjectMocks.length > 0) {
        var pctSum = subjectMocks.reduce(function (sum, m) {
          var maxM = Number(m.maxMarks) || 80;
          return sum + Math.min(100, Math.round(((Number(m.scored) || 0) / maxM) * 100));
        }, 0);
        mockAvgPct = Math.round(pctSum / subjectMocks.length);
      }

      var countdown = getCountdown(exam.date, exam.time, current);
      var daysLeft = Math.max(0, daysBetweenDates(todayStr, exam.date));
      var effectiveDays = Math.max(1, daysLeft - 3);
      var requiredPace = pending === 0 ? 0 : Number((pending / effectiveDays).toFixed(2));
      var pendingHours = pendingList.reduce(function (sum, ch) {
        return sum + (Number(ch.estimatedHours) || 2.5);
      }, 0);

      var readinessScore = 0;
      var status = 'no-syllabus';

      if (total > 0) {
        var overdueRatio = overdue / total;
        var completionRatio = done / total;
        var adherenceFactor = Math.max(0, 1 - overdueRatio * 1.6);
        if (requiredPace > 1 && pending > 0) {
          adherenceFactor = Math.max(0, adherenceFactor - Math.min(0.4, (requiredPace - 1) * 0.25));
        }

        if (mockAvgPct !== null) {
          readinessScore = Math.round(completionRatio * 60 + adherenceFactor * 25 + (mockAvgPct / 100) * 15);
        } else {
          readinessScore = Math.round(completionRatio * 70 + adherenceFactor * 30);
        }

        // Confidence penalty: -3 pts per weak chapter, capped at -15
        var weakPenalty = Math.min(15, weakCount * 3);
        readinessScore = Math.min(100, Math.max(0, readinessScore - weakPenalty));

        if (done === total && weakCount === 0 && (mockAvgPct === null || mockAvgPct >= 80)) {
          readinessScore = 100;
        }

        status = 'on-track';
        if (pending === 0 || countdown.isPast) {
          status = 'completed';
        } else if (daysLeft <= 7 && pending > 0) {
          status = 'urgent';
        } else if (overdue > 0 || requiredPace > 0.75) {
          status = 'behind';
        } else if (progressPct >= 50 && overdue === 0) {
          status = 'ahead';
        }
      } else if (mockAvgPct !== null) {
        readinessScore = Math.round(mockAvgPct * 0.5);
      }

      return {
        exam: exam,
        total: total,
        done: done,
        pending: pending,
        overdue: overdue,
        weakCount: weakCount,
        dueToday: dueTodayList.length,
        progressPct: progressPct,
        readinessScore: readinessScore,
        mockCount: subjectMocks.length,
        mockAvgPct: mockAvgPct,
        daysLeft: daysLeft,
        countdown: countdown,
        requiredPace: requiredPace,
        pendingHours: Number(pendingHours.toFixed(1)),
        status: status
      };
    });
  }

  function computeOverallReadiness(subjectStats) {
    if (!subjectStats || subjectStats.length === 0) {
      return { readiness: 0, progress: 0, totalChapters: 0, doneChapters: 0 };
    }
    var totalChapters = 0;
    var doneChapters = 0;
    var readinessSum = 0;
    subjectStats.forEach(function (s) {
      totalChapters += s.total;
      doneChapters += s.done;
      readinessSum += s.readinessScore;
    });
    return {
      readiness: Math.round(readinessSum / subjectStats.length),
      progress: totalChapters === 0 ? 0 : Math.round((doneChapters / totalChapters) * 100),
      totalChapters: totalChapters,
      doneChapters: doneChapters
    };
  }

  function computeSmartWarnings(exams, chapters, milestones, now) {
    var current = now instanceof Date ? now : new Date();
    var todayStr = toISODate(current);
    var warnings = [];
    var sortedExams = sortExamsChronologically(exams);

    for (var i = 0; i < sortedExams.length - 1; i++) {
      var exA = sortedExams[i];
      var exB = sortedExams[i + 1];
      if (!exB.date || exB.date < todayStr) continue;
      var gapDays = daysBetweenDates(exA.date, exB.date);
      if (gapDays >= 0 && gapDays <= 2) {
        warnings.push({
          id: 'warn-close-' + exA.id + '-' + exB.id,
          severity: gapDays <= 1 ? 'high' : 'medium',
          type: 'close-exams',
          title: gapDays === 0
            ? exA.subject + ' & ' + exB.subject + ' fall on the same date'
            : exA.subject + ' & ' + exB.subject + ' are only ' + gapDays + ' day' + (gapDays === 1 ? '' : 's') + ' apart',
          detail: 'Exams on ' + exA.date + ' and ' + exB.date + '. Finish ' + exB.subject + ' NCERT & sample papers before ' + exA.subject + ' starts.',
          subjectIds: [exA.id, exB.id]
        });
      }
    }

    var stats = getSubjectStats(exams, chapters, current);
    stats.forEach(function (st) {
      if (st.countdown.isPast || st.pending === 0 || st.total === 0) return;
      if (st.overdue > 0) {
        warnings.push({
          id: 'warn-overdue-' + st.exam.id,
          severity: st.overdue >= 3 || st.daysLeft <= 14 ? 'high' : 'medium',
          type: 'behind-schedule',
          title: st.exam.subject + ' is behind target dates (' + st.overdue + ' overdue)',
          detail: st.overdue + ' pending chapter' + (st.overdue > 1 ? 's have' : ' has') + ' target dates before today. Complete them first or auto-rebalance.',
          subjectIds: [st.exam.id]
        });
      } else if (st.requiredPace > 0.75) {
        warnings.push({
          id: 'warn-pace-' + st.exam.id,
          severity: 'medium',
          type: 'high-pace',
          title: st.exam.subject + ' requires ' + st.requiredPace + ' chapters/day',
          detail: st.pending + ' chapters left with ' + st.daysLeft + ' days until the exam.',
          subjectIds: [st.exam.id]
        });
      }
    });

    (milestones || []).forEach(function (ms) {
      if (ms.done || !ms.date) return;
      var diff = daysBetweenDates(todayStr, ms.date);
      if (diff >= 0 && diff <= 10) {
        warnings.push({
          id: 'warn-ms-' + ms.id,
          severity: diff <= 3 ? 'high' : 'info',
          type: 'upcoming-milestone',
          title: ms.title + (diff === 0 ? ' is TODAY' : ' in ' + diff + ' day' + (diff === 1 ? '' : 's')),
          detail: ms.notes || ('Scheduled for ' + ms.date + ' at ' + (ms.time || '09:00') + '.'),
          milestoneId: ms.id
        });
      }
    });

    var severityRank = { high: 0, medium: 1, info: 2 };
    warnings.sort(function (a, b) {
      return (severityRank[a.severity] || 9) - (severityRank[b.severity] || 9);
    });
    return warnings;
  }

  function generateTodayPlan(exams, chapters, milestones, options) {
    var opts = options || {};
    var current = opts.now instanceof Date ? opts.now : new Date();
    var todayStr = toISODate(current);
    var dailySlots = Math.max(1, Math.min(8, Number(opts.dailySlots) || 3));

    var examMap = {};
    (exams || []).forEach(function (ex) {
      examMap[ex.id] = ex;
    });

    var stats = getSubjectStats(exams, chapters, current, opts.mockScores);
    var statMap = {};
    stats.forEach(function (st) {
      statMap[st.exam.id] = st;
    });

    var candidates = (chapters || [])
      .filter(function (ch) { return !ch.done; })
      .map(function (ch) {
        var exam = examMap[ch.subjectId];
        var st = statMap[ch.subjectId];
        if (!exam) return null;
        var daysLeft = Math.max(0, daysBetweenDates(todayStr, exam.date));
        var overdueDays = ch.targetDate ? daysBetweenDates(ch.targetDate, todayStr) : 0;
        var isDueToday = ch.targetDate === todayStr;

        var score = 0;
        var reasons = [];

        if (daysLeft <= 3) {
          score += 120;
          reasons.push('Exam in ' + daysLeft + 'd');
        } else if (daysLeft <= 14) {
          score += 75;
          reasons.push('Exam in ' + daysLeft + 'd');
        } else if (daysLeft <= 45) {
          score += 40;
        } else {
          score += Math.max(5, 35 - Math.floor(daysLeft / 5));
        }

        if (overdueDays > 0) {
          score += Math.min(80, 35 + overdueDays * 6);
          reasons.push(overdueDays + 'd overdue');
        } else if (isDueToday) {
          score += 45;
          reasons.push('Due today');
        } else if (ch.targetDate) {
          var daysUntilTarget = daysBetweenDates(todayStr, ch.targetDate);
          if (daysUntilTarget <= 3 && daysUntilTarget > 0) {
            score += 22;
            reasons.push('Target in ' + daysUntilTarget + 'd');
          }
        }

        if (ch.confidence === 'weak') {
          score += 25;
          reasons.push('Marked weak');
        } else if (ch.confidence === 'medium') {
          score += 5;
        }

        if (st && st.pending > 0) {
          var workloadBoost = Math.min(30, Math.round((st.pending / Math.max(1, daysLeft)) * 60));
          score += workloadBoost;
        }

        if (reasons.length === 0) {
          reasons.push('Next on timeline (' + daysLeft + 'd to exam)');
        }

        return {
          chapter: ch,
          exam: exam,
          daysLeft: daysLeft,
          overdueDays: Math.max(0, overdueDays),
          isDueToday: isDueToday,
          priorityScore: score,
          reason: reasons.join(' • ')
        };
      })
      .filter(Boolean);

    candidates.sort(function (a, b) {
      if (b.priorityScore !== a.priorityScore) return b.priorityScore - a.priorityScore;
      var ta = a.chapter.targetDate || '9999-12-31';
      var tb = b.chapter.targetDate || '9999-12-31';
      if (ta !== tb) return ta < tb ? -1 : 1;
      return a.daysLeft - b.daysLeft;
    });

    var selected = [];
    var subjectCount = {};
    var remaining = candidates.slice();

    for (var i = 0; i < remaining.length && selected.length < dailySlots; i++) {
      var item = remaining[i];
      var subId = item.exam.id;
      var count = subjectCount[subId] || 0;
      if (count === 0 || item.daysLeft <= 5) {
        selected.push(item);
        subjectCount[subId] = count + 1;
        remaining[i] = null;
      }
    }

    for (var j = 0; j < remaining.length && selected.length < dailySlots; j++) {
      if (remaining[j]) {
        selected.push(remaining[j]);
      }
    }

    var revisionAlerts = [];
    stats.forEach(function (st) {
      if (!st.countdown.isPast && st.total > 0 && st.pending === 0 && st.daysLeft <= 25) {
        revisionAlerts.push({
          type: 'revision',
          subject: st.exam.subject,
          color: st.exam.color,
          title: 'Solve 1 CBSE Sample Paper for ' + st.exam.subject,
          detail: 'All ' + st.total + ' chapters done! ' + st.daysLeft + ' days to exam — practice 3-hour timed paper & log marks-leaks.'
        });
      }
    });

    (milestones || []).forEach(function (ms) {
      if (ms.done || !ms.date) return;
      var diff = daysBetweenDates(todayStr, ms.date);
      if (diff >= 0 && diff <= 5) {
        revisionAlerts.push({
          type: 'milestone',
          subject: ms.category,
          color: '#f59e0b',
          title: 'Prep for: ' + ms.title + (diff === 0 ? ' (Today)' : ' (in ' + diff + 'd)'),
          detail: ms.notes || ('Scheduled on ' + ms.date)
        });
      }
    });

    var totalHours = selected.reduce(function (sum, item) {
      return sum + (Number(item.chapter.estimatedHours) || 2.5);
    }, 0);

    return {
      todayStr: todayStr,
      tasks: selected,
      revisionAlerts: revisionAlerts,
      totalEstimatedHours: Number(totalHours.toFixed(1)),
      totalPendingChapters: candidates.length
    };
  }

  function buildMasterTimeline(exams, milestones, now) {
    var current = now instanceof Date ? now : new Date();
    var todayStr = toISODate(current);
    var items = [];

    (exams || []).forEach(function (ex) {
      items.push({
        id: ex.id,
        kind: 'exam',
        title: ex.subject + (ex.code ? ' (' + ex.code + ')' : ''),
        subtitle: (ex.durationMinutes || 180) + ' min paper • ' + (ex.center || 'CBSE Exam Centre'),
        category: 'board-exam',
        date: ex.date,
        time: ex.time || '10:30',
        color: ex.color || '#4f46e5',
        done: false,
        raw: ex
      });
    });

    (milestones || []).forEach(function (ms) {
      items.push({
        id: ms.id,
        kind: 'milestone',
        title: ms.title,
        subtitle: ms.notes || '',
        category: ms.category,
        date: ms.date,
        time: ms.time || '09:00',
        color: ms.category === 'practical' ? '#0ea5e9' : (ms.category === 'admit-card' ? '#f59e0b' : (ms.category === 'result' ? '#059669' : '#6366f1')),
        done: Boolean(ms.done),
        raw: ms
      });
    });

    items.sort(function (a, b) {
      var da = parseDateTime(a.date, a.time);
      var db = parseDateTime(b.date, b.time);
      return (da ? da.getTime() : 0) - (db ? db.getTime() : 0);
    });

    return items.map(function (item, idx) {
      var daysLeft = daysBetweenDates(todayStr, item.date);
      var gapFromPrev = idx > 0 ? daysBetweenDates(items[idx - 1].date, item.date) : null;
      return Object.assign({}, item, {
        daysLeft: daysLeft,
        isPast: daysLeft < 0,
        gapFromPrev: gapFromPrev
      });
    });
  }

  function rebalanceTargetDates(exam, chapters, now) {
    var current = now instanceof Date ? now : new Date();
    var todayStr = toISODate(current);
    var examDays = daysBetweenDates(todayStr, exam.date);
    var bufferDays = examDays > 10 ? 5 : Math.max(1, Math.floor(examDays / 3));
    var usableDays = Math.max(1, examDays - bufferDays);

    var pending = chapters.filter(function (ch) {
      return ch.subjectId === exam.id && !ch.done;
    });
    if (pending.length === 0) return chapters;

    var updatedMap = {};
    pending.forEach(function (ch, index) {
      var offset = pending.length === 1
        ? Math.min(usableDays, 2)
        : Math.max(1, Math.round(((index + 1) / pending.length) * usableDays));
      var target = new Date(startOfDay(current).getTime() + offset * MS_PER_DAY);
      updatedMap[ch.id] = toISODate(target);
    });

    return chapters.map(function (ch) {
      if (updatedMap[ch.id]) {
        return Object.assign({}, ch, { targetDate: updatedMap[ch.id] });
      }
      return ch;
    });
  }

  function computeStreak(studyDates, now) {
    if (!Array.isArray(studyDates) || studyDates.length === 0) {
      return { current: 0, longest: 0, studiedToday: false };
    }
    var current = now instanceof Date ? now : new Date();
    var todayStr = toISODate(current);
    var uniqueSet = {};
    studyDates.forEach(function (d) {
      if (d) uniqueSet[d] = true;
    });
    var sorted = Object.keys(uniqueSet).sort();
    var studiedToday = Boolean(uniqueSet[todayStr]);

    var streak = 0;
    var cursor = startOfDay(current);
    if (!studiedToday) {
      cursor = new Date(cursor.getTime() - MS_PER_DAY);
    }
    while (uniqueSet[toISODate(cursor)]) {
      streak++;
      cursor = new Date(cursor.getTime() - MS_PER_DAY);
    }

    var longest = 0;
    var run = 0;
    for (var i = 0; i < sorted.length; i++) {
      if (i === 0 || daysBetweenDates(sorted[i - 1], sorted[i]) === 1) {
        run++;
      } else {
        run = 1;
      }
      if (run > longest) longest = run;
    }

    return { current: streak, longest: longest, studiedToday: studiedToday };
  }

  function formatICSDateTime(dateStr, timeStr) {
    var d = String(dateStr || '').replace(/-/g, '');
    var tParts = (timeStr || '09:00').split(':');
    var hh = pad2(Number(tParts[0] || 9));
    var mm = pad2(Number(tParts[1] || 0));
    return d + 'T' + hh + mm + '00';
  }

  function addMinutesToDateTime(dateStr, timeStr, minutes) {
    var start = parseDateTime(dateStr, timeStr || '09:00');
    if (!start) return formatICSDateTime(dateStr, timeStr);
    var end = new Date(start.getTime() + minutes * MS_PER_MIN);
    return toISODate(end).replace(/-/g, '') + 'T' + pad2(end.getHours()) + pad2(end.getMinutes()) + '00';
  }

  function escapeICS(str) {
    return String(str || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\n/g, '\\n');
  }

  function buildICS(state) {
    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//BoardPulse CBSE//Board Exam Countdown 2027//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:CBSE 2027 Board Exam Schedule'
    ];

    (state.exams || []).forEach(function (ex) {
      var dtStart = formatICSDateTime(ex.date, ex.time || '10:30');
      var dtEnd = addMinutesToDateTime(ex.date, ex.time || '10:30', ex.durationMinutes || 180);
      lines.push('BEGIN:VEVENT');
      lines.push('UID:' + ex.id + '@boardpulse.local');
      lines.push('DTSTART;TZID=Asia/Kolkata:' + dtStart);
      lines.push('DTEND;TZID=Asia/Kolkata:' + dtEnd);
      lines.push('SUMMARY:' + escapeICS('CBSE Exam: ' + ex.subject + (ex.code ? ' (' + ex.code + ')' : '')));
      lines.push('DESCRIPTION:' + escapeICS('CBSE Board Examination 2027 for ' + ex.subject + '. Reach centre by 10:00 AM with Admit Card & School ID.'));
      if (ex.center) lines.push('LOCATION:' + escapeICS(ex.center));
      lines.push('BEGIN:VALARM');
      lines.push('TRIGGER:-P1D');
      lines.push('ACTION:DISPLAY');
      lines.push('DESCRIPTION:Tomorrow: ' + escapeICS(ex.subject) + ' Board Exam');
      lines.push('END:VALARM');
      lines.push('END:VEVENT');
    });

    (state.milestones || []).forEach(function (ms) {
      var dtStart = formatICSDateTime(ms.date, ms.time || '09:00');
      var dtEnd = addMinutesToDateTime(ms.date, ms.time || '09:00', 120);
      lines.push('BEGIN:VEVENT');
      lines.push('UID:' + ms.id + '@boardpulse.local');
      lines.push('DTSTART;TZID=Asia/Kolkata:' + dtStart);
      lines.push('DTEND;TZID=Asia/Kolkata:' + dtEnd);
      lines.push('SUMMARY:' + escapeICS('[' + ms.category.toUpperCase() + '] ' + ms.title));
      lines.push('DESCRIPTION:' + escapeICS(ms.notes || ms.title));
      lines.push('BEGIN:VALARM');
      lines.push('TRIGGER:-P1D');
      lines.push('ACTION:DISPLAY');
      lines.push('DESCRIPTION:Reminder: ' + escapeICS(ms.title));
      lines.push('END:VALARM');
      lines.push('END:VEVENT');
    });

    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  function buildGoogleCalendarUrl(item, kind) {
    var title = kind === 'exam'
      ? 'CBSE Exam: ' + item.subject + (item.code ? ' (' + item.code + ')' : '')
      : item.title;
    var duration = kind === 'exam' ? (item.durationMinutes || 180) : 120;
    var start = formatICSDateTime(item.date, item.time || (kind === 'exam' ? '10:30' : '09:00'));
    var end = addMinutesToDateTime(item.date, item.time || (kind === 'exam' ? '10:30' : '09:00'), duration);
    var details = kind === 'exam'
      ? 'CBSE 2027 Board Exam - ' + item.subject + '. Carry Admit Card and School ID.'
      : (item.notes || 'Important CBSE milestone');
    var params = [
      'action=TEMPLATE',
      'text=' + encodeURIComponent(title),
      'dates=' + encodeURIComponent(start + '/' + end),
      'ctz=' + encodeURIComponent('Asia/Kolkata'),
      'details=' + encodeURIComponent(details)
    ];
    if (item.center) {
      params.push('location=' + encodeURIComponent(item.center));
    }
    return 'https://calendar.google.com/calendar/render?' + params.join('&');
  }

  function getTimeGreeting(now) {
    var current = now instanceof Date ? now : new Date();
    var h = current.getHours();
    if (h >= 5 && h < 12) return { greeting: 'Good Morning', period: 'morning' };
    if (h >= 12 && h < 17) return { greeting: 'Good Afternoon', period: 'afternoon' };
    return { greeting: 'Good Evening', period: 'evening' };
  }

  function buildGapBattlePlan(exam, prevExam, subjectChapters, now) {
    var current = now instanceof Date ? now : new Date();
    var todayStr = toISODate(current);
    var gapDays = prevExam ? Math.max(1, daysBetweenDates(prevExam.date, exam.date)) : Math.min(7, Math.max(2, daysBetweenDates(todayStr, exam.date)));
    var totalDays = Math.min(10, Math.max(1, gapDays));
    var startDateStr = prevExam ? prevExam.date : todayStr;

    var chapters = (subjectChapters || []).slice();
    chapters.sort(function (a, b) {
      if (a.done !== b.done) return a.done ? 1 : -1;
      var rank = { weak: 0, medium: 1, strong: 2 };
      return (rank[a.confidence] || 1) - (rank[b.confidence] || 1);
    });

    var days = [];
    if (totalDays === 1) {
      days.push({
        dayNumber: 1,
        label: '1-Day Crunch Sprint',
        date: exam.date,
        focus: 'High-weightage NCERT formulas, solved examples & 1 quick PYQ set',
        items: chapters.slice(0, 4).map(function (c) { return c.title; })
      });
      return { gapDays: gapDays, totalDays: totalDays, days: days };
    }

    var prepDays = Math.max(1, totalDays - 1);
    var perDay = Math.max(1, Math.ceil(chapters.length / prepDays));
    for (var d = 0; d < totalDays; d++) {
      var startObj = parseDateTime(startDateStr, '00:00');
      var dayDate = new Date(startObj.getTime() + d * MS_PER_DAY);
      var isLast = d === totalDays - 1;
      var slice = isLast ? [] : chapters.slice(d * perDay, (d + 1) * perDay);
      var focus = isLast
        ? 'Final Evening: Formula sheet, NCERT diagrams/definitions, sleep by 10:30 PM'
        : (d === totalDays - 2
          ? 'Timed 3-Hour CBSE Sample Paper + weak-area repair'
          : 'Core chapter revision & NCERT back-exercise numericals');
      days.push({
        dayNumber: d + 1,
        label: isLast ? 'Exam Eve' : 'Gap Day ' + (d + 1),
        date: toISODate(dayDate),
        focus: focus,
        items: slice.map(function (c) { return c.title; })
      });
    }

    return { gapDays: gapDays, totalDays: totalDays, days: days };
  }

  function computePredictedBoardPercentage(subjectStats, overrides, useBestOf5) {
    var ov = overrides || {};
    if (!subjectStats || subjectStats.length === 0) {
      return { overallPct: 0, bestOf5Applied: false, subjects: [] };
    }

    var subjects = subjectStats.map(function (st) {
      var ex = st.exam;
      var theoryMax = Number(ex.maxMarks) || 80;
      var practicalMax = 100 - theoryMax;
      var userOv = ov[ex.id] || {};

      var basePct = st.mockAvgPct !== null
        ? Math.round(st.mockAvgPct * 0.7 + st.readinessScore * 0.3)
        : Math.max(55, Math.min(96, Math.round(52 + st.readinessScore * 0.44)));

      var theoryScore = userOv.theory !== undefined
        ? Math.min(theoryMax, Math.max(0, Number(userOv.theory)))
        : Math.round((basePct / 100) * theoryMax);

      var practicalScore = userOv.practical !== undefined
        ? Math.min(practicalMax, Math.max(0, Number(userOv.practical)))
        : Math.max(0, practicalMax - 1);

      var totalScore = Math.min(100, theoryScore + practicalScore);
      return {
        exam: ex,
        theoryMax: theoryMax,
        practicalMax: practicalMax,
        theoryScore: theoryScore,
        practicalScore: practicalScore,
        totalScore: totalScore,
        countedInBestOf5: true
      };
    });

    var bestOf5Applied = Boolean(useBestOf5 && subjects.length >= 6);
    var countedSubjects = subjects;

    if (bestOf5Applied) {
      // CBSE Best-of-5: Compulsory English/Language + highest 4 remaining subjects
      var engIdx = subjects.findIndex(function (s) {
        return s.exam.subject.toLowerCase().indexOf('english') !== -1;
      });
      var pickedIndices = {};
      if (engIdx !== -1) {
        pickedIndices[engIdx] = true;
      }
      var others = subjects
        .map(function (s, idx) { return { idx: idx, totalScore: s.totalScore }; })
        .filter(function (o) { return !pickedIndices[o.idx]; })
        .sort(function (a, b) { return b.totalScore - a.totalScore; });

      var need = engIdx !== -1 ? 4 : 5;
      for (var k = 0; k < Math.min(need, others.length); k++) {
        pickedIndices[others[k].idx] = true;
      }
      subjects = subjects.map(function (s, idx) {
        return Object.assign({}, s, { countedInBestOf5: Boolean(pickedIndices[idx]) });
      });
      countedSubjects = subjects.filter(function (s) { return s.countedInBestOf5; });
    }

    var sum = countedSubjects.reduce(function (acc, s) { return acc + s.totalScore; }, 0);
    return {
      overallPct: Number((sum / Math.max(1, countedSubjects.length)).toFixed(1)),
      bestOf5Applied: bestOf5Applied,
      subjects: subjects
    };
  }

  function getTopMarksLeakingChapters(mockScores, chapters, exams) {
    var chapMap = {};
    (chapters || []).forEach(function (c) { chapMap[c.id] = c; });
    var examMap = {};
    (exams || []).forEach(function (e) { examMap[e.id] = e; });

    var agg = {};
    (mockScores || []).forEach(function (m) {
      (m.leakedChapters || []).forEach(function (item) {
        var cid = typeof item === 'string' ? item : item.chapterId;
        var lost = typeof item === 'string' ? 3 : (Number(item.lostMarks) || 3);
        if (!cid) return;
        if (!agg[cid]) {
          var ch = chapMap[cid];
          var ex = ch ? examMap[ch.subjectId] : examMap[m.subjectId];
          agg[cid] = {
            chapterId: cid,
            title: ch ? ch.title : 'Removed Chapter',
            subject: ex ? ex.subject : 'Subject',
            color: ex ? ex.color : '#4f46e5',
            totalLost: 0,
            count: 0
          };
        }
        agg[cid].totalLost += lost;
        agg[cid].count += 1;
      });
    });

    return Object.keys(agg)
      .map(function (k) { return agg[k]; })
      .sort(function (a, b) { return b.totalLost - a.totalLost; });
  }

  function get14DayVelocityData(studyMinutes, chapters, now) {
    var current = now instanceof Date ? now : new Date();
    var minsMap = studyMinutes || {};
    var doneByDate = {};
    (chapters || []).forEach(function (c) {
      if (c.done && c.completedAt) {
        doneByDate[c.completedAt] = (doneByDate[c.completedAt] || 0) + 1;
      }
    });

    var series = [];
    for (var i = 13; i >= 0; i--) {
      var d = new Date(current.getTime() - i * MS_PER_DAY);
      var iso = toISODate(d);
      series.push({
        iso: iso,
        label: String(d.getDate()),
        minutes: Number(minsMap[iso]) || 0,
        chaptersDone: Number(doneByDate[iso]) || 0
      });
    }
    return series;
  }

  return {
    toISODate: toISODate,
    parseDateTime: parseDateTime,
    daysBetweenDates: daysBetweenDates,
    getCountdown: getCountdown,
    sortExamsChronologically: sortExamsChronologically,
    getNextExam: getNextExam,
    getSubjectStats: getSubjectStats,
    computeOverallReadiness: computeOverallReadiness,
    computeSmartWarnings: computeSmartWarnings,
    generateTodayPlan: generateTodayPlan,
    buildMasterTimeline: buildMasterTimeline,
    rebalanceTargetDates: rebalanceTargetDates,
    computeStreak: computeStreak,
    buildICS: buildICS,
    buildGoogleCalendarUrl: buildGoogleCalendarUrl,
    getTimeGreeting: getTimeGreeting,
    buildGapBattlePlan: buildGapBattlePlan,
    computePredictedBoardPercentage: computePredictedBoardPercentage,
    getTopMarksLeakingChapters: getTopMarksLeakingChapters,
    get14DayVelocityData: get14DayVelocityData
  };
}));
