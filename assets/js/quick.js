/* ============================================================
   مولّد صفحات أوامر سريعة — منصة حلقات المنار
   ============================================================ */
(function () {
  "use strict";
  if (!window.KHLEL_QUICK) return;
  var Q = window.KHLEL_QUICK;

  var docIcon = '<button class="icon-btn q-doc" title="تفاصيل"><svg viewBox="0 0 24 24"><path d="M7 3h8l4 4v14H7z"/><path d="M14 3v5h5"/></svg></button>';
  var delIcon = '<button class="icon-btn icon-del" title="حذف"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  function actions(isAll) { return '<span class="q-actions">' + (isAll ? delIcon : "") + docIcon + '</span>'; }
  function goal(v, ok) { return '<span class="goal-val">' + v + '</span>' + (ok ? '<span class="qmark-yes">✓</span>' : '<span class="qmark-no">✕</span>'); }
  function chk() { return '<td class="col-check"><input type="checkbox" class="row-check" /></td>'; }

  function renderDir(tbodyId, rows, isAll) {
    var t = document.getElementById(tbodyId); if (!t) return; t.innerHTML = "";
    rows.forEach(function (r) {
      var tr = document.createElement("tr");
      tr.innerHTML = chk() +
        '<td class="col-name"><span class="q-name">' + r[0] + '</span></td>' +
        '<td>' + r[1] + '</td>' +
        '<td>' + r[2] + '</td>' +
        '<td>' + actions(isAll) + '</td>';
      t.appendChild(tr);
    });
  }
  function renderRcurr(tbodyId, rows, isAll) {
    var t = document.getElementById(tbodyId); if (!t) return; t.innerHTML = "";
    rows.forEach(function (r) {
      var tr = document.createElement("tr");
      tr.innerHTML = chk() +
        '<td class="col-name"><span class="q-name">' + r[0] + '</span></td>' +
        '<td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + r[4] + '</td><td>' + r[5] + '</td><td>' + r[6] + '</td>' +
        '<td>' + goal(r[7], r[8]) + '</td><td>' + r[9] + '</td>' +
        '<td>' + actions(isAll) + '</td>';
      t.appendChild(tr);
    });
  }
  function renderMcurr(tbodyId, rows, isAll) {
    var t = document.getElementById(tbodyId); if (!t) return; t.innerHTML = "";
    rows.forEach(function (r) {
      var tr = document.createElement("tr");
      tr.innerHTML = chk() +
        '<td class="col-name name-cell"><span class="nm">' + r[0] + '</span><span class="cir">' + r[1] + '</span></td>' +
        '<td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + r[4] + '</td>' +
        '<td>' + goal(r[5], r[6]) + '</td><td>' + r[7] + '</td>' +
        '<td>' + actions(isAll) + '</td>';
      t.appendChild(tr);
    });
  }

  function wireTabs(viewId, renderFn, tbodyId, data) {
    var view = document.getElementById(viewId); if (!view) return;
    var tabs = view.querySelectorAll(".tab");
    function apply(which) { renderFn(tbodyId, which === "all" ? data.all : data.part, which === "all"); }
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (x) { x.classList.remove("is-active"); });
        tab.classList.add("is-active");
        apply(tab.getAttribute("data-tab"));
      });
    });
    apply("part");
  }

  wireTabs("view-reviewdir", renderDir, "reviewdir-tbody", Q.dir);
  wireTabs("view-memdir", renderDir, "memdir-tbody", Q.dir);
  wireTabs("view-reviewcurr", renderRcurr, "reviewcurr-tbody", Q.rcurr);
  wireTabs("view-memcurr", renderMcurr, "memcurr-tbody", Q.mcurr);

  // توزيع الطلاب
  var distGrid = document.getElementById("dist-grid");
  if (distGrid) {
    distGrid.innerHTML = Q.circles.map(function (c) {
      var nm = c[0].replace(/^(\S+)\s+(.*)$/, '$1 <b>$2</b>');
      return '<div class="dist-card"><span class="dist-card__badge">' + c[2] + '</span>' +
        '<div class="dist-card__name">' + nm + '</div>' +
        '<div class="dist-card__teacher">' + c[1] + '</div></div>';
    }).join("");
  }
  var distNoBtn = document.getElementById("dist-nocircle");
  var distPanel = document.getElementById("dist-side");
  if (distNoBtn && distPanel) distNoBtn.addEventListener("click", function () { distPanel.hidden = !distPanel.hidden; });

  // المستويات التعليمية
  var lvlList = document.getElementById("lvl-side-list");
  if (lvlList) lvlList.innerHTML = Q.noLevel.map(function (n) { return '<div class="side-panel__item">' + n + '</div>'; }).join("");
  var lvlNoBtn = document.getElementById("lvl-nolevel");
  var lvlPanel = document.getElementById("lvl-side");
  if (lvlNoBtn && lvlPanel) lvlNoBtn.addEventListener("click", function () { lvlPanel.hidden = !lvlPanel.hidden; });

  // تبويبات توزيع/مستويات (تبديل التفعيل فقط)
  ["view-distribution", "view-levels"].forEach(function (vid) {
    var v = document.getElementById(vid); if (!v) return;
    var tabs = v.querySelectorAll(".tab");
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (x) { x.classList.remove("is-active"); });
        tab.classList.add("is-active");
      });
    });
  });
})();
