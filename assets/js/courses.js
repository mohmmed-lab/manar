/* ============================================================
   واجهة صفحة الدورات الدراسية — منصة حلقات المنار
   ============================================================ */
(function () {
  "use strict";
  if (!document.getElementById("view-courses") || !window.KHLEL_COURSES) return;

  var tbody = document.getElementById("courses-tbody");
  var cache = [];

  var IC = {
    del:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    edit:'<svg viewBox="0 0 24 24"><path d="M16.5 3.5l4 4L9 19l-4.5 1 1-4.5z"/><path d="M14 6l4 4"/></svg>',
    person:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0"/></svg>',
    cal:'<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17"/><path d="M8 3v3M16 3v3"/></svg>'
  };

  function actions(c) {
    if (c.active) {
      return '<span class="actions4">' +
        '<button class="icon-btn icon-del" title="حذف" data-del="' + c.id + '">' + IC.del + '</button>' +
        '<button class="icon-btn icon-edit" title="تعديل" data-edit="' + c.id + '">' + IC.edit + '</button>' +
        '<button class="icon-btn icon-person" title="المعلمون">' + IC.person + '</button>' +
        '<button class="icon-btn icon-cal" title="الجدول">' + IC.cal + '</button>' +
      '</span>';
    }
    return '<button class="icon-btn icon-del" title="حذف" data-del="' + c.id + '">' + IC.del + '</button>';
  }

  function render(rows) {
    tbody.innerHTML = "";
    rows.forEach(function (c) {
      var status = c.active ? '<span class="status-active">نشطة</span>' : '<span class="status-ended">منتهية</span>';
      var tr = document.createElement("tr");
      tr.innerHTML =
        '<td class="col-idx">' + c.id + '</td>' +
        '<td class="col-name"><span class="course-title">' + c.title + '</span></td>' +
        '<td>' + c.students + '</td>' +
        '<td>' + c.teachers + '</td>' +
        '<td>' + c.start + '</td>' +
        '<td>' + c.end + '</td>' +
        '<td>' + c.weeks + '</td>' +
        '<td>' + c.days + '</td>' +
        '<td>' + status + '</td>' +
        '<td>' + actions(c) + '</td>';
      tbody.appendChild(tr);
    });
  }
  function refresh() { KHLEL_COURSES.list().then(function (r) { cache = r; render(r); }); if (window.KHLEL_STUDENT_TABS_REFRESH) window.KHLEL_STUDENT_TABS_REFRESH(); }

  // ---- نموذج ----
  var listWrap = document.getElementById("course-list");
  var formWrap = document.getElementById("course-form");
  var elTitle = document.getElementById("crs-title");
  var elName = document.getElementById("crs-name");
  var elStart = document.getElementById("crs-start");
  var elEnd = document.getElementById("crs-end");
  var elSubmit = document.getElementById("crs-submit");

  function days() { return Array.prototype.slice.call(document.querySelectorAll("#course-form .day-check")); }

  function openAdd() {
    elTitle.textContent = "إضافة دورة دراسية";
    elSubmit.textContent = "إضافة";
    elName.value = ""; elStart.value = ""; elEnd.value = "";
    days().forEach(function (d) { d.checked = false; });
    listWrap.hidden = true; formWrap.hidden = false; window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function openEdit(c) {
    elTitle.textContent = "تعديل الدورة الدراسية";
    elSubmit.textContent = "تعديل";
    elName.value = c.title || "";
    elStart.value = c.start ? c.start.split("-").reverse().join("/") : "";
    elEnd.value = c.end ? c.end.split("-").reverse().join("/") : "";
    // أيام افتراضية للتوضيح (السبت والجمعة غير مفعّلين)
    var preset = [false, true, true, true, true, true, false];
    days().forEach(function (d, i) { d.checked = preset[i]; });
    listWrap.hidden = true; formWrap.hidden = false; window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function closeForm() { formWrap.hidden = true; listWrap.hidden = false; refresh(); }

  document.getElementById("btn-add-course").addEventListener("click", openAdd);
  document.getElementById("crs-cancel").addEventListener("click", closeForm);
  var editingCourse = null;
  var _openAdd = openAdd, _openEdit = openEdit;
  openAdd = function () { editingCourse = null; _openAdd(); };
  openEdit = function (c) { editingCourse = c.id; _openEdit(c); };
  document.getElementById("btn-add-course").addEventListener("click", openAdd);
  document.getElementById("crs-submit").addEventListener("click", function () {
    var name = (elName.value || "").trim(); if (!name) { closeForm(); return; }
    var chk = days().filter(function (d) { return d.checked; }).length;
    var rec = { title: name, students: 0, teachers: 0,
      start: (elStart.value || "").split("/").reverse().join("-"),
      end: (elEnd.value || "").split("/").reverse().join("-"),
      weeks: "-", days: chk, active: true };
    var op = editingCourse ? KHLEL_COURSES.update(editingCourse, rec) : KHLEL_COURSES.add(rec);
    Promise.resolve(op).then(closeForm);
  });

  tbody.addEventListener("click", function (e) {
    var ed = e.target.closest("[data-edit]");
    var dl = e.target.closest("[data-del]");
    if (ed) { var c = cache.find(function (x) { return String(x.id) === ed.getAttribute("data-edit"); }); if (c) openEdit(c); }
    else if (dl) {
      var id = dl.getAttribute("data-del");
      var c2 = cache.find(function (x) { return String(x.id) === id; });
      if (c2 && confirm('حذف "' + c2.title + '"؟')) Promise.resolve(KHLEL_COURSES.remove(id)).then(refresh);
    }
  });

  refresh();
})();
