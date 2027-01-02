# 606

مساعد تقني بالعامية المصرية: برمجة، أمن سيبراني (دفاعي)، إلكترونيات — ومولّد مواقع بالذكاء الاصطناعي. مجاني بالكامل، من غير تسجيل ولا حساب.

**الموقع المباشر:** https://606-c2o-bmt.pages.dev
**أسئلة وأجوبة:** https://606-c2o-bmt.pages.dev/q/

**تحميل التطبيق:** https://606-c2o-bmt.pages.dev/app/606.apk — الـ APK مش في الريبو، اللينك ده هو اللي بيقدّم الملف من الموقع.

## إيه اللي في الريبو

`index.html` متزامن مع الموقع المباشر بتاريخ 2 يناير 2027. باقي الملفات لسه من 27 ديسمبر 2026.

- `index.html` — الصفحة الرئيسية اللي بتتقدّم على `/`.
- `p/index.html` — نسخة تجريبية من الصفحة الرئيسية، بتتقدّم على `/p`.
- `privacy/index.html` — صفحة الخصوصية (`/privacy`).
- `q/index.html` — صفحة الأسئلة والأجوبة (`/q/`).
- `q/<اسم-السؤال>/index.html` — 31 صفحة سؤال وجواب، كل واحدة بتتقدّم على `/q/<اسم-السؤال>/`، وكلها متسجلة في `sitemap.xml`.
- `sitemap.xml` و `robots.txt` — زي ما هما على الموقع.
- `backend/worker.js` — **مش النسخة المنشورة**. دي لقطة من 26 ديسمبر 2026 (نسخة `303f7b70`). الـ Worker اللي شغّال على `606-backend` أحدث منها: آخر نشر 30 ديسمبر 2026 الساعة 16:00 UTC (نسخة `da74c440`)، والنسخة دي فيها `/api/agent` اللي مش موجودة في الملف اللي هنا.
- `backend/wrangler.toml` — إعدادات النشر زي ما هي منشورة، **بدون** بلوك `[vars]` بشكل متعمد: كل القيم السرية بتتقرا من البيئة (Worker Secrets)، والقيم النصية العادية متسجلة في لوحة Cloudflare.

### حاجة مهمة عن `backend/worker.js`

الملف ده **متأخر عن المنشور**. الـ Worker اللي شغّال دلوقتي اتنشر بـ `wrangler` من نسخة محلية عند المالك، مش من الريبو ده، وآخر نشر كان 30 ديسمبر 2026 الساعة 16:00 UTC (نسخة `da74c440`). الملف اللي هنا لقطة من 26 ديسمبر، وما فيهوش `/api/agent` اللي شغّال في النسخة الحالية.

يعني: متعملش deploy للملف ده على إنه النسخة الحالية، ومتقارنش بيه سلوك الموقع. لو محتاج الكود المنشور بالظبط، خده من Cloudflare (Workers & Pages ← `606-backend` ← Deployments ← النسخة `da74c440`).

## التقنية

- الواجهة: صفحات HTML ثابتة مستضافة على **Cloudflare Pages** (كل صفحة CSS و JS جواها).
- الخادم: **Cloudflare Worker** على `606-backend.bebobobo286.workers.dev`، بيستخدم D1 و Vectorize و Workers AI.
- كل المفاتيح السرية (مفاتيح الموديلات، الإيميل، Turnstile، مفاتيح الأدمن) محفوظة كـ **Worker Secrets** وبتتقرا من البيئة وقت التشغيل — مفيش أي مفتاح في الكود ولا في الريبو.

## حاجة لازم تتقال بصراحة

فيه قيم نصية عادية بتتقرا من الكود بس مش موجودة في `wrangler.toml`، لأنها متسجلة في لوحة Cloudflare بس: `PUBLIC_SITE`، `WORKER_BASE`، `MAIL_FROM`، `AUTH_MODE`، `ADMIN_SLUG`، `GOOGLE_CLOUD_PROJECT`، `FORCE_FAIL_606`. يعني `wrangler deploy` من الريبو ده لوحده مش هيرجّع الإعدادات دي — لازم تتضبط في اللوحة.

وفيه كمان مجلدات (`art/`، `fonts/`، `sql/`) بتخص نسخ أقدم من الواجهة أو أدوات الشات، ومش كلها مستخدم في الصفحات الحالية.

## English

606 is a free Egyptian-Arabic technical assistant: programming, defensive cybersecurity, electronics, plus an AI website generator. No signup.

Live site: https://606-c2o-bmt.pages.dev
Questions and answers: https://606-c2o-bmt.pages.dev/q/

`index.html` mirrors the live site as of 2 January 2027. The other files are still from 27 December 2026.

- `index.html` — the home page served at `/`.
- `p/index.html` — a trial variant of the home page, served at `/p`.
- `privacy/index.html` — the privacy page (`/privacy`).
- `q/index.html` — the questions hub (`/q/`), plus `q/<slug>/index.html` for each of the 31 question pages listed in `sitemap.xml`.
- `sitemap.xml`, `robots.txt` — as served.
- `backend/worker.js` — **not the deployed version**. This is a 26 December 2026 snapshot (version `303f7b70`). The worker running on `606-backend` is ahead of it: last deployed 30 December 2026 at 16:00 UTC (version `da74c440`), and that version serves `/api/agent`, which this file does not contain.
- `backend/wrangler.toml` — the deploy configuration as deployed, deliberately without a `[vars]` block: credentials come from the environment (Worker secrets) and plain-text settings live in the Cloudflare dashboard.

**How the worker is deployed:** by hand, with `wrangler`, from the owner's local copy, not from this repository and not through a Git integration. The file here is a snapshot that is now behind production; do not deploy it as the current version, and do not read the live behaviour off it. To get the deployed code, take it from Cloudflare (Workers & Pages, `606-backend`, Deployments, version `da74c440`).

All credentials (model provider keys, email, Turnstile, admin keys) are Worker secrets read from the environment at runtime. None are in this repository.

**One honest caveat:** several plain-text values the code reads are set only in the Cloudflare dashboard and are not in `wrangler.toml` — `PUBLIC_SITE`, `WORKER_BASE`, `MAIL_FROM`, `AUTH_MODE`, `ADMIN_SLUG`, `GOOGLE_CLOUD_PROJECT`, `FORCE_FAIL_606`. A fresh `wrangler deploy` from this repo alone would not restore them.

## License

MIT
