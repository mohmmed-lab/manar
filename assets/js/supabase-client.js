/* ============================================================
   تهيئة عميل Supabase — منصة حلقات المنار
   ------------------------------------------------------------
   • يقرأ المفاتيح من config.js.
   • إن كانت المفاتيح فارغة يبقى النظام في الوضع التجريبي.
   • عند تعبئة الرابط والمفتاح العام (anon) يُنشَأ العميل تلقائياً
     ويصبح متاحاً عبر window.KHLEL_SB لبقية ملفات المشروع.
   ============================================================ */
(function () {
  "use strict";
  var cfg = window.KHLEL_CONFIG || {};
  window.KHLEL_SB = null;

  var hasKeys = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY;
  var libReady = window.supabase && typeof window.supabase.createClient === "function";

  if (hasKeys && libReady) {
    try {
      window.KHLEL_SB = window.supabase.createClient(
        cfg.SUPABASE_URL,
        cfg.SUPABASE_ANON_KEY
      );
      console.info("Supabase: تم الاتصال.");
    } catch (e) {
      console.warn("Supabase: تعذّر إنشاء العميل، سيُستخدم الوضع التجريبي.", e);
    }
  } else {
    console.info("Supabase: الوضع التجريبي (لم تُضَف المفاتيح بعد).");
  }
})();
