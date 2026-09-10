/* ============================================================
   إعدادات منصة حلقات المنار
   ------------------------------------------------------------
   الوضع الحالي: تجريبي (localStorage) — يعمل بروتوكول file:// مباشرةً.

   ► لتفعيل الربط بقاعدة بيانات Supabase لاحقاً:
     ١) أنشئ مشروعاً على supabase.com.
     ٢) انسخ (Project URL) و (anon public key) من: Settings ← API.
     ٣) ضعهما في الحقلين أدناه.
     المفتاح anon عام ومخصّص للعميل (آمن للوضع في الكود).
     بمجرّد تعبئتهما يتحوّل الموقع تلقائياً من الوضع التجريبي
     إلى المصادقة الحقيقية دون أي تعديل في صفحات HTML.
   ============================================================ */

window.KHLEL_CONFIG = {
  SUPABASE_URL: "",       // مثال: "https://xxxx.supabase.co"
  SUPABASE_ANON_KEY: "",  // مثال: "eyJhbGciOi..."

  // مسارات لوحات التحكم
  ROUTES: {
    supervisorDashboard: "supervisor/dashboard.html",
    teacherDashboard:    "teacher/dashboard.html",
    studentDashboard:    "student/dashboard.html",
  },
};

/* هل نحن في الوضع التجريبي؟ (لا توجد مفاتيح Supabase) */
window.KHLEL_CONFIG.isDemo = function () {
  return !this.SUPABASE_URL || !this.SUPABASE_ANON_KEY;
}.bind(window.KHLEL_CONFIG);
