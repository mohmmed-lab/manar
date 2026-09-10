/* ============================================================
   بيانات معايير التحكيم — منصة حلقات المنار (تجريبي + Supabase)
   بيانات توضيحية لعرض طريقة العرض.
   ============================================================ */
(function () {
  "use strict";
  var SB = window.KHLEL_SB || null;
  var LS_KEY = "manar.demo.criteria";

  function row(id, title, total) {
    return { id: id, title: title, khata: 2, tanbeeh: 1, taraddod: 0.5, tajweed: 0.5, total: total };
  }
  var SEED = [];

  function loadDemo() { try { var r = localStorage.getItem(LS_KEY); if (r) return JSON.parse(r); } catch (e) {} localStorage.setItem(LS_KEY, JSON.stringify(SEED)); return SEED.slice(); }
  function saveDemo(l) { localStorage.setItem(LS_KEY, JSON.stringify(l)); }

  async function list() {
    if (SB) { try { const { data } = await SB.from("criteria").select("*").order("id"); return data || []; } catch (e) { return []; } }
    return loadDemo();
  }
  async function add(rec) {
    if (SB) { try { const { data } = await SB.from("criteria").insert(rec).select().single(); return data; } catch (e) { return null; } }
    var l = loadDemo(); rec.id = Date.now(); l.push(rec); saveDemo(l); return rec;
  }
  async function remove(id) {
    if (SB) { try { await SB.from("criteria").delete().eq("id", id); return true; } catch (e) { return false; } }
    saveDemo(loadDemo().filter(function (c) { return String(c.id) !== String(id); })); return true;
  }

  window.KHLEL_CRITERIA = { list: list, add: add, remove: remove };
})();
