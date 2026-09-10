/* ============================================================
   التقارير: إنجاز اليوم / إنجاز الحلقات / التقارير الأسبوعية
   تعيد استخدام بطاقات الإنجاز من reg.js
   ============================================================ */
(function () {
  "use strict";
  if (!window.KHLEL_REG) return;
  var R = window.KHLEL_REG;

  function fill(id, data) {
    var el = document.getElementById(id); if (!el) return;
    el.innerHTML = R.stats(data.stats) + (data.extra || "") + data.rows.map(R.row).join("");
  }

  // إنجاز اليوم — بيانات يومية بدون عنوان اليوم
  var eltDay = document.getElementById("ach-daily-body");
  if (eltDay) fill("ach-daily-body", R.daily);

  // إنجاز الحلقات — نفس البطاقات
  var eltCirc = document.getElementById("ach-circles-body");
  if (eltCirc) fill("ach-circles-body", R.daily);

  // التقارير الأسبوعية — أزرار الأسابيع + بطاقات أسبوعية
  var eltWeek = document.getElementById("ach-weekly-body");
  if (eltWeek) {
    fill("ach-weekly-body", R.weekly);
    document.querySelectorAll("#view-weekly .week-btn").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll("#view-weekly .week-btn").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
      });
    });
  }
})();
