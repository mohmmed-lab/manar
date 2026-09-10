/* ============================================================
   واجهة صفحة الطلاب — منصة حلقات المنار
   ============================================================ */
(function () {
  "use strict";
  if (!document.getElementById("view-students") || !window.KHLEL_STUDENTS) return;

  var tbody = document.getElementById("students-tbody");
  var cache = [];

  function goal(g) {
    var val = g[0], ok = g[1];
    var mark = ok ? '<span class="goal-yes">✓</span>' : '<span class="goal-no">✕</span>';
    return '<span class="goal ' + (ok ? "yes" : "no") + '"><span class="goal-val">' + val + '</span>' + mark + '</span>';
  }
  var fileIcon = '<svg viewBox="0 0 24 24"><path d="M7 3h8l4 4v14H7z"/><path d="M14 3v5h5"/></svg>';
  var qrIcon = '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7"/><rect x="13.5" y="3.5" width="7" height="7"/><rect x="3.5" y="13.5" width="7" height="7"/><path d="M14 14h3v3M20 14v6M17 20h3"/></svg>';

  // رابط صفحة الطالب (يُشفَّر داخل QR): يُشتق من عنوان الموقع الحالي
  function studentURL(id) {
    var href = location.href.split("#")[0].split("?")[0];
    var base = href.replace(/\/supervisor\/[^\/]*$/, "");
    if (base === href) base = href.replace(/\/[^\/]*$/, "");
    return base + "/student/dashboard.html?student=" + encodeURIComponent(id);
  }

  function openQR(st) {
    var url = studentURL(st.id);
    var svg = "";
    if (typeof qrcode !== "undefined") {
      var q = qrcode(0, "M"); q.addData(url); q.make();
      svg = q.createSvgTag({ cellSize: 6, margin: 4, scalable: true });
    }
    var root = document.getElementById("qr-modal-root") || (function () {
      var d = document.createElement("div"); d.id = "qr-modal-root"; document.body.appendChild(d); return d;
    })();
    root.innerHTML =
      '<div class="qr-overlay" id="qr-ov"><div class="qr-box">' +
        '<button class="qr-close" id="qr-close">✕</button>' +
        '<img src="../assets/img/logo.png" class="qr-logo" alt="حلقات جامع المنار" />' +
        '<div class="qr-title">باركود دخول الطالب</div>' +
        '<div class="qr-name">' + st.name + '</div>' +
        '<div class="qr-code">' + svg + '</div>' +
        '<div class="qr-hint">يمسح الطالب هذا الرمز للدخول إلى صفحته مباشرةً</div>' +
        '<div class="qr-actions">' +
          '<button class="btn-pill btn-teal" id="qr-print">طباعة</button>' +
          '<a class="btn-pill btn-dk-outline" id="qr-open" href="' + url + '" target="_blank">فتح الصفحة</a>' +
        '</div>' +
      '</div></div>';
    document.getElementById("qr-close").onclick = function () { root.innerHTML = ""; };
    document.getElementById("qr-ov").addEventListener("click", function (e) { if (e.target.id === "qr-ov") root.innerHTML = ""; });
    document.getElementById("qr-print").onclick = function () {
      var w = window.open("", "_blank");
      w.document.write('<html dir="rtl"><head><meta charset="utf-8"><title>' + st.name + '</title>' +
        '<style>body{font-family:Tajawal,Arial;text-align:center;padding:40px}img{width:120px}.n{font-size:22px;font-weight:700;margin:14px}svg{width:300px;height:300px}</style></head><body>' +
        '<img src="' + location.origin + location.pathname.replace(/supervisor\/.*/, "") + 'assets/img/logo.png"/>' +
        '<div class="n">' + st.name + '</div>' + svg + '<p>حلقات جامع المنار</p></body></html>');
      w.document.close(); setTimeout(function () { w.print(); }, 300);
    };
  }
  window.__openStudentQR = openQR;

  function render(rows) {
    tbody.innerHTML = "";
    rows.forEach(function (s) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        '<td class="col-check"><input type="checkbox" class="row-check" /></td>' +
        '<td class="col-name"><span class="stu-name name-link" data-sopen="' + s.id + '">' + s.name + '</span></td>' +
        '<td>' + s.circle + '</td>' +
        '<td>' + s.stage + '</td>' +
        '<td>' + s.memo + '</td>' +
        '<td>' + s.juz + '</td>' +
        '<td>' + s.level + '</td>' +
        '<td>' + goal(s.gHefz) + '</td>' +
        '<td>' + goal(s.gTasbeet) + '</td>' +
        '<td>' + goal(s.gReview) + '</td>' +
        '<td class="stu-action">' +
          '<button class="icon-btn qr-btn" title="باركود دخول الطالب" data-qr="' + s.id + '">' + qrIcon + '</button>' +
          '<button class="icon-btn" title="تفاصيل" data-del="' + s.id + '">' + fileIcon + '</button></td>';
      tbody.appendChild(tr);
    });
  }

  function refresh() { KHLEL_STUDENTS.list().then(function (r) { cache = r; render(r); }); }

  function doSearch() {
    var q = (document.getElementById("s-search").value || "").trim();
    render(q ? cache.filter(function (s) { return s.name.indexOf(q) !== -1; }) : cache);
  }
  document.getElementById("s-btn-search").addEventListener("click", doSearch);

  // أزرار الفترات (تفعيل واحد)
  document.querySelectorAll("#view-students .period-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#view-students .period-btn").forEach(function (x) { x.classList.remove("is-active"); });
      b.classList.add("is-active");
    });
  });
  // التبويبات
  document.querySelectorAll("#view-students .tab").forEach(function (t) {
    t.addEventListener("click", function () {
      document.querySelectorAll("#view-students .tab").forEach(function (x) { x.classList.remove("is-active"); });
      t.classList.add("is-active");
    });
  });
  // تحديد الكل
  var head = document.getElementById("s-check-all");
  if (head) head.addEventListener("change", function () {
    tbody.querySelectorAll(".row-check").forEach(function (c) { c.checked = head.checked; });
  });

  // إظهار/إخفاء نموذج إضافة طالب
  var listWrap = document.getElementById("student-list");
  var formWrap = document.getElementById("student-form");
  var addBtn = document.getElementById("btn-add-student");
  function showForm() { if (listWrap && formWrap) { listWrap.hidden = true; formWrap.hidden = false; window.scrollTo({ top: 0, behavior: "smooth" }); } }
  function hideForm() { if (listWrap && formWrap) { formWrap.hidden = true; listWrap.hidden = false; } }
  if (addBtn) addBtn.addEventListener("click", showForm);
  var cancel = document.getElementById("sf-cancel"); if (cancel) cancel.addEventListener("click", hideForm);
  var submit = document.getElementById("sf-submit"); if (submit) submit.addEventListener("click", function () {
    var ins = document.querySelectorAll("#student-form input[type=text]");
    var name = [ins[0], ins[1], ins[2], ins[3]].map(function (x) { return x ? x.value.trim() : ""; }).filter(Boolean).join(" ");
    var sels = document.querySelectorAll("#student-form select");
    var circle = sels[0] ? sels[0].value : "-";
    var stage = sels[1] ? sels[1].value : "-";
    if (name) {
      if (editingStudent && KHLEL_STUDENTS.update) {
        Promise.resolve(KHLEL_STUDENTS.update(editingStudent, { name: name, circle: circle, stage: stage })).then(function () { editingStudent=null; hideForm(); refresh(); });
      } else {
        var rec = { name: name, circle: circle, stage: stage, memo: "-", juz: "-", level: "-", gHefz: ["-", false], gTasbeet: ["-", false], gReview: ["-", false] };
        Promise.resolve(KHLEL_STUDENTS.add(rec)).then(function () { hideForm(); refresh(); });
      }
    } else { hideForm(); }
  });

  // نافذة استيراد بيانات الطلاب (زر: إضافة مجموعة طلاب)
  var modal = document.getElementById("import-modal");
  var addGroup = document.getElementById("btn-add-group");
  function openModal() { if (modal) modal.hidden = false; }
  function closeModal() { if (modal) modal.hidden = true; }
  if (addGroup) addGroup.addEventListener("click", openModal);
  var mClose = document.getElementById("import-close"); if (mClose) mClose.addEventListener("click", closeModal);
  var mCancel = document.getElementById("import-cancel"); if (mCancel) mCancel.addEventListener("click", closeModal);
  var mDo = document.getElementById("import-do"); if (mDo) mDo.addEventListener("click", closeModal);
  if (modal) modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  var fileInput = document.getElementById("import-file");
  if (fileInput) fileInput.addEventListener("change", function () {
    var nm = document.getElementById("import-file-name");
    if (nm) nm.textContent = fileInput.files.length ? fileInput.files[0].name : "لم يتم اختيار ملف";
  });

  // ===== فتح حساب الطالب عند النقر على الاسم الأزرق =====
  var editingStudent = null;
  var stTitle = document.querySelector("#student-form .form-title");
  var stBaseTitle = stTitle ? stTitle.textContent : "إضافة طالب";
  function openStudentAccount(st){
    editingStudent = st.id;
    if (stTitle) stTitle.textContent = "حساب الطالب: " + st.name;
    var ins = document.querySelectorAll("#student-form input[type=text]");
    var parts = (st.name||"").split(" ");
    if(ins[0]) ins[0].value = parts[0]||"";
    if(ins[1]) ins[1].value = parts[1]||"";
    if(ins[2]) ins[2].value = parts[2]||"";
    if(ins[3]) ins[3].value = parts.slice(3).join(" ")||"";
    var sels = document.querySelectorAll("#student-form select");
    if(sels[0]) sels[0].value = st.circle||sels[0].value;
    if(sels[1]) sels[1].value = st.stage||sels[1].value;
    var sub=document.getElementById("sf-submit"); if(sub) sub.textContent="تعديل";
    showForm();
  }
  var _addBtn = document.getElementById("btn-add-student");
  if(_addBtn) _addBtn.addEventListener("click", function(){ editingStudent=null; if(stTitle) stTitle.textContent=stBaseTitle; var sub=document.getElementById("sf-submit"); if(sub) sub.textContent="إضافة"; });
  tbody.addEventListener("click", function(e){
    var qr=e.target.closest("[data-qr]");
    if(qr){ var sq=cache.find(function(x){return String(x.id)===qr.getAttribute("data-qr");}); if(sq) openQR(sq); return; }
    var nl=e.target.closest("[data-sopen]");
    if(nl){ var st=cache.find(function(x){return String(x.id)===nl.getAttribute("data-sopen");}); if(st) openStudentAccount(st); }
  });

  refresh();
})();
