/* ============================================================
   قائمة اختيار متعدّد — المراحل/الأجزاء/المستويات/الحلقات
   ============================================================ */
(function () {
  "use strict";

  var STAGES = ["روضه", "تمهيدي", "أول ابتدائي", "ثاني ابتدائي", "ثالث ابتدائي", "رابع ابتدائي",
    "خامس ابتدائي", "سادس ابتدائي", "أول متوسط", "ثاني متوسط", "ثالث متوسط",
    "أول ثانوي", "ثاني ثانوي", "ثالث ثانوي", "جامعي", "موظفين", "أمهات"];

  var JUZ = []; for (var j = 1; j <= 30; j++) JUZ.push("الجزء " + j);

  function levels() {
    // المستويات التي أضافها المشرف (تُخزَّن في manar.demo.levels)
    try { var r = JSON.parse(localStorage.getItem("manar.demo.levels") || "[]"); return r.map(function (x) { return typeof x === "string" ? x : (x.name || ""); }).filter(Boolean); } catch (e) { return []; }
  }
  function circles() {
    // الحلقات المضافة: [اسم الحلقة, اسم المعلم]
    try { var r = JSON.parse(localStorage.getItem("manar.demo.circles") || "[]"); return r.map(function (c) { return [c.name || "", c.teacher || ""]; }); } catch (e) { return []; }
  }

  function getItems(key) {
    if (key === "stages") return STAGES.map(function (s) { return { label: s }; });
    if (key === "juz") return JUZ.map(function (s) { return { label: s }; });
    if (key === "levels") return levels().map(function (s) { return { label: s }; });
    if (key === "circles") return circles().map(function (c) { return { label: c[0], sub: c[1], circle: true }; });
    return [];
  }

  function build(el) {
    var key = el.getAttribute("data-msel-items");
    var label = el.getAttribute("data-msel-label") || "اختر";
    var UNITS = { stages: "مرحلة", juz: "جزء", levels: "مستوى", circles: "حلقة" };
    var unit = el.getAttribute("data-msel-unit") || UNITS[key] || "عنصر";
    var items = getItems(key);
    var sel = {};

    var optHtml = items.map(function (it, i) {
      if (it.circle) {
        return '<div class="msel__opt msel__opt--circle" data-i="' + i + '"><span class="chk">✓</span>' +
          '<span class="opt-body"><span class="c-name">' + it.label + '</span><span class="c-teacher">' + (it.sub || "") + '</span></span></div>';
      }
      return '<div class="msel__opt" data-i="' + i + '"><span class="chk">✓</span><span class="lbl">' + it.label + '</span></div>';
    }).join("");

    el.innerHTML =
      '<button type="button" class="msel__btn"><span class="lbl"></span><span class="car">▼</span></button>' +
      '<div class="msel__panel"><div class="msel__actions">' +
      '<button type="button" class="msel__none">إلغاء الكل</button>' +
      '<button type="button" class="msel__all">الكل</button></div>' +
      '<div class="msel__list">' + (optHtml || '<div class="msel__empty">لا توجد عناصر</div>') + '</div></div>';

    var btnLabel = el.querySelector(".msel__btn .lbl");
    function chosen() { return items.filter(function (_, i) { return sel[i]; }); }
    function updateLabel() {
      var ch = chosen(); var c = ch.length;
      if (c === 0) { btnLabel.textContent = label; }
      else if (c <= 3) { btnLabel.textContent = ch.map(function (x) { return x.label; }).join("، "); }
      else { btnLabel.textContent = "تم اختيار " + c + " " + unit; }
      el.classList.toggle("has-sel", c > 0);
      el.setAttribute("data-selected", ch.map(function (x) { return x.label; }).join("|"));
      el.dispatchEvent(new CustomEvent("msel:change", { bubbles: true, detail: { selected: ch.map(function (x) { return x.label; }) } }));
    }
    function refreshOpts() { el.querySelectorAll(".msel__opt").forEach(function (o) { o.classList.toggle("is-sel", !!sel[o.getAttribute("data-i")]); }); }
    updateLabel();

    el.querySelector(".msel__btn").addEventListener("click", function (e) {
      e.stopPropagation();
      // إعادة بناء القوائم الديناميكية (المستويات/الحلقات) عند الفتح
      if ((key === "levels" || key === "circles") && !el.classList.contains("is-open")) {
        items = getItems(key); sel = {};
        var listEl = el.querySelector(".msel__list");
        listEl.innerHTML = items.map(function (it, i) {
          if (it.circle) return '<div class="msel__opt msel__opt--circle" data-i="' + i + '"><span class="chk">✓</span><span class="opt-body"><span class="c-name">' + it.label + '</span><span class="c-teacher">' + (it.sub || "") + '</span></span></div>';
          return '<div class="msel__opt" data-i="' + i + '"><span class="chk">✓</span><span class="lbl">' + it.label + '</span></div>';
        }).join("") || '<div class="msel__empty">لا توجد عناصر</div>';
        bindOpts(); updateLabel();
      }
      document.querySelectorAll(".msel.is-open").forEach(function (x) { if (x !== el) x.classList.remove("is-open"); });
      el.classList.toggle("is-open");
    });
    el.querySelector(".msel__panel").addEventListener("click", function (e) { e.stopPropagation(); });

    function bindOpts() {
      el.querySelectorAll(".msel__opt").forEach(function (o) {
        o.onclick = function () { var i = o.getAttribute("data-i"); sel[i] = !sel[i]; refreshOpts(); updateLabel(); };
      });
    }
    bindOpts();
    el.querySelector(".msel__all").addEventListener("click", function () { items.forEach(function (_, i) { sel[i] = true; }); refreshOpts(); updateLabel(); });
    el.querySelector(".msel__none").addEventListener("click", function () { sel = {}; refreshOpts(); updateLabel(); });
  }

  document.addEventListener("click", function () {
    document.querySelectorAll(".msel.is-open").forEach(function (x) { x.classList.remove("is-open"); });
  });

  function initAll() {
    document.querySelectorAll(".msel:not([data-msel-ready])").forEach(function (el) {
      el.setAttribute("data-msel-ready", "1"); build(el);
    });
  }
  window.KHLEL_MSEL_INIT = initAll;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initAll);
  else initAll();
})();
