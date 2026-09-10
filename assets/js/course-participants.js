/* ============================================================
   إدارة المشاركين في الدورة (المعلمون / الطلاب) — نقل بعمودين
   • فتح تفاصيل الدورة من جدول الدورات (أيقونة المعلمين/الطلاب).
   • "المشاركون في دورة X" (يمين) ↔ "جميع المعلمين/الطلاب" (يسار).
   • مصدر قابل للتبديل (جميع / دورات سابقة)، وللطلاب: الحلقات + المرحلة.
   • إضافة مجموعة كاملة برسالة تأكيد.
   • الربط: المعلم لا يتحكم بالحلقة والطالب لا يظهر لمعلمه إلا بعد إضافة المدير.
   ============================================================ */
(function () {
  "use strict";
  var view = document.getElementById("view-courses");
  if (!view || !window.KHLEL_COURSES) return;

  var LS = {
    students: "manar.demo.students", circles: "manar.demo.circles",
    teachers: "manar.demo.teachers2", courseT: "manar.demo.courseTeachers",
    courseS: "manar.demo.courseStudents",
  };
  var STAGES = ["روضه", "تمهيدي", "أول ابتدائي", "ثاني ابتدائي", "ثالث ابتدائي", "رابع ابتدائي",
    "خامس ابتدائي", "سادس ابتدائي", "أول متوسط", "ثاني متوسط", "ثالث متوسط",
    "أول ثانوي", "ثاني ثانوي", "ثالث ثانوي", "جامعي", "موظفين", "أمهات"];

  function rd(k, d) { try { var r = localStorage.getItem(k); return r ? JSON.parse(r) : d; } catch (e) { return d; } }
  function wr(k, v) { localStorage.setItem(k, JSON.stringify(v)); }

  /* بذرة معلمين إن لزم */
  function seedTeachers() {
    var t = rd(LS.teachers, null);
    if (t && t.length) return t;
    t = ["محمد قاري عبد الملك", "عبد العزيز محفوظ عاسل", "عمران محمد القرشي", "لجنة الاختبار المنار",
      "سليمان محمد سليمان", "زكريا حسين محمد", "عمران سيد سيد", "عبد الرحمن محمد عبد المولى",
      "علي حسن الحسين", "سعود عبد الجليل صاحبي"].map(function (n, i) { return { id: "t" + (i + 1), name: n }; });
    wr(LS.teachers, t); return t;
  }
  function allTeachers() { return seedTeachers(); }
  function allStudents() { return rd(LS.students, []); }
  function allCircles() { return rd(LS.circles, []); }
  function courseTeachers() { return rd(LS.courseT, {}); }
  function courseStudents() { return rd(LS.courseS, {}); }
  function prevCourses(exceptId) {
    return (window.__COURSES_CACHE || []).filter(function (c) { return String(c.id) !== String(exceptId); });
  }

  /* حاوية التفاصيل (تُحقن بعد قائمة الدورات) */
  var host = document.createElement("div");
  host.id = "course-detail"; host.hidden = true;
  var listWrap = document.getElementById("course-list");
  (listWrap ? listWrap.parentNode : view).appendChild(host);

  var IC_PERSON = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0"/></svg>';
  var IC_STUD = '<svg viewBox="0 0 24 24"><path d="M3 8l9-4 9 4-9 4z"/><path d="M7 10.5V15c0 1.5 2.7 3 5 3s5-1.5 5-3v-4.5"/></svg>';

  /* حقن أيقونات فتح المشاركين في صف كل دورة */
  function injectRowButtons() {
    var tb = document.getElementById("courses-tbody"); if (!tb) return;
    tb.querySelectorAll("tr").forEach(function (tr) {
      if (tr.querySelector(".cp-open")) return;
      var actionsCell = tr.querySelector("td:last-child .actions4") || tr.querySelector("td:last-child");
      if (!actionsCell) return;
      var titleEl = tr.querySelector(".course-title"); if (!titleEl) return;
      var title = titleEl.textContent.trim();
      var idCell = tr.querySelector(".col-idx"); var id = idCell ? idCell.textContent.trim() : title;
      // زر الطلاب + زر المعلمين
      var bT = document.createElement("button");
      bT.className = "icon-btn icon-person cp-open"; bT.title = "المعلمون المسجلون"; bT.innerHTML = IC_PERSON;
      bT.onclick = function (e) { e.stopPropagation(); openDetail({ id: id, title: title }, "teacher"); };
      var bS = document.createElement("button");
      bS.className = "icon-btn cp-open"; bS.title = "الطلاب المسجلون"; bS.innerHTML = IC_STUD;
      bS.onclick = function (e) { e.stopPropagation(); openDetail({ id: id, title: title }, "student"); };
      // استبدل زر المعلمين الجامد الموجود إن وُجد
      var oldPerson = actionsCell.querySelector('.icon-person:not(.cp-open)');
      if (oldPerson) oldPerson.replaceWith(bT); else actionsCell.appendChild(bT);
      actionsCell.appendChild(bS);
    });
  }
  // راقب تحديث الجدول
  var mo = new MutationObserver(function () { injectRowButtons(); });
  var tbEl = document.getElementById("courses-tbody"); if (tbEl) { mo.observe(tbEl, { childList: true }); injectRowButtons(); }

  /* حالة اللوحة */
  var st = { course: null, kind: "teacher", source: "all", srcCourseId: null, circles: [], stages: [], q: "" };

  function openDetail(course, kind) {
    st.course = course; st.kind = kind; st.source = "all"; st.srcCourseId = null; st.circles = []; st.stages = []; st.q = "";
    if (listWrap) listWrap.hidden = true;
    var f = document.getElementById("course-form"); if (f) f.hidden = true;
    host.hidden = false;
    renderDetail();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function closeDetail() {
    host.hidden = true; if (listWrap) listWrap.hidden = false;
    if (window.KHLEL_COURSES) KHLEL_COURSES.list().then(function (r) { window.__COURSES_CACHE = r; });
  }

  /* المشاركون الحاليون */
  function participants() {
    var map = st.kind === "teacher" ? courseTeachers() : courseStudents();
    return map[st.course.id] || [];
  }
  function setParticipants(ids) {
    if (st.kind === "teacher") { var m = courseTeachers(); m[st.course.id] = ids; wr(LS.courseT, m); }
    else { var m2 = courseStudents(); m2[st.course.id] = ids; wr(LS.courseS, m2); }
  }

  /* عناصر المصدر (العمود الأيسر) بعد استبعاد المشاركين */
  function sourcePool() {
    var partSet = {}; participants().forEach(function (id) { partSet[id] = 1; });
    var pool;
    if (st.kind === "teacher") {
      if (st.source === "all") pool = allTeachers();
      else { var ct = courseTeachers()[st.srcCourseId] || []; var byId = {}; allTeachers().forEach(function (t) { byId[t.id] = t; }); pool = ct.map(function (id) { return byId[id]; }).filter(Boolean); }
    } else {
      var studs = allStudents();
      if (st.source === "course") { var cs = courseStudents()[st.srcCourseId] || []; var sSet = {}; cs.forEach(function (id) { sSet[id] = 1; }); pool = studs.filter(function (s) { return sSet[String(s.id)]; }); }
      else pool = studs.slice();
      // فلاتر الحلقات والمرحلة
      if (st.circles.length) pool = pool.filter(function (s) { return st.circles.indexOf(s.circle) >= 0; });
      if (st.stages.length) pool = pool.filter(function (s) { return st.stages.indexOf(s.stage) >= 0; });
    }
    pool = pool.filter(function (x) { return x && !partSet[String(x.id)]; });
    if (st.q) pool = pool.filter(function (x) { return x.name.indexOf(st.q) >= 0; });
    return pool;
  }
  function participantObjs() {
    var byId = {}; (st.kind === "teacher" ? allTeachers() : allStudents()).forEach(function (x) { byId[String(x.id)] = x; });
    return participants().map(function (id) { return byId[String(id)] || { id: id, name: "(غير معروف)" }; });
  }

  /* ============ عرض اللوحة ============ */
  function renderDetail() {
    var isT = st.kind === "teacher";
    var noun = isT ? "معلمين" : "طلاب";
    var allLabel = isT ? "جميع المعلمين" : "جميع الدورات";
    var srcTitle = st.source === "all" ? (isT ? "جميع المعلمون" : "جميع الطلاب")
      : ("دورة " + (courseTitleById(st.srcCourseId) || ""));
    var partTitle = (isT ? "المعلمون المشاركون في دورة " : "الطلاب المشاركون في دورة ");

    // أدوات الفلترة
    var srcDropdown =
      '<div class="cp-select" id="cp-src"><button class="cp-select__btn" id="cp-src-btn"><span>' +
        (st.source === "all" ? allLabel : (courseTitleById(st.srcCourseId) || allLabel)) +
      '</span><span class="cp-car">▾</span></button><div class="cp-select__menu" id="cp-src-menu" hidden></div></div>';

    var studFilters = isT ? "" :
      '<div class="cp-select" id="cp-circles"><button class="cp-select__btn" id="cp-circles-btn"><span>الحلقات</span><span class="cp-car">▾</span></button><div class="cp-select__menu" id="cp-circles-menu" hidden></div></div>' +
      '<div class="cp-select" id="cp-stages"><button class="cp-select__btn" id="cp-stages-btn"><span>المرحلة الدراسية</span><span class="cp-car">▾</span></button><div class="cp-select__menu" id="cp-stages-menu" hidden></div></div>';

    host.innerHTML =
      '<div class="cp-head">' +
        '<button class="btn-pill btn-dk" id="cp-back">رجوع</button>' +
        '<h2 class="cp-title">إضافة ' + noun + ' إلى <span class="cp-course">' + st.course.title + '</span></h2>' +
      '</div>' +
      '<div class="cp-toolbar">' + studFilters + srcDropdown +
        '<div class="cp-search"><button class="btn-pill btn-dk-outline" id="cp-search-btn">بحث</button>' +
        '<input type="text" id="cp-search" placeholder="البحث" value="' + st.q + '" /></div>' +
      '</div>' +
      '<div class="cp-groupbtn-wrap"><button class="btn-pill btn-teal-soft" id="cp-add-group">إضافة مجموعة</button></div>' +
      '<div class="cp-cols">' +
        '<div class="cp-col"><h3 class="cp-col__title">' + srcTitle + '</h3><div class="cp-list" id="cp-src-list"></div></div>' +
        '<div class="cp-col"><h3 class="cp-col__title cp-col__title--part">' + partTitle + '<span class="cp-course2">' + st.course.title + '</span></h3><div class="cp-list" id="cp-part-list"></div></div>' +
      '</div>';

    // قوائم
    fillList("cp-src-list", sourcePool(), "add");
    fillList("cp-part-list", participantObjs(), "remove");

    document.getElementById("cp-back").onclick = closeDetail;
    document.getElementById("cp-add-group").onclick = addGroup;
    var sb = document.getElementById("cp-search-btn"); var si = document.getElementById("cp-search");
    function doSearch() { st.q = (si.value || "").trim(); fillList("cp-src-list", sourcePool(), "add"); }
    sb.onclick = doSearch; si.onkeyup = function (e) { if (e.key === "Enter") doSearch(); };
    bindSourceDropdown();
    if (!isT) { bindCirclesDropdown(); bindStagesDropdown(); }
  }

  function courseTitleById(id) {
    var c = (window.__COURSES_CACHE || []).filter(function (x) { return String(x.id) === String(id); })[0];
    return c ? c.title : "";
  }

  function fillList(id, arr, mode) {
    var box = document.getElementById(id); if (!box) return;
    if (!arr.length) { box.innerHTML = '<div class="cp-empty">لا يوجد</div>'; return; }
    box.innerHTML = arr.map(function (x) {
      var sub = (st.kind === "student" && x.circle) ? ' <span class="cp-sub">' + x.circle + '</span>' : "";
      return '<button class="cp-chip cp-chip--' + mode + '" data-id="' + x.id + '">' + x.name + sub + '</button>';
    }).join("");
    box.querySelectorAll(".cp-chip").forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute("data-id");
        var ids = participants().slice();
        if (mode === "add") { if (ids.indexOf(pid) < 0) ids.push(pid); }
        else { ids = ids.filter(function (i) { return String(i) !== String(pid); }); }
        setParticipants(ids);
        syncCounts();
        renderDetail();
      };
    });
  }

  /* إضافة مجموعة كاملة */
  function addGroup() {
    var pool = sourcePool();
    if (!pool.length) { toast("لا يوجد من يُضاف"); return; }
    var names = pool.map(function (x) { return x.name; });
    var msg = "إضافة " + pool.length + " " + (st.kind === "teacher" ? "معلمًا" : "طالبًا") + " إلى «" + st.course.title + "»؟\n\n" + names.join("، ");
    if (!confirm(msg)) return;
    var ids = participants().slice();
    pool.forEach(function (x) { if (ids.indexOf(String(x.id)) < 0) ids.push(String(x.id)); });
    setParticipants(ids); syncCounts(); renderDetail();
    toast("تمت إضافة " + pool.length + " " + (st.kind === "teacher" ? "معلمًا" : "طالبًا") + " بنجاح");
  }

  /* تحديث عدّادات جدول الدورات */
  function syncCounts() {
    var tCount = (courseTeachers()[st.course.id] || []).length;
    var sCount = (courseStudents()[st.course.id] || []).length;
    var tb = document.getElementById("courses-tbody"); if (!tb) return;
    tb.querySelectorAll("tr").forEach(function (tr) {
      var idc = tr.querySelector(".col-idx"); if (!idc || idc.textContent.trim() !== String(st.course.id)) return;
      var tds = tr.querySelectorAll("td");
      if (tds[2]) tds[2].textContent = sCount;
      if (tds[3]) tds[3].textContent = tCount;
    });
  }

  /* قوائم منسدلة */
  function toggleMenu(menu) { document.querySelectorAll(".cp-select__menu").forEach(function (m) { if (m !== menu) m.hidden = true; }); menu.hidden = !menu.hidden; }
  function bindSourceDropdown() {
    var btn = document.getElementById("cp-src-btn"), menu = document.getElementById("cp-src-menu");
    var isT = st.kind === "teacher";
    var items = [{ v: "all", t: isT ? "جميع المعلمين" : "جميع الدورات" }].concat(
      prevCourses(st.course.id).map(function (c) { return { v: "course:" + c.id, t: c.title }; }));
    menu.innerHTML = items.map(function (it) { return '<button class="cp-opt" data-v="' + it.v + '">' + it.t + '</button>'; }).join("");
    btn.onclick = function () { toggleMenu(menu); };
    menu.querySelectorAll(".cp-opt").forEach(function (o) {
      o.onclick = function () {
        var v = o.getAttribute("data-v");
        if (v === "all") { st.source = "all"; st.srcCourseId = null; }
        else { st.source = "course"; st.srcCourseId = v.split(":")[1]; }
        menu.hidden = true; renderDetail();
      };
    });
  }
  function bindCirclesDropdown() {
    var btn = document.getElementById("cp-circles-btn"), menu = document.getElementById("cp-circles-menu");
    var circles = allCircles();
    menu.innerHTML = '<div class="cp-menu-actions"><button class="cp-mini" data-all="1">الكل</button><button class="cp-mini" data-none="1">إلغاء الكل</button></div>' +
      circles.map(function (c) {
        var checked = st.circles.indexOf(c.name) >= 0 ? "checked" : "";
        return '<label class="cp-check"><input type="checkbox" ' + checked + ' data-circle="' + c.name + '"><span><b>' + c.name + '</b>' + (c.teacher ? ' <i>' + c.teacher + '</i>' : '') + '</span></label>';
      }).join("") || '<div class="cp-empty">لا توجد حلقات</div>';
    btn.onclick = function () { toggleMenu(menu); };
    menu.querySelectorAll("[data-circle]").forEach(function (ch) {
      ch.onchange = function () {
        var nm = ch.getAttribute("data-circle");
        if (ch.checked) { if (st.circles.indexOf(nm) < 0) st.circles.push(nm); }
        else st.circles = st.circles.filter(function (x) { return x !== nm; });
        updateSrcColOnly();
      };
    });
    var a = menu.querySelector("[data-all]"), n = menu.querySelector("[data-none]");
    if (a) a.onclick = function () { st.circles = circles.map(function (c) { return c.name; }); renderDetail(); openMenuAfter("cp-circles-menu"); };
    if (n) n.onclick = function () { st.circles = []; renderDetail(); openMenuAfter("cp-circles-menu"); };
  }
  function bindStagesDropdown() {
    var btn = document.getElementById("cp-stages-btn"), menu = document.getElementById("cp-stages-menu");
    menu.innerHTML = '<div class="cp-menu-actions"><button class="cp-mini" data-all="1">الكل</button><button class="cp-mini" data-none="1">إلغاء الكل</button></div>' +
      STAGES.map(function (s) {
        var checked = st.stages.indexOf(s) >= 0 ? "checked" : "";
        return '<label class="cp-check"><input type="checkbox" ' + checked + ' data-stage="' + s + '"><span>' + s + '</span></label>';
      }).join("");
    btn.onclick = function () { toggleMenu(menu); };
    menu.querySelectorAll("[data-stage]").forEach(function (ch) {
      ch.onchange = function () {
        var nm = ch.getAttribute("data-stage");
        if (ch.checked) { if (st.stages.indexOf(nm) < 0) st.stages.push(nm); }
        else st.stages = st.stages.filter(function (x) { return x !== nm; });
        updateSrcColOnly();
      };
    });
    var a = menu.querySelector("[data-all]"), n = menu.querySelector("[data-none]");
    if (a) a.onclick = function () { st.stages = STAGES.slice(); renderDetail(); openMenuAfter("cp-stages-menu"); };
    if (n) n.onclick = function () { st.stages = []; renderDetail(); openMenuAfter("cp-stages-menu"); };
  }
  function updateSrcColOnly() {
    fillList("cp-src-list", sourcePool(), "add");
    // حدّث عنوان العمود الأيسر إذا فُلتِر
    var t = document.querySelector(".cp-col .cp-col__title:not(.cp-col__title--part)");
    if (t) {
      if (st.circles.length) t.textContent = st.circles.join(" ، ");
      else if (st.stages.length) t.textContent = st.stages.join(" ، ");
      else t.textContent = st.source === "all" ? (st.kind === "teacher" ? "جميع المعلمون" : "جميع الطلاب") : ("دورة " + (courseTitleById(st.srcCourseId) || ""));
    }
  }
  function openMenuAfter(id) { var m = document.getElementById(id); if (m) m.hidden = false; }

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".cp-select")) document.querySelectorAll(".cp-select__menu").forEach(function (m) { m.hidden = true; });
  });

  /* Toast */
  var tt;
  function toast(msg) {
    var t = document.getElementById("cp-toast");
    if (!t) { t = document.createElement("div"); t.id = "cp-toast"; t.className = "tp-toast"; document.body.appendChild(t); }
    t.innerHTML = '<span class="tp-toast__icon">✓</span><span>' + msg + '</span>';
    t.classList.add("is-show"); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("is-show"); }, 3000);
  }

  // احفظ نسخة من الدورات للمصدر
  if (window.KHLEL_COURSES) KHLEL_COURSES.list().then(function (r) { window.__COURSES_CACHE = r; injectRowButtons(); });
})();
