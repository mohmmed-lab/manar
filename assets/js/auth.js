/* ============================================================
   منطق تسجيل الدخول — حلقات المنار
   ------------------------------------------------------------
   • الوضع التجريبي: يتحقق من تعبئة الحقول ثم يخزّن جلسة محلية.
   • عند إضافة مفاتيح Supabase في config.js: بدّل محتوى الدالة
     signIn() بنداء supabase.auth.signInWithPassword فقط، دون
     تغيير أي شيء في صفحات الـ HTML.
   ============================================================ */

(function () {
  "use strict";

  const cfg = window.KHLEL_CONFIG || {};
  const SESSION_KEY = "manar.session";

  /* -------- أدوات مساعدة -------- */
  function saveSession(session, remember) {
    const store = remember ? localStorage : sessionStorage;
    store.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function getSession() {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  /* -------- الدخول -------- */
  async function signIn({ identifier, password, role }) {
    if (!identifier.trim() || !password.trim()) {
      return { ok: false, message: "الرجاء تعبئة جميع الحقول." };
    }

    // (١) الوضع الحقيقي: Supabase — يُفعَّل تلقائياً عند إضافة المفاتيح
    if (!cfg.isDemo() && window.KHLEL_SB) {
      try {
        const { data, error } = await window.KHLEL_SB.auth.signInWithPassword({
          email: identifier.trim(),
          password: password,
        });
        if (error || !data || !data.user) {
          return { ok: false, message: "بيانات الدخول غير صحيحة." };
        }
        // لاحقاً: يمكن جلب الدور من جدول profiles والتحقق منه هنا.
        return {
          ok: true,
          message: "تم تسجيل الدخول بنجاح.",
          session: {
            id: data.user.id,
            name: data.user.email,
            identifier: data.user.email,
            role,
            at: Date.now(),
          },
        };
      } catch (e) {
        return { ok: false, message: "تعذّر الاتصال بالخادم." };
      }
    }

    // (٢) الوضع التجريبي: التحقق من الحسابات المحلية
    await new Promise((r) => setTimeout(r, 300)); // محاكاة زمن الشبكة
    const demo = window.KHLEL_DEMO;
    const account = demo ? demo.match(role, identifier, password) : null;
    if (!account) {
      return { ok: false, message: "بيانات الدخول غير صحيحة." };
    }
    return {
      ok: true,
      message: "تم تسجيل الدخول بنجاح.",
      session: {
        id: account.id,
        name: account.name,
        identifier: account.email,
        role,
        at: Date.now(),
      },
    };
  }

  /* -------- ربط النموذج بالصفحة -------- */
  function bindForm(formId, role, redirectRoute) {
    const form = document.getElementById(formId);
    if (!form) return;

    const notice = form.querySelector(".notice");
    const submitBtn = form.querySelector('[type="submit"]');

    function showNotice(text, ok) {
      if (!notice) return;
      notice.textContent = text;
      notice.className = "notice is-visible " + (ok ? "notice--ok" : "notice--err");
    }

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      const data = new FormData(form);
      const identifier = (data.get("identifier") || "").toString();
      const password = (data.get("password") || "").toString();
      const remember = form.querySelector('[name="remember"]')?.checked || false;

      submitBtn.disabled = true;
      const original = submitBtn.textContent;
      submitBtn.textContent = "جارٍ الدخول…";

      const res = await signIn({ identifier, password, role });

      submitBtn.disabled = false;
      submitBtn.textContent = original;

      if (!res.ok) {
        showNotice(res.message, false);
        return;
      }

      saveSession(res.session, remember);
      showNotice(res.message, true);

      // عند تجهيز اللوحة لاحقاً سيتم التوجيه إليها:
      const route = cfg.ROUTES?.[redirectRoute];
      if (route && route !== "#") {
        setTimeout(() => (window.location.href = route), 700);
      }
    });
  }

  /* واجهة عامة بسيطة */
  window.KHLEL_AUTH = { bindForm, getSession };
})();
