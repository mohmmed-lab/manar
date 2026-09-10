/* ============================================================
   ملخص الحلقات (رسوم) + البريد + النتائج — منصة حلقات المنار
   ============================================================ */
(function () {
  "use strict";

  /* ---------- ملخص الحلقات (رسوم بيانية SVG) ---------- */
  var chartsGrid = document.getElementById("charts-grid");
  if (chartsGrid && window.KHLEL_QUICK) {
    var LEG = [
      ["التحضير", "#dc3545"], ["هدف التحضير", "#8a857d"], ["مقرر التثبيت", "#5aacc4"], ["هدف التثبيت", "#8a857d"],
      ["مقرر المراجعة", "#e8b04a"], ["هدف المراجعة", "#8a857d"], ["مقرر الحفظ", "#7ac29a"], ["هدف الحفظ", "#8a857d"]
    ];
    function chart(count, maxV) {
      var W = 520, H = 200, pad = 34, top = 14;
      var steps = 4, ticks = "";
      for (var i = 0; i <= steps; i++) {
        var val = Math.round(maxV / steps * (steps - i));
        var y = top + (H - top - pad) * i / steps;
        ticks += '<line x1="' + pad + '" y1="' + y + '" x2="' + (W - 10) + '" y2="' + y + '" stroke="#eee" />' +
                 '<text x="' + (pad - 6) + '" y="' + (y + 4) + '" font-size="11" fill="#9a958d" text-anchor="end">' + val + '</text>';
      }
      var bh = (H - top - pad) * (count / (maxV || 1));
      var bx = W / 2 - 28, by = (H - pad) - bh;
      return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%">' + ticks +
        '<rect x="' + bx + '" y="' + by + '" width="56" height="' + bh + '" fill="#9a958d" />' +
        '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - 10) + '" y2="' + (H - pad) + '" stroke="#ccc" /></svg>';
    }
    var legHtml = '<div class="chart-legend">' + LEG.map(function (l) { return '<span><i style="background:' + l[1] + '"></i>' + l[0] + '</span>'; }).join("") + '</div>';
    chartsGrid.innerHTML = window.KHLEL_QUICK.circles.map(function (c) {
      var maxV = c[2] > 15 ? 20 : 15;
      var nm = c[0].replace(/^(\S+)\s+(.*)$/, '$1 <b style="color:#68b3c8">$2</b>');
      return '<div class="chart-card"><div class="chart-card__title">' + nm + '</div>' +
        '<div class="chart-card__teacher">' + c[1] + '</div>' + chart(c[2], maxV) + legHtml + '</div>';
    }).join("");
  }

  /* ---------- البريد ---------- */
  var mailList = document.getElementById("mail-list");
  var mailForm = document.getElementById("mail-form");
  if (mailList && mailForm) {
    var RECIPIENTS = [];
    var mbox = document.getElementById("mail-recipients");
    function fillRecipients() { if (mbox) mbox.innerHTML = '<option disabled>يرجى اختيار مستقبل</option>' + RECIPIENTS.map(function (r) { return '<option>' + r + '</option>'; }).join(""); }
    document.getElementById("mail-compose").addEventListener("click", function () { fillRecipients(); mailList.hidden = true; mailForm.hidden = false; window.scrollTo({ top: 0, behavior: "smooth" }); });
    document.getElementById("mail-back").addEventListener("click", function () { mailForm.hidden = true; mailList.hidden = false; });
    document.getElementById("mail-send").addEventListener("click", function () { mailForm.hidden = true; mailList.hidden = false; });
  }

  /* ---------- النتائج ---------- */
  var resBody = document.getElementById("results-tbody");
  if (resBody) {
    var RESULTS = [];
    resBody.innerHTML = RESULTS.map(function (r, i) {
      return '<tr><td class="col-idx">' + (i + 1) + '</td>' +
        '<td class="col-name"><span class="g-name">' + r[0] + '</span></td>' +
        '<td>' + r[1] + '</td>' +
        '<td class="g-teacher"><span class="main">' + r[2] + '</span></td>' +
        '<td class="g-teal">' + r[3] + '</td>' +
        '<td class="gl-cell g-teal"><span class="main">- ' + r[4][0] + '</span><span class="sub g-teal">- ' + r[4][1] + '</span></td>' +
        '<td>' + r[5][0] + ' <span class="' + (r[5][2] ? "grade-pass" : "grade-fail") + '">' + r[5][1] + '</span></td>' +
        '<td>' + r[6] + '</td>' +
        '<td>' + r[7] + '</td>' +
        '<td><span class="actions"><button class="icon-btn icon-del" title="حذف"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></span></td></tr>';
    }).join("");
    document.querySelectorAll("#view-results .tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        document.querySelectorAll("#view-results .tab").forEach(function (x) { x.classList.remove("is-active"); });
        tab.classList.add("is-active");
      });
    });
  }
})();
