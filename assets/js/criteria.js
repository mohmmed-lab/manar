/* ============================================================
   واجهة معايير التحكيم — منصة حلقات المنار
   ============================================================ */
(function () {
  "use strict";
  if (!document.getElementById("view-criteria") || !window.KHLEL_CRITERIA) return;

  var tbody = document.getElementById("criteria-tbody");
  var listWrap = document.getElementById("criteria-list");
  var formWrap = document.getElementById("criteria-form");
  var cache = [];

  function render(rows) {
    tbody.innerHTML = "";
    rows.forEach(function (c, i) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        '<td class="col-idx">' + (i + 1) + '</td>' +
        '<td class="col-name"><span class="criteria-title">' + c.title + '</span></td>' +
        '<td>' + c.khata + '</td>' +
        '<td>' + c.tanbeeh + '</td>' +
        '<td>' + c.taraddod + '</td>' +
        '<td>' + c.tajweed + '</td>' +
        '<td>' + c.total + '</td>' +
        '<td><span class="actions">' +
          '<button class="icon-btn icon-edit" title="تعديل" data-cr-edit="' + c.id + '"><svg viewBox="0 0 24 24"><path d="M16.5 3.5l4 4L9 19l-4.5 1 1-4.5z"/><path d="M14 6l4 4"/></svg></button>' +
          '<button class="icon-btn icon-del" title="حذف" data-cr-del="' + c.id + '"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '</span></td>';
      tbody.appendChild(tr);
    });
  }
  function refresh() { KHLEL_CRITERIA.list().then(function (r) { cache = r; render(r); }); }

  function showForm() { listWrap.hidden = true; formWrap.hidden = false; window.scrollTo({ top: 0, behavior: "smooth" }); }
  function hideForm() { formWrap.hidden = true; listWrap.hidden = false; refresh(); }

  document.getElementById("btn-add-criteria").addEventListener("click", function () {
    // تفريغ النموذج
    ["cr-title", "cr-total", "cr-khata", "cr-tanbeeh", "cr-taraddod", "cr-tajweed"].forEach(function (id) {
      var el = document.getElementById(id); if (el) el.value = "";
    });
    showForm();
  });
  document.getElementById("cr-cancel").addEventListener("click", hideForm);
  document.getElementById("cr-submit").addEventListener("click", function () {
    var title = (document.getElementById("cr-title").value || "").trim();
    if (!title) { document.getElementById("cr-title").focus(); return; }
    var rec = {
      title: title,
      total: document.getElementById("cr-total").value || "0",
      khata: document.getElementById("cr-khata").value || 0,
      tanbeeh: document.getElementById("cr-tanbeeh").value || 0,
      taraddod: document.getElementById("cr-taraddod").value || 0,
      tajweed: document.getElementById("cr-tajweed").value || 0
    };
    Promise.resolve(KHLEL_CRITERIA.add(rec)).then(hideForm);
  });

  // تفعيل/تعطيل حقول الخصم حسب خانة الاختيار
  document.querySelectorAll("#criteria-form .crit-toggle").forEach(function (chk) {
    chk.addEventListener("change", function () {
      var input = document.getElementById(chk.getAttribute("data-target"));
      if (input) input.disabled = !chk.checked;
    });
  });

  tbody.addEventListener("click", function (e) {
    var dl = e.target.closest("[data-cr-del]");
    if (dl) {
      var id = dl.getAttribute("data-cr-del");
      var c = cache.find(function (x) { return String(x.id) === id; });
      if (c && confirm('حذف "' + c.title + '"؟')) Promise.resolve(KHLEL_CRITERIA.remove(id)).then(refresh);
    }
  });

  refresh();
})();
