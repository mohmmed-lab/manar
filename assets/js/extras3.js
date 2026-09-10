/* ============================================================
   الأوائل + سجل الأحداث — منصة حلقات المنار
   ============================================================ */
(function () {
  "use strict";

  /* ---------- الأوائل ---------- */
  var awGrid = document.getElementById("awael-grid");
  if (awGrid) {
    // [rank, name, circle, [[label,cls,pct], ...]]
    var AW = [];
    awGrid.innerHTML = AW.map(function (a) {
      var stats = a[3].map(function (s) {
        return '<div class="awael-stat ' + s[1] + '"><span class="lbl">' + s[0] + '</span><span class="val">%' + s[2] + '</span></div>';
      }).join("");
      return '<div class="awael-card"><div class="awael-card__rank">' + a[0] + '</div>' +
        '<div class="awael-card__name">' + a[1] + '</div>' +
        '<div class="awael-card__circle">' + a[2] + '</div>' +
        '<div class="awael-stats">' + stats + '</div></div>';
    }).join("");
  }

  /* ---------- سجل الأحداث ---------- */
  var evBody = document.getElementById("events-tbody");
  if (evBody) {
    var USERS = [];
    var TIMES = [];
    evBody.innerHTML = USERS.map(function (u, i) {
      return '<tr><td class="col-idx">' + (i + 1) + '</td>' +
        '<td class="col-name"><span class="ev-action">تسجيل دخول</span></td>' +
        '<td class="ev-user">' + u + '</td>' +
        '<td>حلقات جامع المنار</td>' +
        '<td>' + TIMES[i] + '</td></tr>';
    }).join("");
    // ترقيم الصفحات
    var pager = document.getElementById("events-pager");
    if (pager) {
      var pages = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, "...", 194, 195];
      pager.innerHTML = '<button>‹</button>' + pages.map(function (p) {
        if (p === "...") return '<button class="dots">...</button>';
        return '<button class="' + (p === 1 ? "is-active" : "") + '">' + p + '</button>';
      }).join("") + '<button>›</button>';
      pager.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b || b.classList.contains("dots") || isNaN(+b.textContent)) return;
        pager.querySelectorAll("button").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
      });
    }
  }
})();
