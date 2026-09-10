/* ============================================================
   طبقة البيانات التجريبية — حلقات المنار
   ------------------------------------------------------------
   هذه هي الطبقة الوحيدة التي تحتوي حسابات تجريبية.
   عند ربط Supabase لاحقاً: تُلغى هذه الطبقة تلقائياً (لأن
   auth.js يتحقق أولاً من وجود مفاتيح Supabase في config.js).
   الحسابات هنا فارغة تماماً — لا بيانات داخلية، تُصمَّم لاحقاً.
   ============================================================ */

window.KHLEL_DEMO = {
  accounts: {
    supervisor: [
      {
        id: "sup-001",
        name: "مصطفى قدسي",
        email: "supervisor@manar.sa",
        username: "supervisor",
        password: "Manar@2026",   // للعرض التجريبي فقط — يُستبدل بمصادقة Supabase
      },
    ],
    teacher: [
      {
        id: "tea-001",
        name: "محمد قاري عبد الملك",
        email: "teacher@manar.sa",
        username: "teacher",
        password: "Manar@2026",
      },
    ],
    student: [
      {
        id: "s1",
        name: "محمد ناصر الحبيب",
        email: "student@manar.sa",
        username: "student",
        password: "Manar@2026",
      },
    ],
  },

  /* مطابقة المُدخل (بريد أو اسم مستخدم) + كلمة المرور ضمن دور محدد */
  match: function (role, identifier, password) {
    const id = (identifier || "").trim().toLowerCase();
    const list = this.accounts[role] || [];
    return list.find(
      (a) =>
        (a.email.toLowerCase() === id || a.username.toLowerCase() === id) &&
        a.password === password
    ) || null;
  },
};
