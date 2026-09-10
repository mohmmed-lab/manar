/* ============================================================
   واجهة صفحة الحلقات — منصة حلقات المنار
   • عرض جدول الحلقات + بحث
   • إضافة حلقة (نموذج)
   • تعديل حلقة (نفس النموذج بالبيانات)
   • حذف حلقة
   ============================================================ */
(function () {
  "use strict";
  if (!document.getElementById("view-circles") || !window.KHLEL_CIRCLES) return;

  var listWrap = document.getElementById("circles-list");
  var formWrap = document.getElementById("circle-form");
  var tbody    = document.getElementById("circles-tbody");

  var elName    = document.getElementById("cf-name");
  var elTeacher = document.getElementById("cf-teacher");
  var elCat     = document.getElementById("cf-category");
  var elTitle   = document.getElementById("circle-form-title");
  var elSubmit  = document.getElementById("cf-submit");

  var editingId = null;
  var cache = [];

  function studentText(n, cap) {
    var noun = (n >= 3 && n <= 10) ? "طلاب" : "طالب";
    var s = n + " " + noun;
    if (cap != null) s += ' <span class="count-cap">(' + cap + ')</span>';
    return s;
  }

  function iconEdit() {
    return '<svg viewBox="0 0 24 24"><path d="M16.5 3.5l4 4L9 19l-4.5 1 1-4.5z"/><path d="M14 6l4 4"/></svg>';
  }
  function iconDel() {
    return '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  }

  function render(rows) {
    tbody.innerHTML = "";
    rows.forEach(function (c, i) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        '<td class="col-idx">' + (i + 1) + '</td>' +
        '<td class="col-name"><span class="circle-link name-link" data-cedit="' + c.id + '">' + c.name + '</span></td>' +
        '<td class="cat-dash">' + (c.category ? c.category : "-") + '</td>' +
        '<td class="teacher">' + c.teacher + '</td>' +
        '<td>' + studentText(c.students || 0, c.capacity) + '</td>' +
        '<td><span class="actions">' +
          '<button class="icon-btn icon-edit" title="تعديل" data-edit="' + c.id + '">' + iconEdit() + '</button>' +
          '<button class="icon-btn icon-del" title="حذف" data-del="' + c.id + '">' + iconDel() + '</button>' +
        '</span></td>';
      tbody.appendChild(tr);
    });
  }

  function refresh() {
    KHLEL_CIRCLES.list().then(function (rows) {
      cache = rows;
      render(rows);
    });
  }

  // ------- بحث -------
  function doSearch() {
    var qc = (document.getElementById("q-circle").value || "").trim();
    var qt = (document.getElementById("q-teacher").value || "").trim();
    var rows = cache.filter(function (c) {
      return (!qc || c.name.indexOf(qc) !== -1) &&
             (!qt || (c.teacher || "").indexOf(qt) !== -1);
    });
    render(rows);
  }

  // ------- النموذج -------
  function populateTeachers(selected) {
    KHLEL_CIRCLES.teachers().then(function (ts) {
      elTeacher.innerHTML = '<option value="">اختر المعلم</option>' +
        ts.map(function (t) {
          var sel = (selected && selected === t.name) ? " selected" : "";
          return '<option value="' + t.id + '" data-name="' + t.name + '"' + sel + '>' + t.name + '</option>';
        }).join("");
    });
  }

  function openForm(mode, circle) {
    editingId = (mode === "edit" && circle) ? circle.id : null;
    elTitle.textContent = editingId ? "تعديل حلقة" : "إضافة حلقة";
    elSubmit.textContent = editingId ? "حفظ التعديلات" : "إضافة";
    elName.value = circle ? circle.name : "";
    populateTeachers(circle ? circle.teacher : null);
    // التصنيفات: تُبرمج لاحقاً — الخيار الافتراضي فقط
    elCat.value = "";
    listWrap.hidden = true;
    formWrap.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    formWrap.hidden = true;
    listWrap.hidden = false;
    refresh();
  }

  function submitForm() {
    var name = (elName.value || "").trim();
    if (!name) { elName.focus(); return; }
    var opt = elTeacher.options[elTeacher.selectedIndex];
    var teacherName = opt ? (opt.getAttribute("data-name") || "") : "";
    var teacherId = elTeacher.value || null;
    var rec = { name: name, teacher: teacherName, teacherId: teacherId, category: elCat.value || null };

    var op = editingId ? KHLEL_CIRCLES.update(editingId, rec) : KHLEL_CIRCLES.add(rec);
    Promise.resolve(op).then(closeForm);
  }

  // ------- أحداث -------
  document.getElementById("btn-add-circle").addEventListener("click", function () { openForm("add"); });
  document.getElementById("cf-cancel").addEventListener("click", closeForm);
  document.getElementById("cf-submit").addEventListener("click", submitForm);
  document.getElementById("btn-search").addEventListener("click", doSearch);

  tbody.addEventListener("click", function (e) {
    var nameLink = e.target.closest("[data-cedit]");
    if (nameLink) { var cc = cache.find(function (x) { return String(x.id) === nameLink.getAttribute("data-cedit"); }); if (cc) openForm("edit", cc); return; }
    var editBtn = e.target.closest("[data-edit]");
    var delBtn = e.target.closest("[data-del]");
    if (editBtn) {
      var id = editBtn.getAttribute("data-edit");
      var c = cache.find(function (x) { return String(x.id) === String(id); });
      if (c) openForm("edit", c);
    } else if (delBtn) {
      var did = delBtn.getAttribute("data-del");
      var dc = cache.find(function (x) { return String(x.id) === String(did); });
      if (dc && confirm('حذف "' + dc.name + '"؟')) {
        Promise.resolve(KHLEL_CIRCLES.remove(did)).then(refresh);
      }
    }
  });

  refresh();
  window.KHLEL_CIRCLES_UI = { refresh: refresh };

  /* ===== تصنيف الحلقات ===== */
  var catList = document.getElementById("cat-list");
  var catForm = document.getElementById("cat-form");
  var catTbody = document.getElementById("cat-tbody");
  var catEmpty = document.getElementById("cat-empty");
  var catBox = document.getElementById("cat-circles");
  var catName = document.getElementById("cat-name");
  var CAT_KEY = "manar.demo.categories";

  function loadCats() { try { var r = localStorage.getItem(CAT_KEY); if (r) return JSON.parse(r); } catch (e) {} return []; }
  function saveCats(l) { localStorage.setItem(CAT_KEY, JSON.stringify(l)); }

  function renderCats() {
    var cats = loadCats();
    catTbody.innerHTML = "";
    if (!cats.length) { catEmpty.style.display = "block"; return; }
    catEmpty.style.display = "none";
    cats.forEach(function (c, i) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        '<td class="col-idx">' + (i + 1) + '</td>' +
        '<td class="col-name"><span class="circle-link name-link" data-cedit="' + c.id + '">' + c.name + '</span></td>' +
        '<td>' + (c.circles && c.circles.length ? c.circles.join("، ") : "-") + '</td>' +
        '<td><span class="actions"><button class="icon-btn icon-del" title="حذف" data-cat-del="' + c.id + '">' +
          '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></span></td>';
      catTbody.appendChild(tr);
    });
  }

  function showOnly(el) {
    [listWrap, formWrap, catList, catForm].forEach(function (x) { if (x) x.hidden = (x !== el); });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // فتح صفحة تصنيف الحلقات
  var catBtn = document.getElementById("btn-cat-circles");
  if (catBtn) catBtn.addEventListener("click", function () { renderCats(); showOnly(catList); });
  // رجوع من القائمة إلى الحلقات
  var catBackBtn = document.getElementById("cat-back");
  if (catBackBtn) catBackBtn.addEventListener("click", function () { showOnly(listWrap); });

  // فتح نموذج إضافة تصنيف
  var addCatBtn = document.getElementById("btn-add-cat");
  if (addCatBtn) addCatBtn.addEventListener("click", function () {
    catName.value = "";
    KHLEL_CIRCLES.list().then(function (rows) {
      catBox.innerHTML = rows.map(function (r) { return '<option value="' + r.name + '">' + r.name + '</option>'; }).join("");
    });
    showOnly(catForm);
  });
  // رجوع من النموذج إلى القائمة
  var catFormBack = document.getElementById("cat-form-back");
  if (catFormBack) catFormBack.addEventListener("click", function () { showOnly(catList); });
  // حفظ التصنيف
  var catSubmit = document.getElementById("cat-submit");
  if (catSubmit) catSubmit.addEventListener("click", function () {
    var name = (catName.value || "").trim();
    if (!name) { catName.focus(); return; }
    var selected = Array.prototype.slice.call(catBox.selectedOptions).map(function (o) { return o.value; });
    var cats = loadCats();
    cats.push({ id: Date.now(), name: name, circles: selected });
    saveCats(cats);
    renderCats();
    showOnly(catList);
  });
  // حذف تصنيف
  if (catTbody) catTbody.addEventListener("click", function (e) {
    var d = e.target.closest("[data-cat-del]");
    if (d) {
      var id = d.getAttribute("data-cat-del");
      var cats = loadCats();
      var c = cats.find(function (x) { return String(x.id) === id; });
      if (c && confirm('حذف "' + c.name + '"؟')) { saveCats(cats.filter(function (x) { return String(x.id) !== id; })); renderCats(); }
    }
  });
})();
