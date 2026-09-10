/* ============================================================
   واجهة صفحة المعلمين — منصة حلقات المنار
   ============================================================ */
(function () {
  "use strict";
  if (!document.getElementById("view-teachers") || !window.KHLEL_TEACHERS) return;

  var tbody = document.getElementById("teachers-tbody");
  var cache = [];

  function studentText(n, cap) {
    var noun = (n >= 3 && n <= 10) ? "طلاب" : "طالب";
    var s = n + " " + noun;
    if (cap != null) s += ' <span class="count-cap">(' + cap + ')</span>';
    return s;
  }

  var ICONS = {
    del:  '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    edit: '<svg viewBox="0 0 24 24"><path d="M16.5 3.5l4 4L9 19l-4.5 1 1-4.5z"/><path d="M14 6l4 4"/></svg>',
    clock:'<svg viewBox="0 0 24 24"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2v4M15 2v4M12 11v4l2 1"/></svg>',
    eye:  '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/></svg>'
  };

  function render(rows) {
    tbody.innerHTML = "";
    rows.forEach(function (t) {
      var circleCell = t.circle
        ? '<span class="circle-link">- ' + t.circle + '</span>'
        : '<span class="dash">-</span>';
      var tr = document.createElement("tr");
      tr.innerHTML =
        '<td class="col-check"><input type="checkbox" class="row-check" /></td>' +
        '<td class="col-name"><span class="name-link teacher-name" data-tedit="' + t.id + '">' + t.name + '</span></td>' +
        '<td>' + t.type + '</td>' +
        '<td>' + studentText(t.students || 0, t.capacity) + '</td>' +
        '<td class="col-circle">' + circleCell + '</td>' +
        '<td class="col-actions4"><span class="actions4">' +
          '<button class="icon-btn icon-eye"  title="عرض">' + ICONS.eye + '</button>' +
          '<button class="icon-btn icon-clock" title="تحضير">' + ICONS.clock + '</button>' +
          '<button class="icon-btn icon-edit" title="تعديل" data-edit="' + t.id + '">' + ICONS.edit + '</button>' +
          '<button class="icon-btn icon-del"  title="حذف" data-del="' + t.id + '">' + ICONS.del + '</button>' +
        '</span></td>';
      tbody.appendChild(tr);
    });
  }

  function refresh() {
    KHLEL_TEACHERS.list().then(function (rows) { cache = rows; render(rows); });
  }

  function doSearch() {
    var q = (document.getElementById("t-search").value || "").trim();
    render(q ? cache.filter(function (t) { return t.name.indexOf(q) !== -1; }) : cache);
  }

  document.getElementById("t-btn-search").addEventListener("click", doSearch);

  tbody.addEventListener("click", function (e) {
    var del = e.target.closest("[data-del]");
    if (del) {
      var id = del.getAttribute("data-del");
      var t = cache.find(function (x) { return String(x.id) === String(id); });
      if (t && confirm('حذف "' + t.name + '"؟')) {
        Promise.resolve(KHLEL_TEACHERS.remove(id)).then(refresh);
      }
    }
  });

  // تحديد الكل
  var head = document.getElementById("t-check-all");
  if (head) head.addEventListener("change", function () {
    tbody.querySelectorAll(".row-check").forEach(function (c) { c.checked = head.checked; });
  });

  // إظهار/إخفاء نموذج إضافة معلم
  var listWrap = document.getElementById("teacher-list");
  var formWrap = document.getElementById("teacher-form");
  var addBtn = document.getElementById("btn-add-teacher");
  function showForm() { if (listWrap && formWrap) { listWrap.hidden = true; formWrap.hidden = false; window.scrollTo({ top: 0, behavior: "smooth" }); } }
  function hideForm() { if (listWrap && formWrap) { formWrap.hidden = true; listWrap.hidden = false; } }
  if (addBtn) addBtn.addEventListener("click", showForm);
  var cancel = document.getElementById("tf-cancel"); if (cancel) cancel.addEventListener("click", hideForm);
  var submit = document.getElementById("tf-submit"); if (submit) submit.addEventListener("click", function () {
    var ins = document.querySelectorAll("#teacher-form input[type=text]");
    var name = [ins[0], ins[1], ins[2], ins[3]].map(function (x) { return x ? x.value.trim() : ""; }).filter(Boolean).join(" ");
    if (name) {
      Promise.resolve(KHLEL_TEACHERS.add({ name: name, type: "معلم حلقة", students: 0, capacity: null, circle: null })).then(function () { hideForm(); refresh(); });
    } else { hideForm(); }
  });

  // "اختيار الكل" لكل قسم صلاحيات
  document.querySelectorAll("#teacher-form .p-all").forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      var grid = link.closest(".perm-header").nextElementSibling;
      if (grid && grid.classList.contains("perm-grid")) {
        var boxes = grid.querySelectorAll('input[type="checkbox"]');
        var allChecked = Array.prototype.every.call(boxes, function (b) { return b.checked; });
        boxes.forEach(function (b) { b.checked = !allChecked; });
      }
    });
  });

  // ===== فتح بيانات المعلم عند النقر على الاسم الأزرق =====
  var teditPage = document.getElementById("tedit-page");
  var listWrapT = document.getElementById("teacher-list");
  var PKEY = "manar.demo.teacherPerms";
  function loadPerms(){ try{return JSON.parse(localStorage.getItem(PKEY)||"{}");}catch(e){return {};} }
  function savePerms(o){ localStorage.setItem(PKEY, JSON.stringify(o)); }
  var editingTeacher = null;
  function openTedit(t){
    editingTeacher = t.id;
    document.getElementById("tedit-name").textContent = t.name || "";
    var parts = (t.name||"").split(" ");
    document.getElementById("te-n1").value = parts[0]||"";
    document.getElementById("te-n2").value = parts[1]||"";
    document.getElementById("te-n3").value = parts[2]||"";
    document.getElementById("te-n4").value = parts.slice(3).join(" ")||"";
    document.getElementById("te-email").value = t.email||"";
    document.getElementById("te-user").value = t.username||"";
    document.getElementById("te-phone").value = t.phone||"";
    // استرجاع الصلاحيات المحفوظة مسبقاً لهذا المعلم
    var saved = loadPerms()[String(t.id)] || [];
    var boxes = teditPage.querySelectorAll("#tedit-perms input[type=checkbox]");
    boxes.forEach(function(b){ b.checked = saved.indexOf(b.nextElementSibling.textContent)!==-1; });
    // تبويب البيانات الشخصية افتراضياً
    teditPage.querySelectorAll(".tedit-tab").forEach(function(x,i){ x.classList.toggle("is-active", i===0); });
    document.getElementById("tedit-personal").hidden=false;
    document.getElementById("tedit-perms").hidden=true;
    listWrapT.hidden=true; if(document.getElementById("teacher-form")) document.getElementById("teacher-form").hidden=true; teditPage.hidden=false;
    window.scrollTo({top:0,behavior:"smooth"});
  }
  if(teditPage){
    // تبديل التبويبات
    teditPage.querySelectorAll(".tedit-tab").forEach(function(tab){
      tab.addEventListener("click", function(){
        teditPage.querySelectorAll(".tedit-tab").forEach(function(x){x.classList.remove("is-active");});
        tab.classList.add("is-active");
        var p = tab.getAttribute("data-ttab")==="perms";
        document.getElementById("tedit-personal").hidden=p;
        document.getElementById("tedit-perms").hidden=!p;
      });
    });
    // اختيار الكل داخل الصلاحيات
    teditPage.querySelectorAll("#tedit-perms .p-all").forEach(function(link){
      link.addEventListener("click", function(e){ e.preventDefault();
        var grid=link.closest(".perm-header").nextElementSibling;
        var bs=grid.querySelectorAll("input[type=checkbox]");
        var all=Array.prototype.every.call(bs,function(b){return b.checked;});
        bs.forEach(function(b){b.checked=!all;});
      });
    });
    document.getElementById("tedit-back").addEventListener("click", function(){ teditPage.hidden=true; listWrapT.hidden=false; });
    // حفظ التعديل + الصلاحيات
    document.getElementById("tedit-save").addEventListener("click", function(){
      var name=[document.getElementById("te-n1").value,document.getElementById("te-n2").value,document.getElementById("te-n3").value,document.getElementById("te-n4").value].map(function(v){return (v||"").trim();}).filter(Boolean).join(" ");
      var perms=Array.prototype.slice.call(teditPage.querySelectorAll("#tedit-perms input:checked")).map(function(b){return b.nextElementSibling.textContent;});
      var all=loadPerms(); all[String(editingTeacher)]=perms; savePerms(all);
      if(name && window.KHLEL_TEACHERS.update){
        Promise.resolve(KHLEL_TEACHERS.update(editingTeacher,{name:name,email:document.getElementById("te-email").value,username:document.getElementById("te-user").value,phone:document.getElementById("te-phone").value})).then(function(){ teditPage.hidden=true; listWrapT.hidden=false; refresh(); });
      } else { teditPage.hidden=true; listWrapT.hidden=false; }
    });
  }
  // ربط النقر على الاسم الأزرق
  tbody.addEventListener("click", function(e){
    var nl=e.target.closest("[data-tedit]");
    if(nl){ var t=cache.find(function(x){return String(x.id)===nl.getAttribute("data-tedit");}); if(t) openTedit(t); }
  });

  refresh();
})();
