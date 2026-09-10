/* ============================================================
   بيانات الدورات الدراسية — منصة حلقات المنار (تجريبي + Supabase)
   البيانات أدناه توضيحية فقط لعرض طريقة العرض.
   ============================================================ */
(function () {
  "use strict";
  var SB = window.KHLEL_SB || null;
  var LS_KEY = "manar.demo.courses";

  var SEED = [
    { id: 1, title: "الفصل الدراسي الأول 1448هـ", students: 0, teachers: 0, start: "2026-08-30", end: "2027-01-07", weeks: "-", days: 5, active: true },
    { id: 2, title: "الفصل الصيفي 1448", students: 0, teachers: 0, start: "2026-06-01", end: "2026-08-15", weeks: "-", days: 5, active: false },
    { id: 3, title: "الفصل الدراسي الثاني 1447هـ", students: 0, teachers: 0, start: "2026-01-20", end: "2026-05-25", weeks: "-", days: 5, active: false },
    { id: 4, title: "الفصل الدراسي الأول 1447هـ", students: 0, teachers: 0, start: "2025-08-24", end: "2025-12-31", weeks: "-", days: 5, active: false },
    { id: 5, title: "صيف 1447هـ", students: 0, teachers: 0, start: "2025-06-01", end: "2025-08-10", weeks: "-", days: 5, active: false },
    { id: 6, title: "الفصل الدراسي الثالث 1446هـ", students: 0, teachers: 0, start: "2025-03-01", end: "2025-05-30", weeks: "-", days: 5, active: false }
  ];
  function loadDemo() { try { var r = localStorage.getItem(LS_KEY); if (r) return JSON.parse(r); } catch (e) {} localStorage.setItem(LS_KEY, JSON.stringify(SEED)); return SEED.slice(); }
  function saveDemo(l) { localStorage.setItem(LS_KEY, JSON.stringify(l)); }

  async function list() {
    if (SB) { try { const { data } = await SB.from("courses").select("*").order("start_date", { ascending: false }); return data || []; } catch (e) { return []; } }
    return loadDemo();
  }
  async function remove(id) {
    if (SB) { try { await SB.from("courses").delete().eq("id", id); return true; } catch (e) { return false; } }
    saveDemo(loadDemo().filter(function (c) { return String(c.id) !== String(id); })); return true;
  }

  async function add(rec) {
    if (SB) { try { const { data } = await SB.from("courses").insert(rec).select().single(); return data; } catch (e) { return null; } }
    var l = loadDemo(); rec.id = Date.now(); l.push(rec); saveDemo(l); return rec;
  }
  async function update(id, patch) {
    if (SB) { try { await SB.from("courses").update(patch).eq("id", id); return true; } catch (e) { return false; } }
    saveDemo(loadDemo().map(function (x) { return String(x.id) === String(id) ? Object.assign(x, patch) : x; })); return true;
  }
  window.KHLEL_COURSES = { list: list, add: add, update: update, remove: remove };
})();
