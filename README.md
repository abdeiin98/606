# 606

مساعد تقني بالعامية المصرية: برمجة، أمن سيبراني (دفاعي)، إلكترونيات — ومولّد مواقع بالذكاء الاصطناعي. مجاني بالكامل، من غير تسجيل ولا حساب.

**الموقع المباشر:** https://606-c2o-bmt.pages.dev
**أسئلة وأجوبة:** https://606-c2o-bmt.pages.dev/q/

## إيه اللي في الريبو

- `index.html` — الواجهة كاملة في ملف واحد (CSS و JS جواها)، وهي نفس الملف اللي شغال على الموقع.
- `backend/worker.js` — الكود المصدري المقروء للـ Cloudflare Worker زي ما هو منشور بالظبط على `606-backend` (نسخة `6b522e85-98d7-4ae7-bf7b-bd03f6ef601b`، نشر 2026-12-20، بعد إصلاح ترتيب فك الـ entities في ٣ دوال).
- `backend/wrangler.toml` — إعدادات النشر زي ما هي منشورة، **بدون** بلوك `[vars]` بشكل متعمد: كل القيم السرية بتتقرا من البيئة (Worker Secrets)، والقيم النصية العادية متسجلة في لوحة Cloudflare.

## التقنية

- الواجهة: ملف HTML واحد مستضاف على **Cloudflare Pages**.
- الخادم: **Cloudflare Worker** على `606-backend.bebobobo286.workers.dev`، بيخدم الشات ومولّد المواقع والـ feedback، وبيستخدم D1 و Vectorize و Workers AI.
- كل المفاتيح السرية (مفاتيح الموديلات، الإيميل، Turnstile، مفاتيح الأدمن) محفوظة كـ **Worker Secrets** وبتتقرا من البيئة وقت التشغيل — مفيش أي مفتاح في الكود ولا في الريبو.

## حاجة لازم تتقال بصراحة

فيه قيم نصية عادية بتتقرا من الكود بس مش موجودة في `wrangler.toml`، لأنها متسجلة في لوحة Cloudflare بس: `PUBLIC_SITE`، `WORKER_BASE`، `MAIL_FROM`، `AUTH_MODE`، `ADMIN_SLUG`، `GOOGLE_CLOUD_PROJECT`، `FORCE_FAIL_606`. يعني `wrangler deploy` من الريبو ده لوحده مش هيرجّع الإعدادات دي — لازم تتضبط في اللوحة.

## English

606 is a free Egyptian-Arabic technical assistant: programming, defensive cybersecurity, electronics, plus an AI website generator. No signup.

Live site: https://606-c2o-bmt.pages.dev
Questions and answers: https://606-c2o-bmt.pages.dev/q/

- `index.html` — the single-file front end served in production (CSS and JS inlined).
- `backend/worker.js` — the readable source of the Cloudflare Worker, exactly as deployed for `606-backend` (version `6b522e85-98d7-4ae7-bf7b-bd03f6ef601b`, deployed 2026-12-20, including the entity-order fix in three helpers).
- `backend/wrangler.toml` — the deploy configuration as deployed, deliberately without a `[vars]` block: credentials come from the environment (Worker secrets) and plain-text settings live in the Cloudflare dashboard.
- Stack: Cloudflare Pages for the static front end, a Cloudflare Worker for the API (D1, Vectorize, Workers AI).

All credentials (model provider keys, email, Turnstile, admin keys) are Worker secrets read from the environment at runtime. None are in this repository.

**One honest caveat:** several plain-text values the code reads are set only in the Cloudflare dashboard and are not in `wrangler.toml` — `PUBLIC_SITE`, `WORKER_BASE`, `MAIL_FROM`, `AUTH_MODE`, `ADMIN_SLUG`, `GOOGLE_CLOUD_PROJECT`, `FORCE_FAIL_606`. A fresh `wrangler deploy` from this repo alone would not restore them.

## License

MIT
