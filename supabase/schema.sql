-- ============================================================
--  منصة «حلقات المنار» — مخطط قاعدة بيانات Supabase (PostgreSQL)
--  ------------------------------------------------------------
--  هذا الملف يُجمّع فيه كل ما يحتاج قاعدة بيانات مما بنيناه أو
--  سنبنيه لاحقاً. يُنفَّذ داخل Supabase عند مرحلة الربط:
--     Supabase Dashboard ← SQL Editor ← لصق المحتوى ← Run
--
--  ملاحظات:
--   • كل جدول عليه Row Level Security مُفعّلة، والسياسات هنا مبدئية
--     وتُضبط بدقة عند الربط الفعلي.
--   • أعمدة الأوقات UTC، والمعرّفات UUID.
--   • آخر تحديث لهذا المخطط يواكب عناصر القائمة الجانبية الحالية.
-- ============================================================

create extension if not exists "pgcrypto";

-- ============================================================
-- 1) الحسابات والأدوار (profiles) — مرتبطة بمصادقة Supabase
--    الأدوار: supervisor / teacher / student
-- ============================================================
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  username    text unique,
  role        text not null check (role in ('supervisor','teacher','student')),
  phone       text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- 2) بيانات المدرسة (الإعدادات ← بيانات المدرسة)
-- ============================================================
create table if not exists public.school_info (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  logo_url    text,
  address     text,
  phone       text,
  email       text,
  about       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================
-- 3) الدورات
-- ============================================================
create table if not exists public.courses (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  start_date  date,
  end_date    date,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- 4) مجموعات الأبناء (الإعدادات ← مجموعات الأبناء)
-- ============================================================
create table if not exists public.children_groups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- 5) مجموعات التقييم (الإعدادات ← مجموعات التقييم)
-- ============================================================
create table if not exists public.evaluation_groups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  criteria    jsonb,           -- معايير التقييم (نسب/بنود)
  created_at  timestamptz not null default now()
);

-- ============================================================
-- 6) الحلقات
-- ============================================================
create table if not exists public.circles (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  teacher_id    uuid references public.profiles(id) on delete set null,
  course_id     uuid references public.courses(id) on delete set null,
  schedule      text,
  location      text,
  max_students  int,
  created_at    timestamptz not null default now()
);

-- ============================================================
-- 7) الطلاب
-- ============================================================
create table if not exists public.students (
  id                  uuid primary key default gen_random_uuid(),
  full_name           text not null,
  guardian_name       text,
  guardian_phone      text,
  birthdate           date,
  national_id         text,
  current_juz         smallint check (current_juz between 1 and 30), -- الجزء الحالي للطالب (لإحصاء الطلاب لكل جزء)
  circle_id           uuid references public.circles(id) on delete set null,
  children_group_id   uuid references public.children_groups(id) on delete set null,
  evaluation_group_id uuid references public.evaluation_groups(id) on delete set null,
  notes               text,
  is_active           boolean not null default true,
  created_at          timestamptz not null default now()
);

-- ============================================================
-- 8) تسجيل الطالب (الإعدادات ← صفحة تسجيل الطالب)
--    طلبات تسجيل تُراجع ثم تُحوّل إلى students
-- ============================================================
create table if not exists public.registrations (
  id                  uuid primary key default gen_random_uuid(),
  full_name           text not null,
  guardian_name       text,
  guardian_phone      text,
  birthdate           date,
  requested_circle_id uuid references public.circles(id) on delete set null,
  status              text not null default 'pending'
                        check (status in ('pending','approved','rejected')),
  created_at          timestamptz not null default now()
);

-- ============================================================
-- 9) التحضير (التقارير ← سجل التحضير / تحضير اليوم)
-- ============================================================
create table if not exists public.attendance (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null references public.students(id) on delete cascade,
  circle_id    uuid references public.circles(id) on delete set null,
  date         date not null default current_date,
  status       text not null default 'present'
                 check (status in ('present','absent','excused','late')),
  recorded_by  uuid references public.profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  unique (student_id, date)
);

-- ============================================================
-- 10) الإنجاز اليومي (التقارير ← إنجاز اليوم / إنجاز الحلقات + إدارة الإنجاز)
-- ============================================================
create table if not exists public.daily_achievements (
  id                 uuid primary key default gen_random_uuid(),
  student_id         uuid not null references public.students(id) on delete cascade,
  circle_id          uuid references public.circles(id) on delete set null,
  date               date not null default current_date,
  memorization_from  text,        -- من (سورة/آية)
  memorization_to    text,        -- إلى (سورة/آية)
  memorization_pct   numeric(6,2),
  review_text        text,        -- المراجعة
  review_pct         numeric(6,2),
  lines_done         numeric(6,2),-- الأسطر
  lines_pct          numeric(6,2),
  faults             int,         -- أوجه المراجعة / الأخطاء
  attendance_status  text,        -- الحضور
  notes              text,
  recorded_by        uuid references public.profiles(id) on delete set null,
  created_at         timestamptz not null default now()
);

-- ============================================================
-- 11) شاشات البث المباشر (الإعدادات ← شاشات البث المباشر)
-- ============================================================
create table if not exists public.broadcast_screens (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  circle_id   uuid references public.circles(id) on delete set null,
  config      jsonb,          -- إعدادات العرض (لوحة الشرف/العدّاد…)
  is_live     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- 12) الزيارات لسجل إنجاز الطالب (لوحة التحكم)
--     يُسجَّل صف عند فتح مشرف/معلم لسجل إنجاز طالب.
--     لوحة التحكم تعرض لكل طالب: عدد الزيارات + آخر زيارة.
-- ============================================================
create table if not exists public.achievement_record_visits (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.students(id) on delete cascade,
  viewed_by   uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists idx_arv_student on public.achievement_record_visits(student_id);
create index if not exists idx_arv_created on public.achievement_record_visits(created_at desc);

-- ============================================================
-- تفعيل Row Level Security على كل الجداول
-- ============================================================
alter table public.profiles           enable row level security;
alter table public.school_info         enable row level security;
alter table public.courses             enable row level security;
alter table public.children_groups     enable row level security;
alter table public.evaluation_groups   enable row level security;
alter table public.circles             enable row level security;
alter table public.students            enable row level security;
alter table public.registrations       enable row level security;
alter table public.attendance          enable row level security;
alter table public.daily_achievements  enable row level security;
alter table public.broadcast_screens   enable row level security;
alter table public.achievement_record_visits enable row level security;

-- ------------------------------------------------------------
-- سياسات مبدئية (تُضبط لاحقاً حسب الأدوار)
-- ------------------------------------------------------------
-- المستخدم يقرأ ملفه الشخصي
create policy "read own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- المشرف يقرأ كل الملفات (مثال — يُفعّل بعد ضبط دالة الدور)
-- create policy "supervisor reads all profiles"
--   on public.profiles for select
--   using (exists (select 1 from public.profiles p
--                  where p.id = auth.uid() and p.role = 'supervisor'));

-- ملاحظة: صفحة «تسجيل الطالب» قد تحتاج سياسة insert عامة (anon)
-- لاستقبال الطلبات، مع مراجعة المشرف. تُضاف عند الربط.

-- ============================================================
-- نهاية المخطط
-- ============================================================
