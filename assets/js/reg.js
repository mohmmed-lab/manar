/* ============================================================
   متابعة التسجيل (اليومي/الأسبوعي) — بيانات + مولّد
   بطاقة: [العنوان, الإجمالي, المنجز, النسبة, حبوب|null]
   حبوب: [[أحمر,%],[أصفر,%],[أخضر,%]]
   ============================================================ */
(function () {
  "use strict";

  var daily = {
    stats: [],
    rows: []
  };

  var weekly = {
    stats: [],
    rows: [
      { name: "عبد الرحمن محمد عبد المولى", circle: "حلقة البشرى", count: 15, cards: [
        ["المراجعة", 52, 52, 100, [[1, "%6.7"], [5, "%33.3"], [9, "%60.0"]]],
        ["التثبيت", 20, 17, 85, [[10, "%66.7"], [5, "%33.3"], [0, "%0.0"]]],
        ["الحفظ", 52, 27, 52, [[5, "%33.3"], [5, "%33.3"], [5, "%33.3"]]],
        ["التحضير", 75, 73, 97, null]
      ] }
    ]
  };

  function card(c) {
    var tri = c[3] >= 100 ? "green" : "orange";
    var pills = "";
    if (c[4]) {
      var p = c[4], cls = ["red", "yellow", "green"];
      pills = '<div class="ach-pills">' + p.map(function (x, i) {
        return '<div class="ach-pill"><span class="pill pill--' + cls[i] + '">' + x[0] + '</span>' +
               '<span class="pct pct--' + cls[i] + '">' + x[1] + '</span></div>';
      }).join("") + '</div>';
    }
    return '<div class="ach-card"><div class="ach-corner ach-corner--' + tri + '"></div>' +
      '<div class="ach-card__title">' + c[0] + '</div>' +
      '<div class="ach-card__frac">' + c[1] + ' / ' + c[2] + '</div>' +
      '<div class="ach-card__pct">%' + c[3] + '</div>' + pills + '</div>';
  }

  function row(r) {
    return '<div class="reg-row">' +
      '<div class="reg-teacher"><div class="reg-teacher__name">' + r.name + '</div>' +
      '<div class="reg-teacher__circle">' + r.circle + '</div>' +
      '<div class="reg-teacher__count">عدد الطلاب: ' + r.count + '</div></div>' +
      '<div class="reg-cards">' + r.cards.map(card).join("") + '</div></div>';
  }

  function stats(arr) {
    return '<div class="reg-stats">' + arr.map(function (s) {
      return '<div class="reg-stat reg-stat--' + s.cls + '">' +
        '<div class="reg-stat__pct">' + s.pct + '</div>' +
        '<div class="reg-stat__text"><div class="reg-stat__label">' + s.label + '</div>' +
        '<div class="reg-stat__frac">' + s.frac + '</div></div></div>';
    }).join("") + '</div>';
  }

  function fill(id, data) {
    var el = document.getElementById(id); if (!el) return;
    el.innerHTML = stats(data.stats) + (data.extra || "") + data.rows.map(row).join("");
  }

  // أزرار الأسابيع للأسبوعي
  weekly.extra = '<div class="week-btns">' +
    [1, 2, 3, 4, 5, 6, 7].map(function (n) {
      return '<button class="week-btn' + (n === 6 ? " is-active" : "") + '">' + n + '</button>';
    }).join("") + '</div>';

  fill("reg-daily-body", daily);
  fill("reg-weekly-body", weekly);

  // إتاحة المولّد لصفحات التقارير
  window.KHLEL_REG = { daily: daily, weekly: weekly, stats: stats, row: row, fill: fill, weekBtns: weekly.extra };

  // تفعيل زر الأسبوع
  document.querySelectorAll("#view-regweekly .week-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#view-regweekly .week-btn").forEach(function (x) { x.classList.remove("is-active"); });
      b.classList.add("is-active");
    });
  });
})();
