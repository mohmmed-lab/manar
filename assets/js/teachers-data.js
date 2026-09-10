/* ============================================================
   بيانات المعلمين — منصة حلقات المنار
   • الوضع التجريبي: بيانات توضيحية في localStorage (CRUD).
   • عند ربط Supabase: تُقرأ من profiles(role=teacher) + حلقاتهم.
   ============================================================ */
(function () {
  "use strict";
  var SB = window.KHLEL_SB || null;
  var LS_KEY = "manar.demo.teachers";

  var SEED = [];

  function loadDemo() {
    try { var raw = localStorage.getItem(LS_KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    localStorage.setItem(LS_KEY, JSON.stringify(SEED));
    return SEED.slice();
  }
  function saveDemo(list) { localStorage.setItem(LS_KEY, JSON.stringify(list)); }

  async function list() {
    if (SB) {
      try {
        const { data } = await SB.from("profiles")
          .select("id,full_name,circles:circles!teacher_id(name)")
          .eq("role", "teacher");
        return (data || []).map(function (r) {
          var c = (r.circles && r.circles[0]) ? r.circles[0].name : null;
          return { id: r.id, name: r.full_name, type: "معلم حلقة", students: 0, capacity: null, circle: c };
        });
      } catch (e) { return []; }
    }
    return loadDemo();
  }

  async function remove(id) {
    if (SB) {
      try { await SB.from("profiles").delete().eq("id", id); return true; } catch (e) { return false; }
    }
    var l = loadDemo().filter(function (t) { return String(t.id) !== String(id); });
    saveDemo(l); return true;
  }

  async function add(rec) {
    if (SB) { try { const { data } = await SB.from("teachers").insert(rec).select().single(); return data; } catch (e) { return null; } }
    var l = loadDemo(); rec.id = Date.now(); l.push(rec); saveDemo(l); return rec;
  }
  async function update(id, patch) {
    if (SB) { try { await SB.from("teachers").update(patch).eq("id", id); return true; } catch (e) { return false; } }
    saveDemo(loadDemo().map(function (x) { return String(x.id) === String(id) ? Object.assign(x, patch) : x; })); return true;
  }
  window.KHLEL_TEACHERS = { list: list, add: add, update: update, remove: remove };
})();
