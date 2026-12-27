# 606

مساعد تقني بالعامية المصرية: برمجة، أمن سيبراني (دفاعي)، إلكترونيات — ومولّد مواقع بالذكاء الاصطناعي. مجاني بالكامل، من غير تسجيل ولا حساب.

**الموقع المباشر:** https://606-c2o-bmt.pages.dev
**أسئلة وأجوبة:** https://606-c2o-bmt.pages.dev/q/

## إيه اللي في الريبو

الريبو متزامن مع الموقع المباشر بتاريخ 27 ديسمبر 2026.

- `index.html` — الصفحة الرئيسية اللي بتتقدّم على `/`.
- `p/index.html` — نسخة تجريبية من الصفحة الرئيسية، بتتقدّم على `/p`.
- `privacy/index.html` — صفحة الخصوصية (`/privacy`).
- `q/index.html` — صفحة الأسئلة والأجوبة (`/q/`).
- `q/<اسم-السؤال>/index.html` — 31 صفحة سؤال وجواب، كل واحدة بتتقدّم على `/q/<اسم-السؤال>/`، وكلها متسجلة في `sitemap.xml`.
- `sitemap.xml` و `robots.txt` — زي ما هما على الموقع.
- `backend/worker.js` — كود الـ Cloudflare Worker المنشور فعلاً على `606-backend` (نسخة `303f7b70-da46-46cc-be0a-f10e8ddc71fb`، نشر 2026-12-26 الساعة 19:45 UTC باسم `worker-patched.js`). ده اللي بيشغّل الشات ومولّد المواقع والـ feedback.
- `backend/wrangler.toml` — إعدادات النشر زي ما هي منشورة، **بدون** بلوك `[vars]` بشكل متعمد: كل القيم السرية بتتقرا من البيئة (Worker Secrets)، والقيم النصية العادية متسجلة في لوحة Cloudflare.

### حاجة مهمة عن `backend/worker.js`

الملف ده هو النسخة المنشورة نفسها، مش نسخة قديمة من الريبو. الـ Worker المنشور بيقبل الطلبات من العنوان الحالي `606-c2o-bmt.pages.dev` وكمان من العنوان القديم `606-c2o.pages.dev` اللي بقى مش موجود. أي نسخة أقدم كانت بترفض العنوان الحالي وترجع 403 لكل الزوار، فمتستبدلش الملف ده بنسخة أقدم من تاريخ الريبو.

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

The repository mirrors the live site as of 27 December 2026.

- `index.html` — the home page served at `/`.
- `p/index.html` — a trial variant of the home page, served at `/p`.
- `privacy/index.html` — the privacy page (`/privacy`).
- `q/index.html` — the questions hub (`/q/`), plus `q/<slug>/index.html` for each of the 31 question pages listed in `sitemap.xml`.
- `sitemap.xml`, `robots.txt` — as served.
- `backend/worker.js` — the readable source of the Cloudflare Worker **as deployed** on `606-backend` (version `303f7b70-da46-46cc-be0a-f10e8ddc71fb`, deployed 2026-12-26 19:45 UTC, uploaded as `worker-patched.js`). This is the build that runs the chat, the site generator and feedback.
- `backend/wrangler.toml` — the deploy configuration as deployed, deliberately without a `[vars]` block: credentials come from the environment (Worker secrets) and plain-text settings live in the Cloudflare dashboard.

**About the worker's origin allowlist:** the deployed worker accepts requests from the current host `606-c2o-bmt.pages.dev` and from the retired `606-c2o.pages.dev`. Older revisions accepted only the retired host and returned 403 to every visitor on the current one, so do not replace `backend/worker.js` with an earlier revision from this repository's history.

All credentials (model provider keys, email, Turnstile, admin keys) are Worker secrets read from the environment at runtime. None are in this repository.

**One honest caveat:** several plain-text values the code reads are set only in the Cloudflare dashboard and are not in `wrangler.toml` — `PUBLIC_SITE`, `WORKER_BASE`, `MAIL_FROM`, `AUTH_MODE`, `ADMIN_SLUG`, `GOOGLE_CLOUD_PROJECT`, `FORCE_FAIL_606`. A fresh `wrangler deploy` from this repo alone would not restore them.

## License

MIT
