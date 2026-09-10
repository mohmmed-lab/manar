/* ============================================================
   إدارة الأدوار + دعوة مستخدم — منصة حلقات المنار
   ============================================================ */
(function () {
  "use strict";
  if (!document.getElementById("users-list")) return;

  var listWrap = document.getElementById("users-list");
  var userForm = document.getElementById("user-form");
  var rolesList = document.getElementById("roles-list");
  var roleForm = document.getElementById("role-form");
  var inviteUser = document.getElementById("invite-user-page");

  function show(el) {
    [listWrap, userForm, rolesList, roleForm, inviteUser].forEach(function (x) { if (x) x.hidden = (x !== el); });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // مصفوفة الصلاحيات: [الفئة, [صلاحيات...]]
  var MATRIX = [
    ["الدورات", ["معاينة الدورات", "إضافة دورة", "تعديل الدورة", "حذف الدورة"]],
    ["الحلقات", ["معاينة الحلقات", "إضافة حلقة", "تعديل الحلقة", "حذف الحلقة"]],
    ["المعلمون", ["معاينة المعلمين", "إضافة معلم", "تعديل المعلم", "حذف المعلم"]],
    ["الطلاب", ["معاينة الطلاب", "إضافة طالب", "تعديل الطالب", "حذف الطالب"]],
    ["المستخدمين", ["معاينة المستخدمين", "إضافة مستخدم", "تعديل المستخدم", "حذف المستخدم"]],
    ["الأدوار", ["معاينة الأدوار", "إضافة دور", "تعديل الدور", "حذف الدور"]],
    ["أوامر سريعة :: توزيع الطلاب", ["معاينة توزيع الطلاب", "تعديل توزيع الطلاب"]],
    ["أوامر سريعة :: المستويات التعليمية", ["معاينة المستويات التعليمية", "تعديل المستويات التعليمية"]],
    ["أوامر سريعة :: إشعارات التحضير", ["معاينة إشعارات التحضير", "تعديل إشعارات التحضير"]],
    ["إنجاز اليوم", ["معاينة إنجاز اليوم"]],
    ["إنجاز الحلقات", ["معاينة إنجاز الحلقات"]],
    ["سجل التحضير", ["معاينة سجل التحضير"]],
    ["تحضير اليوم", ["معاينة تحضير اليوم", "إضافة تحضير اليوم", "تسجيل الحضور الجماعي", "تسجيل الغياب الجماعي", "تسجيل الإجازة جماعي"]],
    ["التقارير الأسبوعية", ["معاينة التقارير الأسبوعية"]],
    ["سجل الأحداث", ["معاينة سجل الأحداث"]],
    ["إدارة النقل", ["معاينة إدارة النقل"]],
    ["السائقين", ["إضافة السائقين", "تعديل السائقين", "معاينة السائقين", "حذف السائقين"]],
    ["رسائل الواتساب", ["إتصال/إلغاء الإتصال بالواتساب", "معاينة رسائل الواتساب", "إرسال رسائل يدوية", "تعديل رسائل الواتساب"]],
    ["إنضمام إلى دورة", ["إضافة إنضمام إلى دورة", "تعديل إنضمام إلى دورة", "معاينة إنضمام إلى دورة", "حذف إنضمام إلى دورة", "قبول إنضمام إلى دورة"]]
  ];
  var mtx = document.getElementById("role-matrix");
  if (mtx) {
    mtx.innerHTML = MATRIX.map(function (r) {
      var perms = r[1].map(function (p) { return '<label class="role-perm"><input type="checkbox" /><span>' + p + '</span></label>'; }).join("");
      return '<div class="role-row"><div class="role-cat">' + r[0] + '</div><div class="role-perms">' + perms + '</div></div>';
    }).join("");
  }

  // زر الأدوار
  var rolesBtn = document.getElementById("btn-roles");
  if (rolesBtn) rolesBtn.addEventListener("click", function () { show(rolesList); });
  var rolesBack = document.getElementById("roles-back"); if (rolesBack) rolesBack.addEventListener("click", function () { show(listWrap); });
  var addRole = document.getElementById("btn-add-role"); if (addRole) addRole.addEventListener("click", function () { show(roleForm); });
  var roleBack = document.getElementById("rf-back"); if (roleBack) roleBack.addEventListener("click", function () { show(rolesList); });
  var roleSave = document.getElementById("rf-save"); if (roleSave) roleSave.addEventListener("click", function () { show(rolesList); });

  // زر دعوة مستخدم
  var inviteBtn = document.getElementById("btn-invite-user");
  if (inviteBtn) inviteBtn.addEventListener("click", function () { show(inviteUser); });
  var invBack = document.getElementById("iu-back"); if (invBack) invBack.addEventListener("click", function () { show(listWrap); });
  var invSubmit = document.getElementById("iu-submit"); if (invSubmit) invSubmit.addEventListener("click", function () { show(listWrap); });
})();
