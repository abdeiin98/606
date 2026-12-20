# 606

مساعد تقني بالعامية المصرية: برمجة، أمن سيبراني (دفاعي)، إلكترونيات — ومولّد مواقع بالذكاء الاصطناعي. مجاني بالكامل، من غير تسجيل ولا حساب.

**الموقع المباشر:** https://606-c2o.pages.dev

## إيه اللي في الريبو

- `index.html` — الواجهة كاملة في ملف واحد، وهي **نفس الملف اللي شغال على الموقع** بالظبط (مش نسخة قديمة).
- `backend/` — كود الـ Cloudflare Worker اللي بيخدم الشات ومولّد المواقع والـ feedback. (لو المجلد ده مش موجود، يبقى الكود لسه ما اترفعش.)

## التقنية

- الواجهة: ملف HTML واحد (CSS و JS جواه) مستضاف على **Cloudflare Pages**.
- الخادم: **Cloudflare Worker** على `606-backend.bebobobo286.workers.dev`، بيكلم مزوّد الموديل بمفتاح محفوظ في Worker Secrets — المفتاح مش في الكود ولا في الريبو.

## English

606 is a free Egyptian-Arabic technical assistant: programming, defensive cybersecurity, electronics, plus an AI website generator. No signup.

Live site: https://606-c2o.pages.dev

- `index.html` is the exact single-file front end served in production.
- `backend/` holds the Cloudflare Worker source (chat, site generator, feedback). If the folder is absent, the worker source has not been added yet.
- Stack: Cloudflare Pages for the static front end, Cloudflare Worker for the API. Model API keys live in Worker secrets, never in this repository.

## License

MIT
