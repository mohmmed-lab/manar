/* ============================================================
   المستخدمين — منصة حلقات المنار (قائمة + إضافة مستخدم + أدوار)
   ============================================================ */
(function () {
  "use strict";
  if (!document.getElementById("view-users")) return;
  var U_KEY = "manar.demo.users", R_KEY = "manar.demo.roles";
  var SEED_U = [];
  var SEED_R = [];

  function loadU() { try { var r = localStorage.getItem(U_KEY); if (r) return JSON.parse(r); } catch (e) {} localStorage.setItem(U_KEY, JSON.stringify(SEED_U)); return SEED_U.slice(); }
  function saveU(l) { localStorage.setItem(U_KEY, JSON.stringify(l)); }
  function loadR() { try { var r = localStorage.getItem(R_KEY); if (r) return JSON.parse(r); } catch (e) {} localStorage.setItem(R_KEY, JSON.stringify(SEED_R)); return SEED_R.slice(); }
  function saveR(l) { localStorage.setItem(R_KEY, JSON.stringify(l)); }

  var tbody = document.getElementById("users-tbody");
  var listWrap = document.getElementById("users-list");
  var formWrap = document.getElementById("user-form");
  var rolesBox = document.getElementById("user-roles");

  function render() {
    var users = loadU();
    tbody.innerHTML = users.map(function (u, i) {
      var roles = u.roles.map(function (r) { return '<span class="role-dash">-</span> ' + r; }).join("<br />");
      return '<tr><td class="col-idx">' + (i + 1) + '</td>' +
        '<td class="col-name">' + u.name + '</td>' +
        '<td>' + roles + '</td>' +
        '<td>' + (u.active ? '<span class="status-active">مفعل</span>' : '<span class="status-ended">غير مفعل</span>') + '</td>' +
        '<td></td></tr>';
    }).join("");
  }

  function renderRoles() {
    var roles = loadR();
    rolesBox.innerHTML = roles.map(function (r) {
      return '<label class="uc-item"><input type="checkbox" class="uc-check" /><span>' + r + '</span></label>';
    }).join('<br />');
  }

  function showForm() { renderRoles(); listWrap.hidden = true; formWrap.hidden = false; window.scrollTo({ top: 0, behavior: "smooth" }); }
  function hideForm() { formWrap.hidden = true; listWrap.hidden = false; render(); }

  document.getElementById("btn-add-user").addEventListener("click", showForm);
  document.getElementById("uf-cancel").addEventListener("click", hideForm);
  document.getElementById("uf-submit").addEventListener("click", function () {
    var ins = document.querySelectorAll("#user-form input[type=text]");
    var first = ins[0] ? ins[0].value.trim() : "";
    var last = ins[1] ? ins[1].value.trim() : "";
    var name = (first + " " + last).trim();
    var active = document.querySelector("#user-form .uc-check") ? document.querySelector("#user-form .uc-check").checked : true;
    var roles = Array.prototype.slice.call(document.querySelectorAll("#user-roles input:checked")).map(function (c) { return c.nextElementSibling.textContent; });
    if (name) { var l = loadU(); l.push({ id: Date.now(), name: name, roles: roles, active: active }); saveU(l); }
    hideForm();
  });

  // إضافة دور جديد (يظهر لاحقاً في نموذج إضافة مستخدم)
  document.getElementById("btn-roles").addEventListener("click", function () {
    var name = prompt("اسم الدور الجديد:");
    if (name && name.trim()) {
      var roles = loadR();
      if (roles.indexOf(name.trim()) === -1) { roles.push(name.trim()); saveR(roles); }
      alert('تمت إضافة الدور "' + name.trim() + '". سيظهر ضمن الأدوار عند إضافة مستخدم.');
    }
  });

  render();
})();
