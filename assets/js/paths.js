/* ============================================================
   المسارات — منصة حلقات المنار (قائمة + نموذجان متسلسلان)
   ============================================================ */
(function () {
  "use strict";
  if (!document.getElementById("view-paths")) return;
  var LS_KEY = "manar.demo.paths";
  var SEED = [];
  function load() { try { var r = localStorage.getItem(LS_KEY); if (r) return JSON.parse(r); } catch (e) {} localStorage.setItem(LS_KEY, JSON.stringify(SEED)); return SEED.slice(); }
  function save(l) { localStorage.setItem(LS_KEY, JSON.stringify(l)); }

  var tbody = document.getElementById("paths-tbody");
  var listWrap = document.getElementById("paths-list");
  var pathForm = document.getElementById("path-form");
  var branchForm = document.getElementById("branch-form");
  var cache = [];

  var IC = {
    del: '<button class="icon-btn icon-del" title="حذف" data-p-del="ID"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>',
    edit: '<button class="icon-btn icon-edit" title="تعديل"><svg viewBox="0 0 24 24"><path d="M16.5 3.5l4 4L9 19l-4.5 1 1-4.5z"/><path d="M14 6l4 4"/></svg></button>',
    list: '<button class="icon-btn icon-list" title="الفروع"><svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg></button>'
  };

  function render(rows) {
    tbody.innerHTML = "";
    rows.forEach(function (p, i) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        '<td class="col-idx">' + (i + 1) + '</td>' +
        '<td class="col-name"><span class="path-title">' + p.title + '</span></td>' +
        '<td>' + p.dir + '</td>' +
        '<td>' + p.branches + '</td>' +
        '<td><span class="actions">' + IC.list + IC.edit + IC.del.replace("ID", p.id) + '</span></td>';
      tbody.appendChild(tr);
    });
  }
  function refresh() { cache = load(); render(cache); }

  function show(el) {
    [listWrap, pathForm, branchForm].forEach(function (x) { if (x) x.hidden = (x !== el); });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.getElementById("btn-add-path").addEventListener("click", function () { show(pathForm); });
  document.getElementById("pf-next").addEventListener("click", function () { show(branchForm); });
  document.getElementById("pf-back").addEventListener("click", function () { show(listWrap); refresh(); });
  document.getElementById("bf-add").addEventListener("click", function () {
    var t = document.querySelector("#path-form input[type=text]");
    var d = document.querySelector("#path-form select");
    var title = t ? t.value.trim() : "";
    if (title) { var l = load(); l.push({ id: Date.now(), title: title, dir: d ? d.value : "-", branches: 1 }); save(l); }
    show(listWrap); refresh();
  });
  document.getElementById("bf-back").addEventListener("click", function () { show(pathForm); });

  tbody.addEventListener("click", function (e) {
    var d = e.target.closest("[data-p-del]");
    if (d) {
      var id = d.getAttribute("data-p-del");
      var p = cache.find(function (x) { return String(x.id) === id; });
      if (p && confirm('حذف "' + p.title + '"؟')) { save(load().filter(function (x) { return String(x.id) !== id; })); refresh(); }
    }
  });

  refresh();
})();
