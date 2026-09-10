/* ============================================================
   بيانات صفحات أوامر سريعة — منصة حلقات المنار (توضيحية)
   ============================================================ */
window.KHLEL_QUICK = (function () {
  // اتجاه المراجعة/الحفظ: [الاسم, الحلقة, الاتجاه]
  var dir_part = [];
  var dir_all = [];

  // مقرر المراجعة: [الاسم, نوع, بداية, نهاية, اتجاه, تبدأ اليوم من, مستوى, هدف, هدفOk, مجموعة]
  var rcurr_part = [];
  var rcurr_all = [];

  // مقرر الحفظ: [الاسم, الحلقة, بداية الحفظ, اتجاه, مستوى, اعتماد, اعتمادOk, مجموعة]
  var mcurr_part = [];
  var mcurr_all = [];

  // توزيع الطلاب: [الحلقة, المعلم, العدد]
  var circles = [];

  // المستويات: طلاب بدون مستوى تعليمي
  var noLevel = [];

  return {
    dir: { part: dir_part, all: dir_all },
    rcurr: { part: rcurr_part, all: rcurr_all },
    mcurr: { part: mcurr_part, all: mcurr_all },
    circles: circles,
    noLevel: noLevel
  };
})();
