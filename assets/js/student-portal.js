/* ============================================================
   بوابة الطالب — منصة حلقات المنار (سجل إنجاز الطالب)
   الأقسام: سجل الإنجاز • خريطة الحفظ • إنجاز السور • الإختبارات • خطة الطالب
   قائمة جانبية على الكمبيوتر، وتبويبات علوية على الجوال/الآيباد.
   ============================================================ */
(function () {
  "use strict";
  var LS = {
    circles: "manar.demo.circles", students: "manar.demo.students",
    records: "manar.demo.records", attend: "manar.demo.attendance2",
    course: "manar.demo.courseMeta", plans: "manar.demo.studentPlans",
  };
  var SURAHS = window.QURAN_SURAHS || [];
  function surah(n) { return SURAHS[n - 1]; }
  function readLS(k, def) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : (def); } catch (e) { return def; } }
  function writeLS(k, v) { localStorage.setItem(k, JSON.stringify(v)); }

  var AR_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  var ATT = {
    present: { label: "حاضر", bg: "#d8f0df", fg: "#2f8f52" },
    late:    { label: "متأخر", bg: "#d8f0df", fg: "#2f8f52" },
    absent:  { label: "غائب", bg: "#f7d9d5", fg: "#c0392b" },
    excused: { label: "مستأذن", bg: "#fde6c8", fg: "#c07f22" },
    vacation:{ label: "إجازة", bg: "#e4e3e0", fg: "#7a766f" },
  };
  var TYPES = [
    { key: "review", ar: "المراجعة", goalAr: "هدف المراجعة", unit: "وجه", metric: "awjah" },
    { key: "tasbeet", ar: "التثبيت", goalAr: "هدف التثبيت", unit: "وجه", metric: "awjah" },
    { key: "lesson",  ar: "الحفظ",   goalAr: "هدف الحفظ",   unit: "سطر", metric: "lines" },
  ];
  var LINES_PER_PAGE = 15;

  /* ---------- تحويل التاريخ الهجري (أم القرى عبر Intl) ---------- */
  function hijri(dateObj) {
    try {
      var p = new Intl.DateTimeFormat("en-US-u-ca-islamic-umalqura", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "UTC" })
        .formatToParts(new Date(Date.UTC(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), 12)));
      var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
      return o.year + "-" + o.month + "-" + o.day + "هـ";
    } catch (e) { return ""; }
  }
  function greg(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function ymd(d) { return greg(d); }
  function relTime(d) {
    var now = new Date(); var diff = Math.floor((now - d) / 86400000);
    if (diff < 0) return ""; if (diff < 7) return "منذ أيام"; if (diff < 14) return "منذ أسبوع";
    if (diff < 30) return "منذ أسابيع"; var m = Math.floor(diff / 30);
    return m === 1 ? "منذ شهر" : "منذ " + m + " أشهر";
  }

  /* ---------- المصحف: مواضع الصفحات ---------- */
  function pageToStart(absPage) {
    // إن بدأت سورة على هذه الصفحة نفضّلها (حالة اشتراك صفحة بين سورتين)
    var best = null;
    for (var i = 0; i < SURAHS.length; i++) {
      var s = SURAHS[i]; if (absPage >= s.first && absPage < s.first + s.pages.length) {
        if (!best || s.first > best.first) best = s;
      }
    }
    if (best) { var g = best.pages[absPage - best.first]; return { surah: best.n, ayah: g[0] }; }
    var last = SURAHS[SURAHS.length - 1]; return { surah: last.n, ayah: last.pages[last.pages.length - 1][0] };
  }
  function pageToEnd(absPage) {
    for (var i = 0; i < SURAHS.length; i++) {
      var s = SURAHS[i]; if (absPage >= s.first && absPage < s.first + s.pages.length) {
        var g = s.pages[absPage - s.first]; return { surah: s.n, ayah: g[1] };
      }
    }
    var last = SURAHS[SURAHS.length - 1]; return { surah: last.n, ayah: last.ayat };
  }
  function absPageOf(n, ayah) {
    var s = surah(n); if (!s) return 1;
    for (var i = 0; i < s.pages.length; i++) if (ayah >= s.pages[i][0] && ayah <= s.pages[i][1]) return s.first + i;
    return s.first;
  }
  function rangeLabel(fromN, fromA, toN, toA) {
    var a = surah(fromN), b = surah(toN);
    var left = a ? (a.name + " " + fromA) : "";
    var right = b ? (b.name + " " + toA) : "";
    if (fromN === toN && fromA === toA) return left;
    return left + " - " + right;
  }

  /* ---------- الجلسة والطالب ---------- */
  var sess = window.KHLEL_AUTH ? KHLEL_AUTH.getSession() : null;
  function currentStudent() {
    var studs = readLS(LS.students, []);
    var qs = new URLSearchParams(location.search).get("student");
    if (qs) {
      var f = studs.filter(function (s) { return String(s.id) === qs; })[0];
      if (!f) f = studs.filter(function (s) { return s.name === qs; })[0];
      if (f) return f;
    }
    if (sess && sess.role === "student") {
      var byName = studs.filter(function (s) { return s.name === sess.name; })[0]; if (byName) return byName;
    }
    return studs[0] || { id: "s1", name: "محمد ناصر الحبيب", circle: "حلقة الذكر" };
  }

  /* ---------- بذرة العرض ---------- */
  function seed() {
    if (!readLS(LS.students, []).length && window.__seedStudentsFallback !== false) {
      writeLS(LS.students, [
        { id: "s1", name: "محمد ناصر الحبيب", circle: "حلقة الذكر", stage: "متوسط" },
        { id: "s2", name: "عمران سيد سيد", circle: "حلقة الذكر", stage: "متوسط" },
      ]);
    }
    if (!readLS(LS.circles, []).length) writeLS(LS.circles, [{ id: "c-demo-1", name: "حلقة الذكر", category: "دورة مكثفة", teacher: "محمد قاري عبد الملك" }]);
    if (!readLS(LS.course, null)) writeLS(LS.course, { start: "2026-08-30", days: [0, 1, 2, 3, 4], weeks: 2 });
    // خطة الطالب الافتراضية + أهداف
    var plans = readLS(LS.plans, {});
    var st = currentStudent();
    if (!plans[st.id]) {
      plans[st.id] = {
        review:  { on: true, goal: 30, start: { surah: 18, ayah: 1 } },   // الكهف 1
        tasbeet: { on: true, goal: 2,  start: { surah: 18, ayah: 84 } },  // الكهف 84
        lesson:  { on: true, goal: 30, start: { surah: 17, ayah: 1 } },   // الإسراء 1 (أسطر)
      };
      writeLS(LS.plans, plans);
    }
    // بذرة إنجاز اليوم الأول لتطابق العرض
    var recs = readLS(LS.records, []);
    if (!recs.some(function (r) { return r.studentId === st.id && r.date === "2026-08-30"; })) {
      recs.push(
        { id: "seed-r1", studentId: st.id, circle: st.circle, date: "2026-08-30", type: "review", metric: "awjah", items: [{ surah: 18, fromAyah: 1, toAyah: 110 }, { surah: 19, fromAyah: 1, toAyah: 98 }, { surah: 20, fromAyah: 1, toAyah: 51 }], awjah: 21.31, lines: 0 },
        { id: "seed-t1", studentId: st.id, circle: st.circle, date: "2026-08-30", type: "tasbeet", metric: "awjah", items: [{ surah: 18, fromAyah: 84, toAyah: 110 }], awjah: 2.0, lines: 0 },
        { id: "seed-h1", studentId: st.id, circle: st.circle, date: "2026-08-30", type: "lesson", metric: "lines", items: [{ surah: 17, fromAyah: 1, toAyah: 20 }], awjah: 0, lines: 32.8 }
      );
      writeLS(LS.records, recs);
    }
    var att = readLS(LS.attend, {});
    att["2026-08-30"] = att["2026-08-30"] || {}; if (!att["2026-08-30"][st.id]) att["2026-08-30"][st.id] = "present";
    writeLS(LS.attend, att);
    // سور محفوظة (لإنجاز السور/الخريطة)
    if (!st.memorized) { st.memorized = []; for (var i = 16; i <= 60; i++) st.memorized.push(i); saveStudent(st); }
    // نتائج اختبارات
    if (!st.results) {
      st.results = [
        { term: "الفصل الصيفي 1448", subject: "مراجعة ( الناس 1 - الكهف 110 )", grade: "جيد جدا", pct: 88, date: "2026-08-17" },
        { term: "الفصل الدراسي الثاني 1447هـ", subject: "مراجعة ( الناس 1 - الكهف 110 )", grade: "جيد جدا", pct: 85.2, date: "2026-05-20" },
        { term: "الفصل الدراسي الأول 1447هـ", subject: "حفظ ( الفرقان 33 - الكهف 110 )", grade: "ممتاز", pct: 90, date: "2025-12-31" },
      ];
      saveStudent(st);
    }
  }
  function saveStudent(st) {
    var studs = readLS(LS.students, []);
    var i = studs.findIndex(function (s) { return String(s.id) === String(st.id); });
    if (i >= 0) { studs[i] = st; writeLS(LS.students, studs); }
  }

  seed();
  var STUDENT = currentStudent();
  var CIRCLE = (readLS(LS.circles, []).filter(function (c) { return c.name === STUDENT.circle; })[0]) || { name: STUDENT.circle || "حلقة الذكر", category: "دورة مكثفة" };
  var COURSE = readLS(LS.course, { start: "2026-08-30", days: [0, 1, 2, 3, 4], weeks: 2 });
  var PLAN = (readLS(LS.plans, {})[STUDENT.id]) || {};

  /* ---------- توليد أيام الأسابيع ---------- */
  function weekDays(weekIndex) {
    // weekIndex: 1-based. تُرجع أيام الجلسة لهذا الأسبوع (بحسب أيام الدورة)
    var start = new Date(COURSE.start + "T00:00:00");
    var days = COURSE.days && COURSE.days.length ? COURSE.days : [0, 1, 2, 3, 4];
    var perWeek = days.length;
    var out = []; var d = new Date(start); var collected = 0; var wk = 1;
    // امشِ يومًا بيوم واجمع أيام الجلسة، وقسّمها لأسابيع
    var guard = 0;
    while (wk <= (COURSE.weeks || 2) && guard < 400) {
      if (days.indexOf(d.getDay()) >= 0) {
        if (wk === weekIndex) out.push(new Date(d));
        collected++;
        if (collected % perWeek === 0) wk++;
      }
      d.setDate(d.getDate() + 1); guard++;
    }
    return out;
  }
  function weekCount() { return COURSE.weeks || 2; }

  /* ---------- حساب الإنجاز ---------- */
  function recordsOn(dateStr, type) {
    return readLS(LS.records, []).filter(function (r) { return r.studentId === STUDENT.id && r.date === dateStr && r.type === type; });
  }
  function attOn(dateStr) { var a = readLS(LS.attend, {}); return (a[dateStr] && a[dateStr][STUDENT.id]) || null; }
  function pctColor(p) { if (p < 50) return "red"; if (p < 85) return "orange"; return "green"; }

  // خطة نطاق يوم معيّن (بالتقدّم عبر المصحف)
  function planRangeForDay(typeKey, dayOrder) {
    var pl = PLAN[typeKey]; if (!pl || !pl.on) return null;
    var goal = pl.goal;
    var startAbs = absPageOf(pl.start.surah, pl.start.ayah);
    var pagesPerDay = (typeKey === "lesson") ? Math.max(1, Math.round(goal / LINES_PER_PAGE)) : goal;
    var from = startAbs + dayOrder * pagesPerDay;
    var to = from + pagesPerDay - 1;
    from = Math.min(from, 604); to = Math.min(to, 604);
    var s = pageToStart(from), e = pageToEnd(to);
    return { from: s, to: e, goal: goal };
  }

  /* ============================================================
     التنقّل بين الأقسام
     ============================================================ */
  var SECTIONS = ["record", "map", "surahs", "exams", "plan"];
  function show(section) {
    document.querySelectorAll("[data-sview]").forEach(function (el) { el.hidden = el.getAttribute("data-sview") !== section; });
    document.querySelectorAll("[data-snav]").forEach(function (b) { b.classList.toggle("is-active", b.getAttribute("data-snav") === section); });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (section === "record") renderRecord();
    if (section === "map") renderMap();
    if (section === "surahs") renderSurahs();
    if (section === "exams") renderExams();
    if (section === "plan") renderPlan();
  }
  document.querySelectorAll("[data-snav]").forEach(function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); show(b.getAttribute("data-snav")); });
  });

  /* رأس الصفحة المشترك */
  function headerHtml(subtitle) {
    return '<div class="sp-header">' + LOGO_SVG +
      '<h1 class="sp-title">حلقات ' + (CIRCLE.category ? "" : "") + 'جامع المنار</h1>' +
      '<div class="sp-course">' + (CIRCLE.category || "دورة مكثفة") + '</div>' +
      '<div class="sp-sub">' + subtitle + '</div><hr class="sp-divider" /></div>';
  }

  var LOGO_SVG = '<div class="sp-logo"><img class="sp-logo-img" src="../assets/img/logo.png" alt="حلقات جامع المنار" /></div>';

  var studentFullName = STUDENT.name;

  /* ============================================================
     1) سجل الإنجاز
     ============================================================ */
  var recordWeek = 1;
  function renderRecord() {
    var view = document.querySelector('[data-sview="record"]');
    view.innerHTML = headerHtml("سجل إنجاز الطالب " + studentFullName) +
      weekPager("record") + goalCards() + '<div class="sp-timeline" id="sp-record-tl"></div>';
    bindPager("record");
    var tl = document.getElementById("sp-record-tl");
    var days = weekDays(recordWeek);
    tl.innerHTML = days.map(function (d, order) { return dayRow(d, order, false); }).join("");
  }

  function weekPager(which) {
    var wk = which === "record" ? recordWeek : planWeek;
    var n = weekCount(); var dots = "";
    for (var i = n; i >= 1; i--) dots += '<button class="sp-week ' + (i === wk ? "is-active" : "") + '" data-week="' + i + '">' + i + '</button>';
    return '<div class="sp-weeks" data-pager="' + which + '">' + dots + '</div>';
  }
  function bindPager(which) {
    var wrap = document.querySelector('.sp-weeks[data-pager="' + which + '"]');
    if (!wrap) return;
    wrap.querySelectorAll(".sp-week").forEach(function (b) {
      b.addEventListener("click", function () {
        var w = parseInt(b.getAttribute("data-week"), 10);
        if (which === "record") { recordWeek = w; renderRecord(); } else { planWeek = w; renderPlan(); }
      });
    });
  }

  // بطاقات الأهداف الأسبوعية (أعلى)
  function goalCards() {
    var days = weekDays(1).length || 5;
    var cards = TYPES.filter(function (t) { return PLAN[t.key] && PLAN[t.key].on; }).map(function (t) {
      var pl = PLAN[t.key];
      var goalTxt = t.key === "tasbeet" ? (pl.goal === 2 ? "وجهين" : pl.goal + " وجه") : (pl.goal + " " + (t.key === "lesson" ? "سطر" : "وجه"));
      // نطاق الأسبوع كامل (أول يوم → آخر يوم)
      var first = planRangeForDay(t.key, 0), last = planRangeForDay(t.key, days - 1);
      var rng = (first && last) ? rangeLabel(first.from.surah, first.from.ayah, last.to.surah, last.to.ayah) : "";
      var icon = t.key === "lesson" ? ' <span class="sp-goal-ic">🎧</span>' : "";
      return '<div class="sp-goal"><div class="sp-goal-h">' + t.goalAr + ': <b>' + goalTxt + '</b></div><div class="sp-goal-r">' + rng + icon + '</div></div>';
    });
    return '<div class="sp-goals">' + cards.join("") + '</div>';
  }

  // صف يوم واحد (مع بطاقات المراجعة/التثبيت/الحفظ)
  function dayRow(dateObj, order, planMode) {
    var ds = ymd(dateObj);
    var att = attOn(ds);
    var attHtml = att ? '<span class="sp-att" style="background:' + ATT[att].bg + ';color:' + ATT[att].fg + '">' + ATT[att].label + '</span>' : '<span class="sp-att sp-att--none">(-)</span>';
    var dayCol = '<div class="sp-daycol"><div class="sp-dayname">' + AR_DAYS[dateObj.getDay()] + '</div>' +
      '<div class="sp-hijri">' + hijri(dateObj) + '</div><div class="sp-greg">' + ds + '</div>' + attHtml + '</div>';

    var cards = TYPES.filter(function (t) { return PLAN[t.key] && PLAN[t.key].on; }).map(function (t) {
      var recs = planMode ? [] : recordsOn(ds, t.key);
      var plan = planRangeForDay(t.key, order);
      var goal = plan ? plan.goal : (PLAN[t.key] ? PLAN[t.key].goal : 0);
      if (!planMode) {
        // سجل الإنجاز: تظهر بطاقة فقط لما سجّله المعلم فعلًا هذا اليوم، وإلا لا شيء
        if (!recs.length) return "";
        var done = recs.reduce(function (a, r) { return a + (t.metric === "lines" ? r.lines : r.awjah); }, 0);
        var pct = goal ? (done / goal) * 100 : 0;
        var col = pctColor(pct);
        var rangeTxt = recs.map(function (r) {
          var its = r.items; var f = its[0], l = its[its.length - 1];
          return rangeLabel(f.surah, f.fromAyah, l.surah, l.toAyah);
        }).join(" ، ");
        var unitLbl = t.metric === "lines" ? "الأسطر" : "الأوجه";
        return '<div class="sp-card sp-card--' + col + '"><div class="sp-card-h">' + t.ar + '</div>' +
          '<div class="sp-card-range">' + rangeTxt + '</div>' +
          '<div class="sp-card-num">' + unitLbl + ': ' + done.toFixed(2) + ' / ' + goal + '</div>' +
          '<div class="sp-card-pct">' + pct.toFixed(2) + '%</div></div>';
      }
      // خطة الطالب: تظهر الخطة/الهدف لكل يوم
      var goalTxt = t.key === "tasbeet" ? (goal === 2 ? "وجهين" : goal + " وجه") : (goal + " " + (t.metric === "lines" ? "سطر" : "وجه"));
      var rng = plan ? rangeLabel(plan.from.surah, plan.from.ayah, plan.to.surah, plan.to.ayah) : "";
      return '<div class="sp-card sp-card--plan"><div class="sp-card-h">' + t.ar + '</div>' +
        '<div class="sp-card-goal">الهدف: <b>' + goalTxt + '</b></div>' +
        '<div class="sp-card-range">' + rng + '</div></div>';
    });
    var cardsHtml = cards.join("");
    if (!planMode && !cardsHtml.trim()) cardsHtml = '<div class="sp-day-empty"></div>';
    return '<div class="sp-dayrow"><div class="sp-cards">' + cardsHtml + '</div>' + dayCol + '</div>';
  }

  /* ============================================================
     2) خريطة الحفظ (خط زمني رأسي متعرّج)
     ============================================================ */
  function renderMap() {
    var view = document.querySelector('[data-sview="map"]');
    var memo = STUDENT.memorized || [];
    var nodes = SURAHS.map(function (s, i) {
      var done = memo.indexOf(s.n) >= 0;
      var side = i % 2 === 0 ? "right" : "left";
      return '<div class="map-node map-' + side + ' ' + (done ? "is-done" : "") + '">' +
        '<span class="map-name">' + s.name + '</span><span class="map-dot"></span></div>';
    }).join("");
    view.innerHTML = headerHtml("خريطة حفظ الطالب " + studentFullName) +
      '<div class="map-wrap"><div class="map-line"></div>' + nodes + '</div>';
  }

  /* ============================================================
     3) إنجاز السور (شبكة)
     ============================================================ */
  function renderSurahs() {
    var view = document.querySelector('[data-sview="surahs"]');
    var memo = STUDENT.memorized || [];
    var grid = SURAHS.map(function (s) {
      var done = memo.indexOf(s.n) >= 0;
      return '<div class="surah-cell ' + (done ? "is-done" : "") + '">' + s.name + '</div>';
    }).join("");
    view.innerHTML = headerHtml("إنجاز السور للطالب " + studentFullName) +
      '<div class="surah-achieve-grid">' + grid + '</div>';
  }

  /* ============================================================
     4) الإختبارات
     ============================================================ */
  function renderExams() {
    var view = document.querySelector('[data-sview="exams"]');
    var res = STUDENT.results || [];
    var cards = res.map(function (c) {
      var d = new Date(c.date + "T00:00:00");
      return '<div class="exam-card"><div class="exam-term">' + c.term + '</div>' +
        '<div class="exam-sub">المقرر: ' + c.subject + '</div>' +
        '<div class="exam-grade">' + c.grade + ' - ' + c.pct + '%</div>' +
        '<div class="exam-date">' + c.date + '</div>' +
        '<div class="exam-rel">' + relTime(d) + '</div></div>';
    }).join("");
    view.innerHTML = headerHtml("اختبارات الطالب " + studentFullName) +
      '<h2 class="exam-section-title">الإختبارات الفصلية</h2>' +
      '<div class="exam-grid">' + (cards || '<div class="sp-empty">لا توجد اختبارات</div>') + '</div>';
  }

  /* ============================================================
     5) خطة الطالب
     ============================================================ */
  var planWeek = 1;
  function renderPlan() {
    var view = document.querySelector('[data-sview="plan"]');
    view.innerHTML = headerHtml("خطة الطالب: " + studentFullName) +
      '<div class="plan-top"><button class="plan-pdf" id="plan-pdf"><span>PDF</span> تصدير</button></div>' +
      weekPager("plan") +
      '<div class="sp-timeline" id="sp-plan-tl"></div>';
    bindPager("plan");
    var tl = document.getElementById("sp-plan-tl");
    var days = weekDays(planWeek);
    tl.innerHTML = days.map(function (d, order) { return dayRow(d, order, true); }).join("");
    var pdf = document.getElementById("plan-pdf");
    if (pdf) pdf.addEventListener("click", function () { window.print(); });
  }

  /* ---------- الإقلاع ---------- */
  show("record");
})();
