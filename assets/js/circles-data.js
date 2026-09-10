/* ============================================================
   بيانات الحلقات — منصة حلقات المنار
   ------------------------------------------------------------
   • الوضع التجريبي: بيانات وهمية (توضيحية) تُحفظ في localStorage
     ويعمل عليها الإضافة/التعديل/الحذف.
   • عند ربط Supabase: تُقرأ/تُكتب من جدول circles وبروفايلات المعلمين.
   ملاحظة: البيانات التجريبية أدناه للتوضيح فقط وتُستبدل بالحقيقية.
   ============================================================ */
(function () {
  "use strict";
  var SB = window.KHLEL_SB || null;
  var LS_KEY = "manar.demo.circles";

  // بيانات توضيحية (وهمية)
  var SEED = [];

  var DEMO_TEACHERS = [];

  function loadDemo() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    localStorage.setItem(LS_KEY, JSON.stringify(SEED));
    return SEED.slice();
  }
  function saveDemo(list) { localStorage.setItem(LS_KEY, JSON.stringify(list)); }

  async function list() {
    if (SB) {
      try {
        const { data } = await SB.from("circles")
          .select("id,name,category,teacher_id,max_students,profiles:teacher_id(full_name)")
          .order("created_at");
        return (data || []).map(function (r) {
          return {
            id: r.id, name: r.name, category: r.category,
            teacher: r.profiles ? r.profiles.full_name : "—",
            students: 0, capacity: r.max_students
          };
        });
      } catch (e) { return []; }
    }
    return loadDemo();
  }

  async function teachers() {
    if (SB) {
      try {
        const { data } = await SB.from("profiles").select("id,full_name").eq("role", "teacher");
        return (data || []).map(function (t) { return { id: t.id, name: t.full_name }; });
      } catch (e) { return []; }
    }
    // في الوضع التجريبي: اقرأ المعلمين الفعليين الذين أضافهم المشرف
    try {
      var raw = localStorage.getItem("manar.demo.teachers");
      var list = raw ? JSON.parse(raw) : [];
      if (list && list.length) return list.map(function (t) { return { id: t.id, name: t.name }; });
    } catch (e) {}
    return DEMO_TEACHERS.map(function (n, i) { return { id: "t" + i, name: n }; });
  }

  async function add(rec) {
    if (SB) {
      try {
        const { data } = await SB.from("circles").insert({
          name: rec.name, teacher_id: rec.teacherId || null, category: rec.category || null
        }).select().single();
        return data;
      } catch (e) { return null; }
    }
    var l = loadDemo();
    rec.id = Date.now();
    rec.students = rec.students || 0;
    rec.capacity = rec.capacity || null;
    l.push(rec); saveDemo(l); return rec;
  }

  async function update(id, rec) {
    if (SB) {
      try {
        await SB.from("circles").update({
          name: rec.name, teacher_id: rec.teacherId || null, category: rec.category || null
        }).eq("id", id);
        return true;
      } catch (e) { return false; }
    }
    var l = loadDemo();
    var i = l.findIndex(function (c) { return String(c.id) === String(id); });
    if (i >= 0) {
      l[i].name = rec.name;
      l[i].teacher = rec.teacher;
      l[i].category = rec.category;
      saveDemo(l);
    }
    return true;
  }

  async function remove(id) {
    if (SB) {
      try { await SB.from("circles").delete().eq("id", id); return true; }
      catch (e) { return false; }
    }
    var l = loadDemo().filter(function (c) { return String(c.id) !== String(id); });
    saveDemo(l); return true;
  }

  window.KHLEL_CIRCLES = { list: list, teachers: teachers, add: add, update: update, remove: remove };
})();
