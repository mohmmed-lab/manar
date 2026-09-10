/* ============================================================
   سجل التحضير + تحضير اليوم — منصة حلقات المنار (توضيحي)
   ============================================================ */
(function () {
  "use strict";

  var STCLS = { "حاضر": "att-present", "غائب": "att-absent", "متأخر": "att-late", "مستأذن": "att-excused" };

  /* ---------- سجل التحضير ---------- */
  var attRec = [];
  var recBody = document.getElementById("attrec-tbody");
  if (recBody) {
    recBody.innerHTML = attRec.map(function (r) {
      var days = r[1].map(function (s) { return '<td><span class="' + STCLS[s] + '">' + s + '</span></td>'; }).join("");
      var tot = r[2].map(function (n) { return '<td>' + n + '</td>'; }).join("");
      return '<tr><td class="col-check"><input type="checkbox" class="row-check" /></td>' +
        '<td class="col-name"><span class="q-name">' + r[0] + '</span></td>' + days + tot + '</tr>';
    }).join("");
    // أزرار الأسبوع
    document.querySelectorAll("#view-attrec .week-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll("#view-attrec .week-btn").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
      });
    });
  }

  /* ---------- تحضير اليوم ---------- */
  var todayRows = [];
  var COUNTERS = [
    ["الحضور", 60, "ح"], ["المتأخرون", 4, "ت"], ["الغياب", 17, "غ"],
    ["المستأذنون", 19, "س"], ["إجازة", 0, ""], ["بدون تحضير", 0, ""]
  ];
  var tBody = document.getElementById("today-tbody");
  var tTitle = document.getElementById("today-list-title");
  var tCounters = document.getElementById("today-counters");

  function letters(active) {
    var L = ["غ", "س", "ت", "ح"];
    var html = L.map(function (x) {
      return '<span class="att-letter' + (x === active ? " is-active" : "") + '">' + x + '</span>';
    }).join("");
    return '<span class="att-letters"><span class="att-clear">✕</span>' + html + '</span>';
  }

  function renderToday(tab) {
    var c = COUNTERS[tab];
    if (tTitle) tTitle.textContent = c[0];
    if (tBody) tBody.innerHTML = todayRows.map(function (r, i) {
      return '<tr><td class="col-idx">' + (i + 1) + '</td>' +
        '<td class="col-name"><span class="q-name">' + r[0] + '</span></td>' +
        '<td>' + r[1] + '</td>' +
        '<td>' + r[2] + '</td>' +
        '<td>' + letters(c[2]) + '</td></tr>';
    }).join("");
  }

  if (tCounters) {
    tCounters.innerHTML = COUNTERS.map(function (c, i) {
      return '<span class="att-counter' + (i === 0 ? " is-active" : "") + '" data-ci="' + i + '">' +
        '<span class="att-badge">' + c[1] + '</span>' + c[0] + '</span>';
    }).join("");
    tCounters.querySelectorAll(".att-counter").forEach(function (el) {
      el.addEventListener("click", function () {
        tCounters.querySelectorAll(".att-counter").forEach(function (x) { x.classList.remove("is-active"); });
        el.classList.add("is-active");
        renderToday(+el.getAttribute("data-ci"));
      });
    });
    renderToday(0);
  }
})();
