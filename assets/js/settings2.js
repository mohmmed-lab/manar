/* ============================================================
   الإعدادات: تسجيل الطالب + مجموعات التقييم/الأبناء + بيانات المدرسة
   ============================================================ */
(function () {
  "use strict";

  /* ---------- صفحة تسجيل الطالب: قوائم ---------- */
  function fillBox(id, items) { var el = document.getElementById(id); if (el) el.innerHTML = items.map(function (i) { return "<div>" + i + "</div>"; }).join(""); }
  fillBox("reg-stages", []);
  fillBox("reg-circles", []);
  fillBox("reg-levels", []);

  /* ---------- مجموعات التقييم ---------- */
  var egList = document.getElementById("eg-list");
  var egForm = document.getElementById("eg-form");
  if (egList && egForm) {
    var egBody = document.getElementById("eg-tbody");
    var EG = [];
    egBody.innerHTML = EG.map(function (g, i) {
      return '<tr><td class="col-idx">' + (i + 1) + '</td><td class="col-name">' + g.name + '</td>' +
        '<td><span class="actions"><button class="icon-btn icon-list" title="التقييمات" data-eg-open="' + g.name + '"><svg viewBox="0 0 24 24"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg></button>' +
        '<button class="icon-btn icon-edit"><svg viewBox="0 0 24 24"><path d="M16.5 3.5l4 4L9 19l-4.5 1 1-4.5z"/><path d="M14 6l4 4"/></svg></button>' +
        '<button class="icon-btn icon-del"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></span></td></tr>';
    }).join("");
    var evalRows = document.getElementById("eval-rows");
    function evalRow() {
      return '<div class="eval-row"><div class="form-field"><label class="form-field__label">التقييم</label><input class="form-control" placeholder="مثال: ممتاز" /></div>' +
        '<div class="form-field"><label class="form-field__label">من</label><input class="form-control" /></div>' +
        '<div class="form-field"><label class="form-field__label">إلى</label><input class="form-control" /></div>' +
        '<button class="btn-del-outline">حذف</button></div>';
    }
    function renderEvals(n) { evalRows.innerHTML = ""; for (var i = 0; i < n; i++) evalRows.insertAdjacentHTML("beforeend", evalRow()); document.getElementById("eval-num").textContent = n; }
    var num = 2;
    egBody.addEventListener("click", function (e) {
      var o = e.target.closest("[data-eg-open]"); if (o) { document.getElementById("eg-form-name").textContent = o.getAttribute("data-eg-open"); num = 2; renderEvals(num); egList.hidden = true; egForm.hidden = false; window.scrollTo({ top: 0, behavior: "smooth" }); }
    });
    document.getElementById("btn-add-eg").addEventListener("click", function () { document.getElementById("eg-form-name").textContent = "جديدة"; num = 1; renderEvals(num); egList.hidden = true; egForm.hidden = false; });
    document.getElementById("eval-plus").addEventListener("click", function () { num++; renderEvals(num); });
    document.getElementById("eval-minus").addEventListener("click", function () { if (num > 1) { num--; renderEvals(num); } });
    document.getElementById("eval-back").addEventListener("click", function () { egForm.hidden = true; egList.hidden = false; });
    document.getElementById("eval-save").addEventListener("click", function () { egForm.hidden = true; egList.hidden = false; });
    evalRows.addEventListener("click", function (e) { var d = e.target.closest(".btn-del-outline"); if (d && evalRows.children.length > 1) { d.closest(".eval-row").remove(); num--; document.getElementById("eval-num").textContent = num; } });
  }

  /* ---------- مجموعات الأبناء ---------- */
  var cgList = document.getElementById("cg-list");
  var cgForm = document.getElementById("cg-form");
  if (cgList && cgForm) {
    document.getElementById("btn-add-cg").addEventListener("click", function () { cgList.hidden = true; cgForm.hidden = false; window.scrollTo({ top: 0, behavior: "smooth" }); });
    document.getElementById("cg-back").addEventListener("click", function () { cgForm.hidden = true; cgList.hidden = false; });
    document.getElementById("cg-add").addEventListener("click", function () { cgForm.hidden = true; cgList.hidden = false; });
  }
})();
