/* ============================================================
   الإختبارات الفصلية — منصة حلقات المنار (توضيحي)
   ============================================================ */
(function () {
  "use strict";
  var LS_KEY = "manar.demo.exams";
  var SEED = [];
  var TEACHERS = [];

  function load() { try { var r = localStorage.getItem(LS_KEY); if (r) return JSON.parse(r); } catch (e) {} localStorage.setItem(LS_KEY, JSON.stringify(SEED)); return SEED.slice(); }
  function save(l) { localStorage.setItem(LS_KEY, JSON.stringify(l)); }

  if (!document.getElementById("view-exams")) return;
  var tbody = document.getElementById("exams-tbody");
  var listWrap = document.getElementById("exams-list");
  var formWrap = document.getElementById("exams-form");
  var cache = [];

  var IC = {
    del: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M16.5 3.5l4 4L9 19l-4.5 1 1-4.5z"/><path d="M14 6l4 4"/></svg>',
    person: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0"/></svg>',
    box: '<svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="14" rx="2"/><path d="M4 10h16M9 6V4h6v2"/></svg>'
  };

  function render(rows) {
    tbody.innerHTML = "";
    rows.forEach(function (e, i) {
      var title = '<span class="exam-title">' + e.title + '</span>' + (e.active ? '<span class="exam-status">نشطة</span>' : "");
      var tr = document.createElement("tr");
      tr.innerHTML =
        '<td class="col-idx">' + (i + 1) + '</td>' +
        '<td class="col-name">' + title + '</td>' +
        '<td>' + e.criterion + '</td>' +
        '<td>' + e.group + '</td>' +
        '<td>' + e.teachers + '</td>' +
        '<td>' + e.students + '</td>' +
        '<td>' + e.start + '</td>' +
        '<td>' + e.end + '</td>' +
        '<td><span class="actions">' +
          '<button class="icon-btn icon-box" title="نسخ">' + IC.box + '</button>' +
          '<button class="icon-btn icon-person" title="المعلمون">' + IC.person + '</button>' +
          '<button class="icon-btn icon-edit" title="تعديل" data-ex-edit="' + e.id + '">' + IC.edit + '</button>' +
          '<button class="icon-btn icon-del" title="حذف" data-ex-del="' + e.id + '">' + IC.del + '</button>' +
        '</span></td>';
      tbody.appendChild(tr);
    });
  }
  function refresh() { cache = load(); render(cache); }

  function fillTeachers(id) {
    var el = document.getElementById(id); if (!el) return;
    el.innerHTML = TEACHERS.map(function (t) { return '<option value="' + t + '">' + t + '</option>'; }).join("");
  }

  function showForm() {
    fillTeachers("ex-nominees"); fillTeachers("ex-examiners");
    listWrap.hidden = true; formWrap.hidden = false; window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function hideForm() { formWrap.hidden = true; listWrap.hidden = false; refresh(); }

  document.getElementById("btn-add-exam").addEventListener("click", showForm);
  document.getElementById("ex-cancel").addEventListener("click", hideForm);
  document.getElementById("ex-submit").addEventListener("click", function () {
    var inp = document.querySelector("#exams-form input[type=text]");
    var title = inp ? inp.value.trim() : "";
    if (title) { var l = load(); l.push({ id: Date.now(), title: title, active: false, criterion: "المعيار الأساسي", group: "الافتراضي", teachers: 0, students: "-", start: "-", end: "-" }); save(l); }
    hideForm();
  });

  tbody.addEventListener("click", function (ev) {
    var dl = ev.target.closest("[data-ex-del]");
    if (dl) {
      var id = dl.getAttribute("data-ex-del");
      var e = cache.find(function (x) { return String(x.id) === id; });
      if (e && confirm('حذف "' + e.title + '"؟')) { save(load().filter(function (x) { return String(x.id) !== id; })); refresh(); }
    }
  });

  refresh();
})();
