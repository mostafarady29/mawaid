<div dir="rtl">

# مواعيد (MAWAID) — نظام حجز مواعيد وإدارة عيادات

نظام متكامل لحجز مواعيد العيادات: المريض يحجز بنفسه في 3 خطوات بدون حساب ولا مكالمات، وفريق العيادة يدير المواعيد والأطباء من لوحة تحكم بصلاحيات (مدير / استقبال / طبيب).

![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.3-0c6157?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-184f7a?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-0c6157?style=flat-square&logo=tailwindcss&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-node%3Asqlite-083f39?style=flat-square&logo=sqlite&logoColor=white)
[![Live Demo](https://img.shields.io/badge/Live_Demo-mawaid.onrender.com-0c6157?style=flat-square&logo=render&logoColor=white)](https://mawaid.onrender.com)

🌐 **تجربة مباشرة:** <https://mawaid.onrender.com>

![الصفحة الرئيسية لمواعيد](docs/screenshots/01-landing.jpg)

## المزايا

- **حجز أونلاين في 3 خطوات:** اختيار التخصص والطبيب (بالأسعار والتقييمات ومواعيد العمل) ← اختيار اليوم والوقت المتاح ← بيانات المريض وتأكيد فوري.
- **أوقات متاحة محسوبة لحظيًا:** استبعاد الأوقات المحجوزة والمواعيد الأقرب من 30 دقيقة لمواعيد اليوم.
- **منع تعارض الحجوزات:** قيد فريد على (الطبيب + التاريخ + الوقت) مع تحقق كامل من المدخلات.
- **كود حجز فوري `MW-#####`** وصفحة استعلام بالكود أو برقم الموبايل.
- **لوحة تحكم بصلاحيات (RBAC):**
  - **مدير النظام:** كل الصلاحيات — إدارة الأطباء، إضافة/إيقاف، وتغيير حالة أي موعد.
  - **الاستقبال:** إدارة المواعيد فقط (تأكيد / تسجيل حضور / إلغاء) بدون صلاحية تعديل الأطباء.
  - **الطبيب:** يشاهد مواعيده فقط ويحدّث حالتها.
- **إحصائيات لحظية:** مواعيد اليوم، المؤكدة، بانتظار التأكيد، الإيراد المتوقع، رسم بياني لآخر 7 أيام، وتوزيع التخصصات.
- **جدولة ذكية:** مواعيد عمل لكل طبيب (السبت–الخميس، فترة صباحية ومسائية)، ومدة الكشف قابلة للضبط (30 دقيقة افتراضيًا).
- **واجهة عربية RTL كاملة ومتجاوبة** (موبايل / تابلت / ديسكتوب) بهوية بصرية خاصة.

## لقطات الشاشة

| الصفحة الرئيسية | اختيار الطبيب |
|---|---|
| ![](docs/screenshots/01-landing.jpg) | ![](docs/screenshots/02-booking-step1-doctor.jpg) |

| اختيار اليوم والوقت | بيانات المريض |
|---|---|
| ![](docs/screenshots/03-booking-step2-slot.jpg) | ![](docs/screenshots/04-booking-step3-details.jpg) |

| تأكيد الحجز وكود المتابعة | الاستعلام عن الحجز |
|---|---|
| ![](docs/screenshots/05-booking-confirmation.jpg) | ![](docs/screenshots/06-lookup-result.jpg) |

| لوحة التحكم — نظرة عامة | إدارة المواعيد |
|---|---|
| ![](docs/screenshots/07-dashboard-overview.jpg) | ![](docs/screenshots/08-dashboard-appointments.jpg) |

| إدارة الأطباء | نسخة الموبايل |
|---|---|
| ![](docs/screenshots/09-dashboard-doctors.jpg) | <img src="docs/screenshots/10-mobile-landing.jpg" width="260" alt="نسخة الموبايل" /> |

## التقنيات

| الطبقة | التفاصيل |
|---|---|
| الواجهة | Next.js 16.5.3 (App Router) · React 19.3.1 · TypeScript · Tailwind CSS v4 |
| الخلفية | Route Handlers (REST API) مع تحقق من المدخلات وصلاحيات حسب الدور |
| الجلسات | كوكي `HttpOnly` موقّع بـ HMAC-SHA256 (مدة 7 أيام) |
| قاعدة البيانات | SQLite عبر `node:sqlite` المدمجة في Node.js — بدون خدمات خارجية، وإنشاء تلقائي للجداول والبيانات التجريبية |

## التشغيل المحلي

**المتطلبات:** Node.js 22.13 أو أحدث (مُختبر على Node 24.24.0 و 26.15).

```bash
npm install
npm run build
npm run start
# ثم افتح http://localhost:3001
```

للتطوير: `npm run dev` (يعمل أيضًا على المنفذ 3001).

### حسابات الدخول التجريبية

كلمة المرور لجميع الحسابات: `demo1234`

| الدور | البريد الإلكتروني |
|---|---|
| مدير النظام | `admin@mawaid.demo` |
| الاستقبال | `reception@mawaid.demo` |
| طبيب (د. أحمد) | `ahmed@mawaid.demo` |
| طبيبة (د. منى) | `mona@mawaid.demo` |
| طبيب (د. كريم) | `karim@mawaid.demo` |

### متغيرات البيئة

| المتغير | الوصف | الافتراضي |
|---|---|---|
| `MAWAID_DB` | مسار ملف قاعدة البيانات | `data/mawaid.db` |
| `SESSION_SECRET` | مفتاح توقيع كوكيز الجلسات | قيمة تطوير داخلية — **اضبطها في الإنتاج** |

> القاعدة تُنشأ وتُملأ ببيانات تجريبية تلقائيًا عند أول تشغيل (6 تخصصات، 8 أطباء، وحجوزات موزعة على آخر أسبوعين). لإعادة التهيئة احذف ملفات `data/mawaid.db*` وأعد تشغيل التطبيق.

## النشر على Render

المشروع منشور على الخطة المجانية: **<https://mawaid.onrender.com>**

- `render.yaml` جاهز للنشر كـ Blueprint، و`scripts/start.mjs` يقرأ متغير `PORT` الذي يحدده Render تلقائيًا (محليًا يظل المنفذ 3001).
- **الخطة المجانية:** الخدمة تنام بعد فترة خمول (أول طلب بعدها قد يستغرق ~50 ثانية للاستيقاظ)، وملف SQLite مؤقت — تُعاد تهيئة البيانات التجريبية عند إعادة التشغيل أو إعادة النشر.
- **بيانات دائمة:** استخدم خطة Render المدفوعة مع Persistent Disk (مثلاً Mount Path: `/var/data`) واضبط `MAWAID_DB=/var/data/mawaid.db`، مع `SESSION_SECRET` عشوائي طويل. اضبط `TZ=Africa/Cairo` لضبط تواريخ الإحصائيات على توقيت القاهرة.

## الصفحات

| المسار | الوصف |
|---|---|
| `/` | الصفحة الرئيسية والتخصصات والأطباء والأسئلة الشائعة |
| `/book` | معالج الحجز (3 خطوات) |
| `/lookup` | الاستعلام عن حجز بالكود أو رقم الموبايل |
| `/login` | تسجيل دخول فريق العيادة |
| `/dashboard` | لوحة التحكم — نظرة عامة وإحصائيات |
| `/dashboard/appointments` | إدارة المواعيد (بحث وفلترة وتغيير الحالة) |
| `/dashboard/doctors` | إدارة الأطباء (للمدير فقط) |

## واجهات REST API

| الطريقة | المسار | الوصف |
|---|---|---|
| `GET` | `/api/specialties` | قائمة التخصصات |
| `GET` | `/api/doctors` | الأطباء المتاحون |
| `POST` | `/api/doctors` | إضافة طبيب جديد (مدير) |
| `PATCH` | `/api/doctors/:id` | تعديل / تفعيل / إيقاف طبيب (مدير) |
| `GET` | `/api/availability?doctorId=&date=` | الأوقات المتاحة لطبيب في يوم محدد |
| `POST` | `/api/bookings` | إنشاء حجز جديد |
| `GET` | `/api/bookings?q=` | البحث عن حجز بالكود أو الموبايل |
| `PATCH` | `/api/appointments/:id` | تحديث حالة الموعد |
| `POST` | `/api/auth/login` | تسجيل الدخول |
| `POST` | `/api/auth/logout` | تسجيل الخروج |
| `GET` | `/api/auth/me` | المستخدم الحالي |

## هيكل المشروع

```
src/
├── app/
│   ├── page.tsx              # الصفحة الرئيسية
│   ├── book/                 # معالج الحجز (BookingWizard)
│   ├── lookup/               # الاستعلام عن الحجز
│   ├── login/                # تسجيل الدخول
│   ├── dashboard/            # لوحة التحكم (نظرة عامة، مواعيد، أطباء)
│   └── api/                  # Route Handlers (REST API)
├── components/               # مكوّنات الواجهة ولوحة التحكم
└── lib/
    ├── db.ts                 # قاعدة البيانات + البيانات التجريبية
    ├── auth.ts               # الجلسات والصلاحيات
    ├── slots.ts              # حساب الأوقات المتاحة
    ├── data.ts               # استعلامات البيانات
    └── format.ts             # تنسيق التواريخ والأرقام العربية
```

## ملاحظات

- جميع الأسماء والتقييمات والحجوزات السابقة **بيانات تجريبية (Seed)** لأغراض العرض، وأي حجز جديد يُحفظ فعليًا في قاعدة البيانات.
- SQLite ممتازة للنسخ التجريبية والإصدار الأول؛ للانتقال إلى PostgreSQL لاحقًا الاستعلامات كلها SQL قياسي.
- للنشر العام استخدم منصة ذات قرص دائم (Render / Railway / VPS) واضبط `MAWAID_DB` على مسار القرص — نظام ملفات Vercel المؤقت لا يصلح لكتابة SQLite.
- المشروع قابل للتخصيص الكامل باسم المركز: تخصصات وأطباء وأسعار، رسائل واتساب/SMS، فروع متعددة، وتقارير PDF.

</div>
