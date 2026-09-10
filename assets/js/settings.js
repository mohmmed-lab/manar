/* ============================================================
   الإعدادات: الصفحات + شاشات البث المباشر + مستوى تعليمي
   ============================================================ */
(function () {
  "use strict";

  var eye = '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var person = '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.2"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0"/></svg>';
  var link = '<svg viewBox="0 0 24 24"><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>';

  /* ---------- الصفحات ---------- */
  var pagesGrid = document.getElementById("pages-grid");
  if (pagesGrid) {
    var PAGES = [];
    pagesGrid.innerHTML = PAGES.map(function (t) {
      return '<div class="page-card"><div class="page-card__title">' + t + '</div>' +
        '<div class="card-actions">' +
        '<button class="btn-pill btn-teal-outline">' + person + ' تعديل الصفحة</button>' +
        '<button class="btn-pill btn-teal-outline">' + eye + ' معاينة الصفحة</button>' +
        '<button class="btn-pill btn-teal-outline">' + link + ' نسخ الرابط</button></div></div>';
    }).join("");
  }

  /* ---------- شاشات البث المباشر ---------- */
  var scrList = document.getElementById("screens-list");
  var scrForm = document.getElementById("screen-form");
  if (scrList) {
    var grid = document.getElementById("screens-grid");
    var SCREENS = [];
    grid.innerHTML = SCREENS.map(function (s) {
      return '<div class="screen-card"><div class="screen-card__title">' + s.title + '</div>' +
        '<div class="screen-badges">' + s.badges.map(function (b) { return '<span class="screen-badge">' + b + '</span>'; }).join("") + '</div>' +
        '<div class="card-actions" style="justify-content:flex-start">' +
        '<button class="btn-pill btn-teal-outline">' + eye + ' معاينة</button>' +
        '<button class="btn-pill btn-teal-outline">' + link + ' رابط الشاشة</button></div></div>';
    }).join("");
    document.getElementById("screen-add").addEventListener("click", function () { scrList.hidden = true; scrForm.hidden = false; window.scrollTo({ top: 0, behavior: "smooth" }); });
    document.getElementById("sf-back").addEventListener("click", function () { scrForm.hidden = true; scrList.hidden = false; });
    document.getElementById("sf-save").addEventListener("click", function () { scrForm.hidden = true; scrList.hidden = false; });
  }

  /* ---------- إضافة مستوى تعليمي (من زر إدارة المستويات) ---------- */
  var lvlForm = document.getElementById("level-form");
  var lvlBtn = document.getElementById("lvl-manage");
  if (lvlForm) {
    var lvlView = document.getElementById("view-levels");
    var lvlMain = lvlView ? lvlView.querySelector(".dist-layout") : null;
    var lvlTop = lvlView ? lvlView.querySelector(".quick-head") : null;
    if (lvlBtn) lvlBtn.addEventListener("click", function () {
      if (lvlMain) lvlMain.hidden = true; lvlForm.hidden = false; window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.getElementById("lvlf-back").addEventListener("click", function () { lvlForm.hidden = true; if (lvlMain) lvlMain.hidden = false; });
    document.getElementById("lvlf-add").addEventListener("click", function () {
      var nameInp = lvlForm.querySelector('input[type="text"]');
      var nm = nameInp ? nameInp.value.trim() : "";
      if (nm) {
        var L; try { L = JSON.parse(localStorage.getItem("manar.demo.levels") || "[]"); } catch (e) { L = []; }
        L.push({ id: Date.now(), name: nm }); localStorage.setItem("manar.demo.levels", JSON.stringify(L));
        if (nameInp) nameInp.value = "";
      }
      lvlForm.hidden = true; if (lvlMain) lvlMain.hidden = false;
    });
    document.querySelectorAll("#level-form .crit-toggle").forEach(function (chk) {
      chk.addEventListener("change", function () { var el = document.getElementById(chk.getAttribute("data-target")); if (el) el.disabled = !chk.checked; });
    });
  }
})();
