/* ============================================================
   المجموعات (المرشحين/المعتمدين/المختبرين) — منصة حلقات المنار
   ============================================================ */
(function () {
  "use strict";
  if (!document.getElementById("view-groups")) return;

  var approved = [];
  var examined = [];

  var filtersBase =
    '<button class="searchbar__btn">بحث</button>' +
    '<input class="searchbar__input" type="text" placeholder="البحث" />' +
    '<select class="searchbar__select"><option>الحلقات</option></select>' +
    '<select class="searchbar__select"><option>المرحلة الدراسية</option></select>';
  var filtersExamined =
    '<button class="searchbar__btn">بحث</button>' +
    '<input class="searchbar__input" type="text" placeholder="البحث" />' +
    '<select class="searchbar__select"><option>التقدير</option></select>' +
    '<select class="searchbar__select"><option>الحلقات</option></select>' +
    '<select class="searchbar__select"><option>المرحلة الدراسية</option></select>';

  var pen = '<span class="pen"><svg viewBox="0 0 24 24"><path d="M16.5 3.5l4 4L9 19l-4.5 1 1-4.5z"/><path d="M14 6l4 4"/></svg></span>';
  var IC = {
    del: '<button class="icon-btn icon-del" title="حذف"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>',
    refresh: '<button class="icon-btn icon-refresh" title="تحديث"><svg viewBox="0 0 24 24"><path d="M4.5 9a7.5 7.5 0 0 1 12.9-3.2L20 8"/><path d="M20 4v4h-4"/><path d="M19.5 15a7.5 7.5 0 0 1-12.9 3.2L4 16"/><path d="M4 20v-4h4"/></svg></button>',
    edit: '<button class="icon-btn icon-edit" title="تعديل"><svg viewBox="0 0 24 24"><path d="M16.5 3.5l4 4L9 19l-4.5 1 1-4.5z"/><path d="M14 6l4 4"/></svg></button>'
  };

  var CFG = {
    nominated: {
      title: 'الطلاب المرشحين لمجموعة الإختبار <span class="hl">اختبارات التجاوز</span>',
      filters: filtersBase,
      headers: ["#", "الإسم", "الحلقة", "المعلم", "المسار", "الفرع", "معلم الإختبار", "الإجراءات"],
      empty: true, rows: []
    },
    approved: {
      title: 'الطلاب المعتمدين لمجموعة الإختبار <span class="hl">اختبارات التجاوز</span>',
      filters: filtersBase,
      headers: ["#", "الإسم", "الحلقة", "المعلم", "المسار", "الفرع", "معلم الإختبار", "الإجراءات"],
      rows: approved.map(function (r, i) {
        return '<td class="col-idx">' + (i + 1) + '</td>' +
          '<td class="col-name"><span class="g-name">' + r[0] + '</span></td>' +
          '<td>' + r[1] + '</td>' +
          '<td class="gl-cell g-teacher"><span class="main">' + r[2][0] + '</span><span class="sub">' + r[2][1] + '</span></td>' +
          '<td class="g-teal">' + r[3] + '</td>' +
          '<td class="g-teal">' + r[4] + '</td>' +
          '<td class="gl-cell"><span class="main g-teal-edit"><span class="g-teal">' + r[5][0] + '</span>' + pen + '</span><span class="sub">' + r[5][1] + '</span></td>' +
          '<td><span class="actions">' + IC.del + IC.refresh + IC.edit + '</span></td>';
      })
    },
    examined: {
      title: 'الطلاب المختبرين في مجموعة الإختبار <span class="hl">اختبارات التجاوز</span>',
      filters: filtersExamined,
      headers: ["#", "الإسم", "الحلقة", "المعلم", "معلم الإختبار", "المسار / الفرع", "الدرجة", "التقدير", "التاريخ", "الإجراءات"],
      rows: examined.map(function (r, i) {
        var g = r[5];
        return '<td class="col-idx">' + (i + 1) + '</td>' +
          '<td class="col-name"><span class="g-name">' + r[0] + '</span></td>' +
          '<td>' + r[1] + '</td>' +
          '<td class="g-teacher"><span class="main">' + r[2] + '</span></td>' +
          '<td class="g-teal">' + r[3] + '</td>' +
          '<td class="gl-cell g-teal"><span class="main">- ' + r[4][0] + '</span><span class="sub g-teal">- ' + r[4][1] + '</span></td>' +
          '<td>' + g[0] + ' <span class="' + (g[2] ? "grade-pass" : "grade-fail") + '">' + g[1] + '</span></td>' +
          '<td>' + r[6] + '</td>' +
          '<td>' + r[7] + '</td>' +
          '<td><span class="actions">' + IC.del + '</span></td>';
      })
    }
  };

  var filters = document.getElementById("groups-filters");
  var titleEl = document.getElementById("groups-title");
  var thead = document.getElementById("groups-thead");
  var tbody = document.getElementById("groups-tbody");

  function apply(tab) {
    var c = CFG[tab];
    filters.innerHTML = c.filters;
    titleEl.innerHTML = c.title;
    thead.innerHTML = '<tr><th class="col-idx">#</th>' +
      c.headers.slice(1).map(function (h) { return '<th>' + h + '</th>'; }).join("") + '</tr>';
    if (c.empty) {
      tbody.innerHTML = '<tr><td colspan="' + c.headers.length + '" class="tbl-empty">لا توجد بيانات مسجلة في الوقت الحالي.</td></tr>';
    } else {
      tbody.innerHTML = c.rows.map(function (r) { return '<tr>' + r + '</tr>'; }).join("");
    }
  }

  document.querySelectorAll("#view-groups .tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      document.querySelectorAll("#view-groups .tab").forEach(function (x) { x.classList.remove("is-active"); });
      tab.classList.add("is-active");
      apply(tab.getAttribute("data-gtab"));
    });
  });

  apply("nominated");
})();
