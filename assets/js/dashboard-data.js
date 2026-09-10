/* ============================================================
   مزوّد بيانات لوحة تحكم المشرف — منصة حلقات المنار
   ------------------------------------------------------------
   • عند ربط Supabase: يجلب الأرقام الحقيقية (حلقات/طلاب/معلمون)،
     وتوزيع الطلاب على الأجزاء (١..٣٠)، وزيارات سجل إنجاز الطالب.
   • في الوضع التجريبي (بلا مفاتيح): يُعيد أصفاراً وقوائم فارغة —
     لا بيانات وهمية إطلاقاً.
   ============================================================ */
(function () {
  "use strict";
  var SB = window.KHLEL_SB || null;

  async function counts() {
    if (!SB) {
      // في الوضع التجريبي: تُحسب من سجلات الحلقات الفعلية (لا أرقام وهمية ثابتة)
      try {
        var raw = localStorage.getItem("manar.demo.circles");
        var circles = raw ? JSON.parse(raw) : [];
        var students = circles.reduce(function (s, c) { return s + (c.students || 0); }, 0);
        var teachers = {};
        circles.forEach(function (c) { if (c.teacher) teachers[c.teacher] = 1; });
        return { circles: circles.length, students: students, teachers: Object.keys(teachers).length };
      } catch (e) {
        return { circles: 0, students: 0, teachers: 0 };
      }
    }
    try {
      const [c, s, t] = await Promise.all([
        SB.from("circles").select("*", { count: "exact", head: true }),
        SB.from("students").select("*", { count: "exact", head: true }),
        SB.from("profiles").select("*", { count: "exact", head: true }).eq("role", "teacher"),
      ]);
      return {
        circles: c.count || 0,
        students: s.count || 0,
        teachers: t.count || 0,
      };
    } catch (e) {
      return { circles: 0, students: 0, teachers: 0 };
    }
  }

  // مصفوفة من 30 عنصراً: عدد الطلاب في كل جزء (الفهرس 0 = الجزء 1)
  async function studentsPerJuz() {
    var arr = new Array(30).fill(0);
    if (!SB) return arr;
    try {
      const { data, error } = await SB
        .from("students")
        .select("current_juz")
        .not("current_juz", "is", null);
      if (error || !data) return arr;
      data.forEach(function (row) {
        var j = row.current_juz;
        if (j >= 1 && j <= 30) arr[j - 1] += 1;
      });
      return arr;
    } catch (e) {
      return arr;
    }
  }

  // زيارات سجل إنجاز الطالب: لكل طالب (اسم، عدد الزيارات، آخر تاريخ)
  async function visits(limit) {
    if (!SB) return [];
    try {
      const { data, error } = await SB
        .from("achievement_record_visits")
        .select("created_at, students(full_name)")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error || !data) return [];
      var map = {};
      data.forEach(function (row) {
        var name = row.students ? row.students.full_name : "—";
        if (!map[name]) map[name] = { student: name, visits: 0, last: row.created_at };
        map[name].visits += 1;
        if (new Date(row.created_at) > new Date(map[name].last)) map[name].last = row.created_at;
      });
      var list = Object.keys(map).map(function (k) { return map[k]; });
      list.sort(function (a, b) { return new Date(b.last) - new Date(a.last); });
      return list.slice(0, limit || 5);
    } catch (e) {
      return [];
    }
  }

  window.KHLEL_DASH = { counts: counts, studentsPerJuz: studentsPerJuz, visits: visits };
})();
