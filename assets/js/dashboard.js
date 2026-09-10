/* ============================================================
   تفاعلات القائمة الجانبية — منصة حلقات المنار
   • عنصر مباشر (بلا مدرَج): يصبح مُفعَّلاً (برتقالي + مثلث).
   • عنصر يندرج تحته أشياء: الضغط عليه يفتح/يطوي فقط دون تلوين.
   • عنصر مُدرَج: يُفعّل نفسه (برتقالي + مثلث) ويلوّن العنصر الرئيسي.
   ============================================================ */
(function () {
  "use strict";

  function clearActive() {
    document.querySelectorAll(".nav-item.is-active, .nav-subitem.is-active")
      .forEach(function (n) { n.classList.remove("is-active"); });
    document.querySelectorAll(".nav-item--group.is-parent-active")
      .forEach(function (n) { n.classList.remove("is-parent-active"); });
  }

  // تبديل الصفحات داخل المحتوى (إن وُجدت)
  function showView(name) {
    var views = document.querySelectorAll(".view");
    if (!views.length) return;
    views.forEach(function (v) { v.hidden = true; });
    var el = document.getElementById("view-" + (name || "empty"));
    (el || document.getElementById("view-empty") || views[0]).hidden = false;
  }

  // المجموعات: فتح/طي فقط (بدون تفعيل لون)
  document.querySelectorAll(".nav-item--group").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      btn.classList.toggle("is-open");
      var sub = btn.nextElementSibling;
      if (sub && sub.classList.contains("nav-sub")) sub.classList.toggle("is-open");
    });
  });

  // العناصر المباشرة (غير المجموعات): تفعيل
  document.querySelectorAll(".nav-item:not(.nav-item--group)").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      clearActive();
      a.classList.add("is-active");
      showView(a.getAttribute("data-view") || "empty");
      document.body.classList.remove("sidebar-open");
    });
  });

  // العناصر المدرَجة: تفعيلها + تلوين العنصر الرئيسي
  document.querySelectorAll(".nav-subitem").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      clearActive();
      a.classList.add("is-active");
      var sub = a.closest(".nav-sub");
      var parent = sub ? sub.previousElementSibling : null;
      if (parent && parent.classList.contains("nav-item--group")) {
        parent.classList.add("is-parent-active");
        parent.classList.add("is-open");
        sub.classList.add("is-open");
      }
      showView(a.getAttribute("data-view") || "empty");
      document.body.classList.remove("sidebar-open");
    });
  });

  // قائمة الجوال
  var ham = document.getElementById("hamburger");
  var overlay = document.getElementById("overlay");
  if (ham) ham.addEventListener("click", function () {
    document.body.classList.toggle("sidebar-open");
  });
  if (overlay) overlay.addEventListener("click", function () {
    document.body.classList.remove("sidebar-open");
  });
})();
