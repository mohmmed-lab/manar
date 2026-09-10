/* ============================================================
   تبويبات الطلاب حسب حالة الدورة
   - توجد دورة نشطة: الطلاب المشاركين في [اسم الدورة] + جميع الطلاب + طلبات التسجيل + طلبات الإنضمام لدورة [اسم الدورة]
   - لا دورة / منتهية: جميع الطلاب + طلبات التسجيل الجديدة (فقط)
   ============================================================ */
(function () {
  "use strict";
  var tabsEl = document.getElementById("students-tabs");
  if (!tabsEl) return;

  function todayStr() {
    var d = new Date(); var m = ("0" + (d.getMonth() + 1)).slice(-2); var day = ("0" + d.getDate()).slice(-2);
    return d.getFullYear() + "-" + m + "-" + day;
  }
  function activeCourse() {
    var list; try { list = JSON.parse(localStorage.getItem("manar.demo.courses") || "[]"); } catch (e) { list = []; }
    var t = todayStr();
    // الدورات النشطة (غير معطّلة ولم تنتهِ)، ثم آخر دورة مسجّلة
    var actives = list.filter(function (c) {
      if (c.active === false) return false;
      if (c.end && c.end !== "-" && c.end < t) return false;   // انتهت
      return true;
    });
    return actives.length ? actives[actives.length - 1] : null;   // آخر دورة مسجّلة
  }

  function reqCount(key) {
    try { return (JSON.parse(localStorage.getItem(key) || "[]") || []).length; } catch (e) { return 0; }
  }

  function badge(n) { return n > 0 ? ' <span class="tab-badge">' + n + '</span>' : ''; }

  function build() {
    var c = activeCourse();
    var newReqs = reqCount("manar.demo.regRequests");   // طلبات التسجيل الجديدة
    var joinReqs = reqCount("manar.demo.joinRequests");  // طلبات الإنضمام لدورة
    if (c) {
      var nm = c.title || c.name || "";
      tabsEl.innerHTML =
        '<div class="tab is-active" data-tab="part">الطلاب المشاركين في ' + nm + '</div>' +
        '<div class="tab" data-tab="all">جميع الطلاب</div>' +
        '<div class="tab" data-tab="new">طلبات التسجيل الجديدة' + badge(newReqs) + '</div>' +
        '<div class="tab" data-tab="join">طلبات الإنضمام لدورة ' + nm + badge(joinReqs) + '</div>';
    } else {
      // لا دورة: تبويبان فقط، «جميع الطلاب» مفعّل
      tabsEl.innerHTML =
        '<div class="tab is-active" data-tab="all">جميع الطلاب</div>' +
        '<div class="tab" data-tab="new">طلبات التسجيل الجديدة' + badge(newReqs) + '</div>';
    }
  }
  build();

  // تبديل التبويب
  tabsEl.addEventListener("click", function (e) {
    var t = e.target.closest(".tab"); if (!t) return;
    tabsEl.querySelectorAll(".tab").forEach(function (x) { x.classList.remove("is-active"); });
    t.classList.add("is-active");
  });

  // إعادة البناء عند تغيّر الدورات (إضافة/حذف)
  window.KHLEL_STUDENT_TABS_REFRESH = build;
})();
