/* ============================================================
   ميزات المعلمين — فترات العمل / تحضير المعلمين / دعوة معلم
   ============================================================ */
(function () {
  "use strict";
  if (!document.getElementById("teacher-list")) return;

  var listWrap = document.getElementById("teacher-list");
  var wpPage = document.getElementById("wp-page");
  var wpForm = document.getElementById("wp-form");
  var tattPage = document.getElementById("tatt-page");
  var invitePage = document.getElementById("invite-page");

  function show(el) {
    [listWrap, document.getElementById("teacher-form"), wpPage, wpForm, tattPage, invitePage]
      .forEach(function (x) { if (x) x.hidden = (x !== el); });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- فترات العمل ---------- */
  var WP_KEY = "manar.demo.workperiods";
  var WP_SEED = [];
  function wpLoad() { try { var r = localStorage.getItem(WP_KEY); if (r) return JSON.parse(r); } catch (e) {} localStorage.setItem(WP_KEY, JSON.stringify(WP_SEED)); return WP_SEED.slice(); }
  function wpSave(l) { localStorage.setItem(WP_KEY, JSON.stringify(l)); }
  var wpBody = document.getElementById("wp-tbody");
  function wpRender() {
    var rows = wpLoad();
    wpBody.innerHTML = rows.map(function (p, i) {
      return '<tr><td class="col-idx">' + (i + 1) + '</td>' +
        '<td class="col-name">' + p.title + '</td>' +
        '<td>' + p.start + '</td>' +
        '<td>' + p.end + '</td>' +
        '<td><span class="actions">' +
          '<button class="icon-btn icon-edit" title="تعديل"><svg viewBox="0 0 24 24"><path d="M16.5 3.5l4 4L9 19l-4.5 1 1-4.5z"/><path d="M14 6l4 4"/></svg></button>' +
          '<button class="icon-btn icon-del" title="حذف" data-wp-del="' + p.id + '"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '</span></td></tr>';
    }).join("");
  }
  if (wpBody) {
    wpRender();
    wpBody.addEventListener("click", function (e) {
      var d = e.target.closest("[data-wp-del]");
      if (d) { var id = d.getAttribute("data-wp-del"); wpSave(wpLoad().filter(function (x) { return String(x.id) !== id; })); wpRender(); }
    });
    document.getElementById("wp-open").addEventListener("click", function () { wpRender(); show(wpPage); });
    document.getElementById("wp-back").addEventListener("click", function () { show(listWrap); });
    document.getElementById("wp-add").addEventListener("click", function () {
      ["wpf-title", "wpf-start", "wpf-end"].forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ""; });
      show(wpForm);
    });
    document.getElementById("wpf-back").addEventListener("click", function () { show(wpPage); });
    document.getElementById("wpf-add").addEventListener("click", function () {
      var t = (document.getElementById("wpf-title").value || "").trim();
      if (t) { var l = wpLoad(); l.push({ id: Date.now(), title: t, start: document.getElementById("wpf-start").value || "-", end: document.getElementById("wpf-end").value || "-" }); wpSave(l); }
      wpRender(); show(wpPage);
    });
  }

  /* ---------- تحضير المعلمين ---------- */
  var TEACHERS = [];
  var tattGrid = document.getElementById("tatt-grid");
  function letters() {
    return '<span class="att-letters"><span class="att-clear">✕</span>' +
      ["غ", "س", "ت", "ح"].map(function (x) { return '<span class="att-letter">' + x + '</span>'; }).join("") + '</span>';
  }
  function tattRender() {
    if (!tattGrid) return;
    tattGrid.innerHTML = TEACHERS.map(function (n) {
      return '<div class="tatt-card"><div class="tatt-card__name">' + n + '</div>' + letters() + '</div>';
    }).join("");
  }
  if (tattGrid) {
    tattRender();
    document.getElementById("tatt-open").addEventListener("click", function () { tattRender(); show(tattPage); });
    document.getElementById("tatt-back").addEventListener("click", function () { show(listWrap); });
    document.querySelectorAll("#tatt-page .tatt-period").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll("#tatt-page .tatt-period").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
      });
    });
  }

  /* ---------- دعوة معلم ---------- */
  if (invitePage) {
    var inviteBtn = document.getElementById("invite-open");
    if (inviteBtn) inviteBtn.addEventListener("click", function () { show(invitePage); });
    document.getElementById("inv-cancel").addEventListener("click", function () { show(listWrap); });
    document.getElementById("inv-submit").addEventListener("click", function () { show(listWrap); });
    document.querySelectorAll("#invite-page .p-all").forEach(function (link) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        var grid = link.closest(".perm-header").nextElementSibling;
        if (grid && grid.classList.contains("perm-grid")) {
          var boxes = grid.querySelectorAll('input[type="checkbox"]');
          var all = Array.prototype.every.call(boxes, function (b) { return b.checked; });
          boxes.forEach(function (b) { b.checked = !all; });
        }
      });
    });
  }
})();
