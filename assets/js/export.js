/* ============================================================
   توليد الملفات (Excel / PDF / بطاقات / QR) — منصة حلقات المنار
   يولّد الملفات فعلياً ويعرض البيانات في نافذة معاينة.
   ============================================================ */
(function () {
  "use strict";

  function activeView() { return Array.prototype.slice.call(document.querySelectorAll(".view")).filter(function (v) { return !v.hidden; })[0]; }
  function activeTable() {
    var v = activeView(); if (!v) return null;
    var ts = Array.prototype.slice.call(v.querySelectorAll("table.tbl")).filter(function (t) { return t.offsetParent !== null; });
    return ts[0] || v.querySelector("table.tbl");
  }
  function tableData(t) {
    var headers = Array.prototype.slice.call(t.querySelectorAll("thead th")).map(function (th) { return th.textContent.trim(); });
    var rows = Array.prototype.slice.call(t.querySelectorAll("tbody tr")).map(function (tr) {
      return Array.prototype.slice.call(tr.children).map(function (td) { return td.textContent.replace(/\s+/g, " ").trim(); });
    });
    // remove checkbox/actions columns (empty headers or "الإجراءات")
    var keep = headers.map(function (h) { return h !== "" && h !== "الإجراءات"; });
    headers = headers.filter(function (_, i) { return keep[i]; });
    rows = rows.map(function (r) { return r.filter(function (_, i) { return keep[i]; }); });
    return { headers: headers, rows: rows };
  }

  var FONT = "'Tajawal','Segoe UI',Tahoma,Arial,sans-serif";
  function openWin(title, bodyHtml, extraCss) {
    var w = window.open("", "_blank");
    if (!w) { alert("يرجى السماح بالنوافذ المنبثقة لعرض الملف."); return null; }
    w.document.write('<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>' + title +
      '</title><style>*{box-sizing:border-box}body{font-family:' + FONT + ';margin:0;background:#f3f2ee;color:#3a3733}' +
      '.bar{position:sticky;top:0;background:#fff;border-bottom:1px solid #e6e3dd;padding:12px 20px;display:flex;gap:10px;justify-content:flex-start}' +
      '.bar button{background:#68b3c8;color:#fff;border:none;border-radius:20px;padding:9px 22px;font-family:inherit;font-size:14px;cursor:pointer}' +
      '.bar .g{background:#66615b}@media print{.bar{display:none}body{background:#fff}}' + (extraCss || "") +
      '</style></head><body><div class="bar"><button onclick="window.print()">طباعة / حفظ PDF</button>' +
      '<button class="g" onclick="window.close()">إغلاق</button></div>' + bodyHtml + '</body></html>');
    w.document.close();
    return w;
  }

  /* ---------- Excel (ملف xlsx حقيقي + معاينة) ---------- */
  function exportExcel(title) {
    var t = activeTable(); if (!t || typeof XLSX === "undefined") return;
    var d = tableData(t);
    var aoa = [d.headers].concat(d.rows);
    var ws = XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = d.headers.map(function () { return { wch: 20 }; });
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, title || "بيانات");
    XLSX.writeFile(wb, (title || "export") + ".xlsx");
    // معاينة على شكل جدول Excel
    var css = '.xw{max-width:1100px;margin:22px auto;background:#fff;border:1px solid #d8d5cf;box-shadow:0 6px 24px rgba(0,0,0,.08)}' +
      'table{border-collapse:collapse;width:100%;font-size:13px}' +
      'th,td{border:1px solid #d0cdc7;padding:8px 12px;text-align:center}' +
      'th{background:#217346;color:#fff;font-weight:700}tr:nth-child(even) td{background:#f4f8f5}' +
      '.title{background:#217346;color:#fff;padding:12px 16px;font-size:16px;font-weight:700}';
    var head = '<tr>' + d.headers.map(function (h) { return '<th>' + h + '</th>'; }).join("") + '</tr>';
    var body = d.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join("") + '</tr>'; }).join("");
    openWin("تصدير Excel", '<div class="xw"><div class="title">' + (title || "بيانات") + '</div><table>' + head + body + '</table></div>', css);
  }

  /* ---------- PDF (معاينة مستند + طباعة) ---------- */
  function exportPDF(title) {
    var t = activeTable(); if (!t) return;
    var d = tableData(t);
    var css = '.doc{max-width:1000px;margin:22px auto;background:#fff;border-radius:6px;box-shadow:0 6px 24px rgba(0,0,0,.08);padding:28px 30px}' +
      '.doc h1{text-align:center;color:#4a463f;font-size:22px;margin:0 0 20px}' +
      'table{border-collapse:collapse;width:100%;font-size:13px}' +
      'th,td{border:1px solid #e0ddd6;padding:9px 12px;text-align:center}' +
      'th{background:#faf9f7;color:#4a463f;font-weight:700}';
    var head = '<tr>' + d.headers.map(function (h) { return '<th>' + h + '</th>'; }).join("") + '</tr>';
    var body = d.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join("") + '</tr>'; }).join("");
    openWin("تصدير PDF", '<div class="doc"><h1>' + (title || "تقرير") + '</h1><table>' + head + body + '</table></div>', css);
  }

  /* ---------- بيانات الطلاب (اسم + حلقة) ---------- */
  function studentRows() {
    var t = activeTable(); if (!t) return [];
    return Array.prototype.slice.call(t.querySelectorAll("tbody tr")).map(function (tr) {
      var name = (tr.querySelector(".stu-name,.q-name,.col-name") || {}).textContent || "";
      var cells = tr.querySelectorAll("td");
      var circle = cells[2] ? cells[2].textContent.trim() : "";
      return { name: name.replace(/\s+/g, " ").trim(), circle: circle };
    }).filter(function (s) { return s.name; });
  }
  function qrDataURL(text) {
    if (typeof qrcode === "undefined") return "";
    var q = qrcode(0, "M"); q.addData(text); q.make();
    return q.createDataURL(5, 6);
  }
  // رابط صفحة الطالب لتشفيره في QR (يفتح صفحة الطالب مباشرةً)
  function studentURL(idOrName) {
    var href = location.href.split("#")[0].split("?")[0];
    var base = href.replace(/\/supervisor\/[^\/]*$/, "");
    if (base === href) base = href.replace(/\/[^\/]*$/, "");
    return base + "/student/dashboard.html?student=" + encodeURIComponent(idOrName);
  }
  function studentIdByName(name) {
    try { var l = JSON.parse(localStorage.getItem("manar.demo.students") || "[]");
      var f = l.filter(function (s) { return s.name === name; })[0]; return f ? f.id : name;
    } catch (e) { return name; }
  }

  /* ---------- بطاقات الطلاب ---------- */
  function exportCards() {
    var studs = studentRows();
    var css = '.cards{display:flex;flex-wrap:wrap;gap:16px;justify-content:center;padding:22px}' +
      '.card{width:260px;border:1px solid #d8d5cf;border-radius:10px;background:#fff;padding:16px;text-align:center;box-shadow:0 3px 10px rgba(0,0,0,.06)}' +
      '.card .logo{color:#4a463f;font-size:13px;margin-bottom:8px;font-weight:700}' +
      '.card .nm{color:#4a463f;font-size:16px;font-weight:700;margin:6px 0}' +
      '.card .cir{color:#8a857d;font-size:13px;margin-bottom:10px}' +
      '.card img{width:120px;height:120px}';
    var body = '<div class="cards">' + studs.map(function (s) {
      return '<div class="card"><div class="logo">حلقات جامع المنار</div>' +
        '<div class="nm">' + s.name + '</div><div class="cir">' + s.circle + '</div>' +
        '<img src="' + qrDataURL(studentURL(studentIdByName(s.name))) + '" alt="qr" /></div>';
    }).join("") + '</div>';
    openWin("بطاقات الطلاب", body, css);
  }

  /* ---------- QR للطلاب ---------- */
  function exportQR() {
    var studs = studentRows();
    var css = '.qrs{display:flex;flex-wrap:wrap;gap:18px;justify-content:center;padding:22px}' +
      '.qr{width:180px;text-align:center;background:#fff;border:1px solid #e0ddd6;border-radius:8px;padding:14px}' +
      '.qr img{width:150px;height:150px}.qr .nm{margin-top:8px;color:#4a463f;font-size:13px}';
    var body = '<div class="qrs">' + studs.map(function (s) {
      return '<div class="qr"><img src="' + qrDataURL(studentURL(studentIdByName(s.name))) + '" alt="qr" /><div class="nm">' + s.name + '</div></div>';
    }).join("") + '</div>';
    openWin("QRCODE", body, css);
  }

  /* ---------- ربط الأزرار حسب النص ---------- */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("button, a"); if (!btn) return;
    var txt = btn.textContent.replace(/\s+/g, " ").trim();
    var v = activeView();
    var title = v ? (v.querySelector(".panelhead__title,.students-heading,.quick-title,.att-rec-title,.att-title,.groups-title,.dist-head__title") || {}).textContent : "";
    title = (title || "بيانات").replace(/\s+/g, " ").trim();
    if (/تصدير\s*Excel/i.test(txt)) { e.preventDefault(); exportExcel(title); }
    else if (/تصدير\s*PDF/i.test(txt)) { e.preventDefault(); exportPDF(title); }
    else if (/تصدير بطاقات الطلاب/.test(txt)) { e.preventDefault(); exportCards(); }
    else if (/تصدير\s*QRCODE/i.test(txt)) { e.preventDefault(); exportQR(); }
    else if (txt === "تصدير") { e.preventDefault(); exportExcel(title); }
  });
})();
