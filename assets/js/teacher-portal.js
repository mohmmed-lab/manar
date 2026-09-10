/* ============================================================
   بوابة المعلمين — منصة حلقات المنار (نسخة كاملة مفعّلة)
   • مرتبطة ببوابة المشرف عبر localStorage (الحلقات/الطلاب).
   • تسجيل المراجعة/الدرس/التثبيت مع اختيار السورة ثم الآية حسب الوجه.
   • إنجاز اليوم/الأسبوع/التراكمي مع بطاقات الإحصاء.
   ============================================================ */
(function () {
  "use strict";
  var LS = {
    circles: "manar.demo.circles",
    students: "manar.demo.students",
    records: "manar.demo.records",
    attend: "manar.demo.attendance2",
  };
  var ATT = {
    present: { l: "ح", label: "حاضر", c: "dot-present" },
    absent:  { l: "غ", label: "غائب", c: "dot-absent" },
    excused: { l: "س", label: "مستأذن", c: "dot-excused" },
    late:    { l: "ت", label: "متأخر", c: "dot-late" },
    vacation:{ l: "ا", label: "إجازة", c: "dot-vac" },
  };
  var TYPES = {
    review:  { key: "review",  ar: "المراجعة", metric: "awjah" },
    tasbeet: { key: "tasbeet", ar: "التثبيت",  metric: "awjah" },
    lesson:  { key: "lesson",  ar: "الحفظ",    metric: "lines" },
  };

  /* ---------- أدوات مساعدة ---------- */
  function readLS(k, def) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : (def || []); } catch (e) { return def || []; } }
  function writeLS(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  function todayStr(d) { d = d || new Date(); return d.toISOString().slice(0, 10); }
  function fmtDateAr(str) {
    var days = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    var d = new Date(str + "T00:00:00");
    return days[d.getDay()] + " " + str;
  }
  var SURAHS = window.QURAN_SURAHS || [];
  function surah(n) { return SURAHS[n - 1]; }
  function surahByName(nm) { for (var i = 0; i < SURAHS.length; i++) if (SURAHS[i].name === nm) return SURAHS[i]; return null; }
  // رقم الصفحة المطلقة لآية معيّنة
  function pageOf(n, ayah) {
    var s = surah(n); if (!s) return 0;
    for (var i = 0; i < s.pages.length; i++) { if (ayah >= s.pages[i][0] && ayah <= s.pages[i][1]) return s.first + i; }
    if (ayah < s.pages[0][0]) return s.first;
    return s.first + s.pages.length - 1;
  }
  // عدد الأوجه بين نقطتين (شاملة)
  function awjah(fromN, fromA, toN, toA) {
    var p1 = pageOf(fromN, fromA), p2 = pageOf(toN, toA);
    if (p1 > p2) { var t = p1; p1 = p2; p2 = t; }
    return (p2 - p1) + 1;
  }

  /* ---------- الجلسة ---------- */
  var sess = window.KHLEL_AUTH ? KHLEL_AUTH.getSession() : null;
  var teacherName = (sess && sess.name) ? sess.name : "محمد قاري عبد الملك";
  var teacherId = (sess && sess.id) ? sess.id : "tea-001";
  ["user-name", "profile-name"].forEach(function (id) { var e = document.getElementById(id); if (e) e.textContent = teacherName; });
  var unm = document.querySelector("#user-btn-mobile .nav-label"); if (unm) unm.textContent = teacherName;

  /* ---------- بذرة تجريبية (تُنشأ مرة واحدة إن كان المخزن فارغًا) ---------- */
  function seedIfEmpty() {
    var circles = readLS(LS.circles);
    var students = readLS(LS.students);
    if (!circles.length) {
      circles = [
        { id: "c-demo-1", name: "حلقة الذكر", category: "دورة مكثفة", teacher: teacherName, students: 0, capacity: 20 },
        { id: "c-demo-2", name: "تجربة عبد الله", category: "دورة مكثفة", teacher: teacherName, students: 0, capacity: 20 },
      ];
      writeLS(LS.circles, circles);
    }
    if (!students.length) {
      students = [
        { id: "s1", name: "محمد ناصر الحبيب", circle: "حلقة الذكر", stage: "متوسط", memo: "-", juz: "-", level: "-", gHefz: ["-", false], gTasbeet: ["-", false], gReview: ["40", false] },
        { id: "s2", name: "عمران سيد سيد", circle: "حلقة الذكر", stage: "متوسط", memo: "-", juz: "-", level: "-", gHefz: ["10", false], gTasbeet: ["-", false], gReview: ["30", false] },
        { id: "s3", name: "خالد أحمد المطيري", circle: "تجربة عبد الله", stage: "مبتدئ", memo: "-", juz: "-", level: "-", gHefz: ["8", false], gTasbeet: ["5", false], gReview: ["20", false] },
      ];
      writeLS(LS.students, students);
    }
  }
  seedIfEmpty();

  /* ---------- بيانات المعلم ---------- */
  function myCircles() {
    return readLS(LS.circles).filter(function (c) { return !c.teacher || c.teacher === teacherName; });
  }
  function studentsOfCircle(circleName) {
    var all = readLS(LS.students).filter(function (s) { return s.circle === circleName; });
    // الربط: لا يظهر الطالب لدى معلمه إلا إذا أضافه المدير إلى دورة نشطة
    var cs = readLS("manar.demo.courseStudents", null);
    if (cs && Object.keys(cs).length) {
      var allowed = {};
      Object.keys(cs).forEach(function (cid) { (cs[cid] || []).forEach(function (id) { allowed[String(id)] = 1; }); });
      var gated = all.filter(function (s) { return allowed[String(s.id)]; });
      // إن لم يُضف أي طالب من هذه الحلقة بعدُ، أظهر القائمة كما هي (وضع عرض)
      return gated.length ? gated : all;
    }
    return all;
  }
  function records() { return readLS(LS.records); }
  function saveRecords(r) { writeLS(LS.records, r); }
  function attData() { return readLS(LS.attend, {}); }
  function saveAtt(a) { writeLS(LS.attend, a); }

  /* ============================================================
     التنقّل بين الصفحات
     ============================================================ */
  var layout = document.querySelector(".layout");
  var ctog = document.getElementById("collapse-toggle");
  if (ctog) ctog.onclick = function () { layout.classList.toggle("is-collapsed"); };

  var navItems = document.querySelectorAll(".nav-item[data-tv]");
  function showView(v) {
    document.querySelectorAll(".content__body .view").forEach(function (s) { s.hidden = (s.id !== "tview-" + v); });
    navItems.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("data-tv") === v); });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  navItems.forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var v = a.getAttribute("data-tv");
      showView(v);
      if (v === "home") renderHome();
      if (v === "circles") renderCircles();
      if (v === "results") renderResults();
    });
  });

  /* الملف الشخصي */
  function openProfile(e) {
    if (e) e.preventDefault();
    document.querySelectorAll(".content__body .view").forEach(function (s) { s.hidden = (s.id !== "tview-profile"); });
    document.querySelectorAll(".nav-item").forEach(function (a) { a.classList.remove("is-active"); });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  var ub = document.getElementById("user-btn"); if (ub) ub.onclick = openProfile;
  var ubm = document.getElementById("user-btn-mobile"); if (ubm) ubm.onclick = openProfile;
  function doLogout() { localStorage.removeItem("manar.session"); sessionStorage.removeItem("manar.session"); location.href = "../login-teacher.html"; }
  var pl = document.getElementById("profile-logout"); if (pl) pl.onclick = doLogout;

  /* ============================================================
     الحالة الحالية للرئيسية
     ============================================================ */
  var state = {
    circleName: null,
    period: "day",          // day | week | cumulative
    tab: "review",          // review | student
    selectedStudent: null,  // للطالب المفتوح في تبويب المراجعة
  };

  /* عناصر الرئيسية */
  var circleSelect = document.getElementById("tp-circle-select");
  var periodTabs = document.querySelectorAll("#tp-period-tabs .tp-tab");
  var studentsGrid = document.getElementById("tp-students");
  var circleTag = document.getElementById("tp-circle-tag");
  var recCard = document.getElementById("tp-rec-card");

  /* اختيار الحلقة */
  function fillCircleSelect() {
    if (!circleSelect) return;
    var cs = myCircles();
    circleSelect.innerHTML = cs.map(function (c) { return '<option value="' + c.name + '">' + c.name + '</option>'; }).join("");
    if (cs.length) {
      if (!state.circleName || !cs.some(function (c) { return c.name === state.circleName; })) state.circleName = cs[0].name;
      circleSelect.value = state.circleName;
    }
  }
  if (circleSelect) circleSelect.addEventListener("change", function () { state.circleName = circleSelect.value; renderHome(); });

  /* تبويبات الفترة (اليوم/الأسبوع/التراكمي) */
  periodTabs.forEach(function (b) {
    b.addEventListener("click", function () {
      state.period = b.getAttribute("data-period");
      periodTabs.forEach(function (x) { x.classList.toggle("is-active", x === b); });
      openAchievement(state.period);
    });
  });

  /* ---------- تصفية السجلات حسب الفترة ---------- */
  function periodRange(period) {
    var now = new Date();
    var end = todayStr(now);
    if (period === "day") return { from: end, to: end };
    if (period === "week") {
      var w = new Date(now); w.setDate(w.getDate() - 6);
      return { from: todayStr(w), to: end };
    }
    return { from: "0000-01-01", to: end }; // تراكمي
  }
  function recordsFor(circleName, period, studentId) {
    var r = periodRange(period);
    return records().filter(function (rec) {
      if (rec.circle !== circleName) return false;
      if (studentId && rec.studentId !== studentId) return false;
      return rec.date >= r.from && rec.date <= r.to;
    });
  }

  /* ============================================================
     عرض الرئيسية
     ============================================================ */
  function renderHome() {
    fillCircleSelect();
    if (circleTag) circleTag.textContent = state.circleName || "—";
    renderStudentCards();
    renderRecCard();
  }

  // بطاقات الطلاب الخضراء (ملخّص إنجاز اليوم لكل طالب)
  function renderStudentCards() {
    if (!studentsGrid) return;
    var studs = studentsOfCircle(state.circleName);
    if (!studs.length) { studentsGrid.innerHTML = '<div class="tp-empty">لا يوجد طلاب في هذه الحلقة</div>'; return; }
    studentsGrid.innerHTML = studs.map(function (s) {
      var recs = recordsFor(state.circleName, "day", s.id);
      var att = getAtt(s.id, todayStr());
      var main = recs[0];
      var body;
      if (main) {
        var done = recs.reduce(function (a, r) { return a + (r.metric === "lines" ? 0 : r.awjah); }, 0);
        var goal = parseFloat((s.gReview && s.gReview[0]) || "0") || done;
        var pct = goal ? Math.round((done / goal) * 10000) / 100 : 0;
        body = '<div class="tp-scard__type">' + TYPES[main.type].ar + '</div>' +
               '<div class="tp-scard__num">' + done + ' / ' + goal + '</div>' +
               '<div class="tp-scard__pct">' + pct + '%</div>';
      } else {
        body = '<div class="tp-scard__type">—</div><div class="tp-scard__num">لا يوجد تسجيل اليوم</div>';
      }
      var badge = att ? '<span class="tp-scard__att ' + ATT[att].c + '">' + ATT[att].l + '</span>' : '<span class="tp-scard__att tp-scard__att--empty">؟</span>';
      return '<div class="tp-scard" data-student="' + s.id + '">' +
               '<div class="tp-scard__head"><span class="tp-scard__name">' + s.name + '</span>' + badge + '</div>' +
               '<div class="tp-scard__body ' + (main ? 'is-filled' : '') + '">' + body + '</div></div>';
    }).join("");
    // فتح لوحة تسجيل الطالب عند الضغط على بطاقته
    studentsGrid.querySelectorAll(".tp-scard").forEach(function (el) {
      el.addEventListener("click", function () {
        state.selectedStudent = el.getAttribute("data-student");
        state.tab = "review";
        renderRecCard();
        document.getElementById("tp-rec-card").scrollIntoView({ behavior: "smooth" });
      });
    });
  }

  /* الحضور */
  function getAtt(studentId, date) {
    var a = attData();
    return (a[date] && a[date][studentId]) || null;
  }
  function setAtt(studentId, date, val) {
    var a = attData();
    a[date] = a[date] || {};
    if (val) a[date][studentId] = val; else delete a[date][studentId];
    saveAtt(a);
  }

  /* ============================================================
     بطاقة التسجيل (المراجعة / إنجاز الطالب)
     ============================================================ */
  function renderRecCard() {
    if (!recCard) return;
    var studs = studentsOfCircle(state.circleName);
    if (!state.selectedStudent || !studs.some(function (s) { return s.id === state.selectedStudent; })) {
      state.selectedStudent = studs.length ? studs[0].id : null;
    }
    var stud = studs.filter(function (s) { return s.id === state.selectedStudent; })[0];
    if (!stud) { recCard.innerHTML = '<div class="tp-empty">اختر حلقة تحتوي طلابًا</div>'; return; }

    var tabsHtml =
      '<div class="tp-rec-tabs">' +
        '<button class="tp-rec-tab ' + (state.tab === "review" ? "is-active" : "") + '" data-tab="review">المراجعة</button>' +
        '<button class="tp-rec-tab ' + (state.tab === "student" ? "is-active" : "") + '" data-tab="student">إنجاز الطالب</button>' +
      '</div>';

    var studentPicker =
      '<select class="tp-rec-student" id="tp-rec-student">' +
        studs.map(function (s) { return '<option value="' + s.id + '" ' + (s.id === state.selectedStudent ? "selected" : "") + '>' + s.name + '</option>'; }).join("") +
      '</select>';

    var head = '<div class="tp-rec-head">' + tabsHtml + studentPicker + '</div>';

    var body = state.tab === "review" ? reviewTabHtml(stud) : studentTabHtml(stud);
    recCard.innerHTML = head + body;

    // ربط الأحداث
    recCard.querySelectorAll(".tp-rec-tab").forEach(function (t) {
      t.addEventListener("click", function () { state.tab = t.getAttribute("data-tab"); renderRecCard(); });
    });
    var sp = document.getElementById("tp-rec-student");
    if (sp) sp.addEventListener("change", function () { state.selectedStudent = sp.value; renderRecCard(); });
    bindReviewActions(stud);
  }

  // تبويب المراجعة: أزرار الإضافة + قائمة المقررات المسجّلة اليوم
  function reviewTabHtml(stud) {
    var recs = recordsFor(state.circleName, "day", stud.id);
    var pills = recs.map(function (r) { return recordPill(r); }).join("");
    return '<div class="tp-rec-actions">' +
             '<button class="tp-addbtn" id="tp-add-record" title="تسجيل مقرر جديد">+</button>' +
             '<button class="tp-gearbtn" id="tp-att-toggle" title="الحضور">' + attGearSvg() + '</button>' +
           '</div>' +
           '<div class="tp-att-row" id="tp-att-row" hidden>' + attRowHtml(stud) + '</div>' +
           '<div class="tp-rec-list">' + (pills || '<div class="tp-empty tp-empty--sm">لا توجد مقررات مسجّلة اليوم</div>') + '</div>';
  }

  function recordPill(r) {
    var parts = r.items.map(function (it) {
      var s = surah(it.surah);
      return '<span class="rec-seg">' + (s ? s.name : "") + ' <b>' + it.fromAyah + (it.toAyah !== it.fromAyah ? '<span class="rec-dash">-</span>' + it.toAyah : '') + '</b></span>';
    }).join('');
    var val = r.metric === "lines" ? (r.lines + " سطر") : (r.awjah + " وجه");
    return '<div class="rec-pill" data-rec="' + r.id + '">' +
             '<button class="rec-del" data-del="' + r.id + '" title="حذف">✕</button>' +
             '<span class="rec-type rec-type--' + r.type + '">' + TYPES[r.type].ar + '</span>' +
             '<span class="rec-body">' + parts + '</span>' +
             '<span class="rec-count">' + val + '</span>' +
           '</div>';
  }

  function attRowHtml(stud) {
    var cur = getAtt(stud.id, todayStr());
    return '<span class="att-row__label">الحضور:</span>' +
      Object.keys(ATT).map(function (k) {
        return '<button class="att-pick ' + ATT[k].c + ' ' + (cur === k ? "is-on" : "") + '" data-att="' + k + '" title="' + ATT[k].label + '">' + ATT[k].l + '</button>';
      }).join("") +
      '<button class="att-pick att-pick--clear ' + (!cur ? "is-on" : "") + '" data-att="" title="مسح">✕</button>';
  }

  function bindReviewActions(stud) {
    var add = document.getElementById("tp-add-record");
    if (add) add.addEventListener("click", function () { openRegister(stud); });
    var attT = document.getElementById("tp-att-toggle");
    var attRow = document.getElementById("tp-att-row");
    if (attT && attRow) attT.addEventListener("click", function () { attRow.hidden = !attRow.hidden; });
    if (attRow) attRow.querySelectorAll(".att-pick").forEach(function (b) {
      b.addEventListener("click", function () {
        setAtt(stud.id, todayStr(), b.getAttribute("data-att"));
        renderRecCard();
        document.getElementById("tp-att-row").hidden = false;
      });
    });
    recCard.querySelectorAll("[data-del]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-del");
        saveRecords(records().filter(function (r) { return String(r.id) !== id; }));
        toast("تم حذف المقرر بنجاح");
        renderRecCard(); renderStudentCards();
      });
    });
  }

  // تبويب إنجاز الطالب: ملخّص أوجه الطالب عبر الفترات
  function studentTabHtml(stud) {
    function sum(period, type) {
      return recordsFor(state.circleName, period, stud.id).filter(function (r) { return r.type === type; })
        .reduce(function (a, r) { return a + (type === "lesson" ? r.lines : r.awjah); }, 0);
    }
    function row(label, type, unit) {
      return '<tr><td>' + label + '</td>' +
        '<td>' + sum("day", type) + '</td>' +
        '<td>' + sum("week", type) + '</td>' +
        '<td>' + sum("cumulative", type) + '</td>' +
        '<td>' + unit + '</td></tr>';
    }
    return '<div class="tp-stud-summary">' +
      '<table class="tp-stud-tbl"><thead><tr><th>النوع</th><th>اليوم</th><th>الأسبوع</th><th>التراكمي</th><th>الوحدة</th></tr></thead>' +
      '<tbody>' + row("المراجعة", "review", "وجه") + row("التثبيت", "tasbeet", "وجه") + row("الحفظ", "lesson", "سطر") + '</tbody></table></div>';
  }

  /* ============================================================
     نافذة تسجيل مقرر: نوع → اختيار السورة (من/الى) → اختيار الآية بالوجه
     ============================================================ */
  var reg = {
    stud: null, type: "review",
    from: null, // {surah, ayah}
    to: null,   // {surah, ayah}
  };
  var modalRoot = document.getElementById("tp-modal-root");

  function openRegister(stud) {
    reg.stud = stud; reg.type = "review"; reg.from = null; reg.to = null;
    renderRegister();
  }

  function renderRegister() {
    var typeBtns = Object.keys(TYPES).map(function (k) {
      return '<button class="reg-type ' + (reg.type === k ? "is-active" : "") + '" data-type="' + k + '">' + TYPES[k].ar + '</button>';
    }).join("");

    var fromTxt = reg.from ? (surah(reg.from.surah).name + " • آية " + reg.from.ayah) : "لم تُحدَّد";
    var toTxt = reg.to ? (surah(reg.to.surah).name + " • آية " + reg.to.ayah) : "لم تُحدَّد";
    var canSave = reg.from && reg.to;
    var awj = canSave ? awjah(reg.from.surah, reg.from.ayah, reg.to.surah, reg.to.ayah) : 0;

    var grid = SURAHS.map(function (s) {
      var isFrom = reg.from && reg.from.surah === s.n;
      var isTo = reg.to && reg.to.surah === s.n;
      return '<div class="surah-chip ' + (isFrom ? "is-from" : "") + ' ' + (isTo ? "is-to" : "") + '" data-surah="' + s.n + '">' +
               '<button class="chip-side chip-from" data-side="from" data-surah="' + s.n + '">من</button>' +
               '<span class="chip-name">' + s.name + '</span>' +
               '<button class="chip-side chip-to" data-side="to" data-surah="' + s.n + '">الى</button>' +
             '</div>';
    }).join("");

    var html =
      '<div class="tp-modal-overlay" id="reg-overlay">' +
        '<div class="tp-modal reg-modal">' +
          '<div class="reg-head">' +
            '<div class="reg-title">تسجيل مقرر — <b>' + reg.stud.name + '</b></div>' +
            '<button class="reg-close" id="reg-close">✕</button>' +
          '</div>' +
          '<div class="reg-types">' + typeBtns + '</div>' +
          '<div class="reg-range">' +
            '<div class="reg-range__item"><span class="reg-range__lbl">من</span><span class="reg-range__val" id="reg-from-val">' + fromTxt + '</span></div>' +
            '<div class="reg-range__arrow">←</div>' +
            '<div class="reg-range__item"><span class="reg-range__lbl">الى</span><span class="reg-range__val" id="reg-to-val">' + toTxt + '</span></div>' +
            '<div class="reg-range__awj">' + (canSave ? ("الأوجه: " + awj) : "") + '</div>' +
          '</div>' +
          '<div class="reg-hint">مرِّر على السورة ثم اضغط «من» لتحديد البداية أو «الى» لتحديد النهاية.</div>' +
          '<div class="surah-grid">' + grid + '</div>' +
          '<div class="reg-foot">' +
            '<button class="btn-pill btn-teal ' + (canSave ? "" : "is-disabled") + '" id="reg-save">حفظ المقرر</button>' +
            '<button class="btn-pill btn-dk-outline" id="reg-cancel">إلغاء</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    modalRoot.innerHTML = html;

    // أحداث
    document.getElementById("reg-close").onclick = closeModal;
    document.getElementById("reg-cancel").onclick = closeModal;
    document.getElementById("reg-overlay").addEventListener("click", function (e) { if (e.target.id === "reg-overlay") closeModal(); });
    modalRoot.querySelectorAll(".reg-type").forEach(function (b) {
      b.onclick = function () { reg.type = b.getAttribute("data-type"); renderRegister(); };
    });
    modalRoot.querySelectorAll(".chip-side").forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        openAyahPicker(parseInt(b.getAttribute("data-surah"), 10), b.getAttribute("data-side"));
      };
    });
    var save = document.getElementById("reg-save");
    if (save) save.onclick = function () {
      if (!reg.from || !reg.to) { toast("حدِّد البداية والنهاية أولًا"); return; }
      commitRecord();
    };
  }

  /* نافذة اختيار الآية (مجمّعة حسب الوجه) */
  function openAyahPicker(n, side) {
    var s = surah(n); if (!s) return;
    var title = side === "from" ? "تحديد البداية" : "تحديد النهاية";
    var current = side === "from" ? reg.from : reg.to;
    var curAyah = (current && current.surah === n) ? current.ayah : null;

    var rows = s.pages.map(function (pg) {
      var cells = "";
      for (var a = pg[0]; a <= pg[1]; a++) {
        cells += '<button class="ayah-cell ' + (curAyah === a ? "is-sel" : "") + '" data-ayah="' + a + '">' + a + '</button>';
      }
      return '<div class="ayah-row">' + cells + '</div>';
    }).join('<div class="ayah-sep"></div>');

    var html =
      '<div class="tp-modal-overlay" id="ayah-overlay">' +
        '<div class="tp-modal ayah-modal">' +
          '<div class="ayah-head"><span class="ayah-title">سورة ' + s.name + '</span>' +
            '<span class="ayah-sub">' + title + '</span>' +
            '<button class="ayah-close" id="ayah-close">✕</button></div>' +
          '<div class="ayah-scroll">' + rows + '</div>' +
        '</div>' +
      '</div>';
    var layer = document.createElement("div");
    layer.id = "ayah-layer";
    layer.innerHTML = html;
    modalRoot.appendChild(layer);

    document.getElementById("ayah-close").onclick = removeAyahLayer;
    document.getElementById("ayah-overlay").addEventListener("click", function (e) { if (e.target.id === "ayah-overlay") removeAyahLayer(); });
    layer.querySelectorAll(".ayah-cell").forEach(function (c) {
      c.onclick = function () {
        var a = parseInt(c.getAttribute("data-ayah"), 10);
        if (side === "from") { reg.from = { surah: n, ayah: a }; if (!reg.to) reg.to = { surah: n, ayah: s.ayat >= a ? a : a }; }
        else { reg.to = { surah: n, ayah: a }; }
        removeAyahLayer();
        renderRegister();
      };
    });
  }
  function removeAyahLayer() { var l = document.getElementById("ayah-layer"); if (l) l.remove(); }
  function closeModal() { modalRoot.innerHTML = ""; }

  function commitRecord() {
    var metric = TYPES[reg.type].metric;
    var awj = awjah(reg.from.surah, reg.from.ayah, reg.to.surah, reg.to.ayah);
    var rec = {
      id: Date.now(),
      studentId: reg.stud.id, circle: state.circleName, teacherId: teacherId,
      date: todayStr(), type: reg.type, metric: metric,
      items: [{ surah: reg.from.surah, fromAyah: reg.from.ayah, toAyah: reg.from.surah === reg.to.surah ? reg.to.ayah : surah(reg.from.surah).ayat }],
      awjah: metric === "lines" ? 0 : awj,
      lines: metric === "lines" ? awj * 15 : 0,
    };
    // إن امتدّ عبر أكثر من سورة، سجّل السور الكاملة الوسطى + جزء النهاية
    if (reg.from.surah !== reg.to.surah) {
      rec.items = [];
      for (var nn = reg.from.surah; nn <= reg.to.surah; nn++) {
        var f = nn === reg.from.surah ? reg.from.ayah : 1;
        var t = nn === reg.to.surah ? reg.to.ayah : surah(nn).ayat;
        rec.items.push({ surah: nn, fromAyah: f, toAyah: t });
      }
    }
    var all = records(); all.push(rec); saveRecords(all);
    toast("تم تسجيل المقرر بنجاح");
    closeModal();
    renderRecCard(); renderStudentCards();
  }

  /* ============================================================
     صفحة الإنجاز التفصيلية (اليوم/الأسبوع/التراكمي)
     ============================================================ */
  function openAchievement(period) {
    var titleMap = { day: "إنجاز اليوم", week: "إنجاز الأسبوع", cumulative: "الإنجاز التراكمي" };
    var range = periodRange(period);
    var recs = records().filter(function (r) { return r.circle === state.circleName && r.date >= range.from && r.date <= range.to; });
    var studs = studentsOfCircle(state.circleName);

    function sumType(type) { return recs.filter(function (r) { return r.type === type; }).reduce(function (a, r) { return a + (type === "lesson" ? r.lines : r.awjah); }, 0); }
    function goalType(gk) { return studs.reduce(function (a, s) { var g = parseFloat((s[gk] && s[gk][0]) || "0"); return a + (isNaN(g) ? 0 : g); }, 0); }

    var review = sumType("review"), tasbeet = sumType("tasbeet"), lesson = sumType("lesson");
    var gReview = goalType("gReview"), gTasbeet = goalType("gTasbeet"), gHefz = goalType("gHefz");
    var studentsWithRecords = studs.filter(function (s) { return recs.some(function (r) { return r.studentId === s.id; }); }).length;

    function pct(done, goal) { if (!goal) return done ? "100.0" : "0.0"; return (Math.round((done / goal) * 1000) / 10).toFixed(1); }
    function statCard(label, done, goal, color) {
      return '<div class="ach-stat"><div class="ach-stat__pct" style="color:' + color + '">' + pct(done, goal) + '%</div>' +
        '<div class="ach-stat__meta"><div class="ach-stat__label">' + label + '</div><div class="ach-stat__num">' + done.toFixed(1) + ' / ' + goal.toFixed(1) + '</div></div></div>';
    }

    var studCards = studs.map(function (s) {
      var sr = recs.filter(function (r) { return r.studentId === s.id; });
      if (!sr.length) return "";
      return sr.map(function (r) {
        var range2 = r.items.map(function (it) { var su = surah(it.surah); return su.name + " " + it.fromAyah + (it.toAyah !== it.fromAyah ? "-" + it.toAyah : ""); }).join(" ، ");
        var g = parseFloat((s.gReview && s.gReview[0]) || "0") || (r.awjah || r.lines);
        var done = r.metric === "lines" ? r.lines : r.awjah;
        var att = getAtt(s.id, r.date);
        return '<div class="ach-card"><div class="ach-card__head"><span class="ach-card__name">' + s.name + '</span>' +
          (att ? '<span class="ach-card__att ' + ATT[att].c + '">' + ATT[att].label + '</span>' : '') + '</div>' +
          '<div class="ach-card__type">' + TYPES[r.type].ar + '</div>' +
          '<div class="ach-card__range">' + range2 + '</div>' +
          '<div class="ach-card__nums">' + (r.metric === "lines" ? "الأسطر" : "الأوجة") + ': ' + g + ' / ' + done + '</div>' +
          '<div class="ach-card__pct">' + pct(done, g) + '%</div></div>';
      }).join("");
    }).join("");

    var html =
      '<div class="ach-top">' +
        '<div class="ach-top__title">' + titleMap[period] + ' <span class="ach-top__date">' + (period === "cumulative" ? "" : fmtDateAr(range.to)) + '</span></div>' +
        '<button class="btn-pill btn-dk" id="ach-back">رجوع</button>' +
      '</div>' +
      '<div class="ach-search"><input type="text" placeholder="البحث باسم الطالب" id="ach-search-input" /><span class="ach-search__date">' + fmtDateAr(range.to) + '</span></div>' +
      '<div class="ach-stats">' +
        statCard("أوجه المراجعة", review, gReview, "#d78b2f") +
        statCard("أوجه التثبيت", tasbeet, gTasbeet, "#5aa0b2") +
        statCard("عدد الطلاب", studentsWithRecords, studs.length, "#d0553f") +
        statCard("أسطر الحفظ", lesson, gHefz, "#6bbf6b") +
      '</div>' +
      '<div class="ach-cards" id="ach-cards">' + (studCards || '<div class="tp-empty">لا يوجد إنجاز في هذه الفترة</div>') + '</div>';

    var view = document.getElementById("tview-ach");
    view.innerHTML = html;
    document.querySelectorAll(".content__body .view").forEach(function (s) { s.hidden = (s.id !== "tview-ach"); });
    document.getElementById("ach-back").onclick = function () {
      periodTabs.forEach(function (x) { x.classList.remove("is-active"); });
      showView("home"); renderHome();
    };
    var si = document.getElementById("ach-search-input");
    if (si) si.addEventListener("input", function () {
      var q = si.value.trim();
      document.querySelectorAll("#ach-cards .ach-card").forEach(function (c) {
        var nm = c.querySelector(".ach-card__name").textContent;
        c.style.display = (!q || nm.indexOf(q) >= 0) ? "" : "none";
      });
    });
  }

  /* ============================================================
     صفحة الحلقات
     ============================================================ */
  function renderCircles() {
    var body = document.getElementById("tp-circles-body");
    if (!body) return;
    var cs = myCircles();
    if (!cs.length) { body.innerHTML = '<tr><td colspan="4" class="tbl-empty">لا توجد حلقات</td></tr>'; return; }
    body.innerHTML = cs.map(function (c, i) {
      var count = studentsOfCircle(c.name).length;
      return '<tr><td class="col-idx">' + (i + 1) + '</td><td class="col-name"><span class="q-name">' + c.name + '</span></td><td>' + count + '</td>' +
        '<td><button class="icon-btn tp-view-circle" data-circle="' + c.name + '" title="عرض"><svg viewBox="0 0 24 24" style="fill:none;stroke:#5b8a9c;stroke-width:1.6"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button></td></tr>';
    }).join("");
    body.querySelectorAll(".tp-view-circle").forEach(function (b) {
      b.addEventListener("click", function () {
        state.circleName = b.getAttribute("data-circle");
        showView("home"); renderHome();
      });
    });
  }

  /* ============================================================
     صفحة نتائج الاختبارات
     ============================================================ */
  function renderResults() {
    var wrap = document.getElementById("tp-results-list");
    if (!wrap) return;
    var studs = readLS(LS.students);
    var cert = '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="14" height="16" rx="1.5"/><path d="M7 7h8M7 10h8M7 13h5"/><circle cx="16" cy="18" r="3"/><path d="M14.5 20.5L14 23l2-1 2 1-.5-2.5"/></svg>';
    var exams = readLS("manar.demo.exams");
    if (!studs.length) { wrap.innerHTML = '<div class="tp-empty">لا يوجد طلاب</div>'; return; }
    wrap.innerHTML = studs.map(function (s) {
      var res = (s.results || []);
      var cards = res.length ? res.map(function (c) {
        return '<div class="result-card"><div class="result-card__icon">' + cert + '</div>' +
          '<div class="result-card__body"><div class="rc-test">' + (c.exam || "اختبار") + '</div>' +
          '<div class="rc-pass">' + (c.grade || "") + '</div><div class="rc-comm">' + (c.by || "") + '</div><div class="rc-comm">' + (c.date || "") + '</div></div></div>';
      }).join("") : '<div class="tp-empty tp-empty--sm">لا توجد نتائج مسجّلة</div>';
      return '<div class="result-item"><div class="result-item__title">' + s.name + '</div><div class="tp-results">' + cards + '</div></div>';
    }).join("");
  }

  /* ============================================================
     تنبيه (Toast)
     ============================================================ */
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById("tp-toast");
    if (!t) { t = document.createElement("div"); t.id = "tp-toast"; t.className = "tp-toast"; document.body.appendChild(t); }
    t.innerHTML = '<span class="tp-toast__icon">✓</span><span>' + msg + '</span>';
    t.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-show"); }, 2600);
  }

  /* أيقونات */
  function attGearSvg() { return '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>'; }

  /* ============================================================
     تسجيل تحضير جماعي + أزرار الترشيح
     ============================================================ */
  function openGroupAttendance() {
    var studs = studentsOfCircle(state.circleName);
    if (!studs.length) { toast("لا يوجد طلاب في هذه الحلقة"); return; }
    var date = todayStr();
    var rows = studs.map(function (s) {
      var cur = getAtt(s.id, date);
      var letters = Object.keys(ATT).map(function (k) {
        return '<button class="att-pick ' + ATT[k].c + ' ' + (cur === k ? "is-on" : "") + '" data-sid="' + s.id + '" data-att="' + k + '" title="' + ATT[k].label + '">' + ATT[k].l + '</button>';
      }).join("");
      return '<div class="gatt-row"><span class="gatt-name">' + s.name + '</span><span class="gatt-letters">' + letters +
        '<button class="att-pick att-pick--clear ' + (!cur ? "is-on" : "") + '" data-sid="' + s.id + '" data-att="">✕</button></span></div>';
    }).join("");
    var html =
      '<div class="tp-modal-overlay" id="gatt-overlay"><div class="tp-modal gatt-modal">' +
        '<div class="reg-head"><div class="reg-title">تسجيل تحضير جماعي — <b>' + state.circleName + '</b></div><button class="reg-close" id="gatt-close">✕</button></div>' +
        '<div class="gatt-quick"><span>تعيين الكل:</span>' +
          Object.keys(ATT).map(function (k) { return '<button class="att-pick ' + ATT[k].c + '" data-all="' + k + '" title="' + ATT[k].label + '">' + ATT[k].l + '</button>'; }).join("") +
        '</div>' +
        '<div class="gatt-list">' + rows + '</div>' +
        '<div class="reg-foot"><button class="btn-pill btn-teal" id="gatt-done">تم</button></div>' +
      '</div></div>';
    modalRoot.innerHTML = html;
    document.getElementById("gatt-close").onclick = closeModal;
    document.getElementById("gatt-done").onclick = function () { closeModal(); renderStudentCards(); toast("تم حفظ التحضير الجماعي"); };
    document.getElementById("gatt-overlay").addEventListener("click", function (e) { if (e.target.id === "gatt-overlay") { closeModal(); renderStudentCards(); } });
    modalRoot.querySelectorAll("[data-sid]").forEach(function (b) {
      b.onclick = function () { setAtt(b.getAttribute("data-sid"), date, b.getAttribute("data-att")); openGroupAttendance(); };
    });
    modalRoot.querySelectorAll("[data-all]").forEach(function (b) {
      b.onclick = function () { var v = b.getAttribute("data-all"); studs.forEach(function (s) { setAtt(s.id, date, v); }); openGroupAttendance(); };
    });
  }
  var gAtt = document.getElementById("tp-group-att");
  if (gAtt) gAtt.addEventListener("click", openGroupAttendance);

  document.querySelectorAll("#tview-home .btn-dk-outline").forEach(function (b) {
    b.addEventListener("click", function () { toast("سيتم تفعيل «" + b.textContent.trim() + "» عند فتح باب الترشيح"); });
  });

  /* ============================================================
     الإقلاع
     ============================================================ */
  renderHome();
})();
