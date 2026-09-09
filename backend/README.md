# 🤖 606 Backend — كود الخادم

ده الخادم بتاع موقع **606** — الذكاء اللي بيسمعك ويفهمك بجد.

الخادم بياخد رسالة المستخدم (+ صورة/ملف لو فيه) ويرجّع رد الذكاء الاصطناعي في صورة:

```json
{ "reply": "نص الرد هنا" }
```

---

## 📁 الملفات

| الملف | الوظيفة |
|---|---|
| `worker.js` | نسخة **Cloudflare Worker** (المستخدمة في الإنتاج) |
| `server-node.js` | نسخة **Node.js** للتشغيل على جهازك أو على أي استضافة |
| `wrangler.toml` | إعدادات نشر الـ Worker |
| `package.json` | معلومات الحزمة وأوامر التشغيل |

---

## ☁️ الطريقة 1: النشر على Cloudflare Workers (مجانية وسريعة)

### 1. المتطلبات
- حساب Cloudflare مجاني: https://dash.cloudflare.com/sign-up
- Node.js 18 أو أحدث: https://nodejs.org

### 2. تسجيل الدخول
```bash
npx wrangler login
```

### 3. إضافة مفتاح Gemini كـ Secret (مهم جدًا)
احصل على مفتاح مجاني من: https://aistudio.google.com/apikey

ثم:
```bash
npx wrangler secret put GEMINI_API_KEY
```
الصق المفتاح واضغط Enter.

> ⚠️ لا تكتب المفتاح داخل الملفات نهائيًا — Secrets هي الطريقة الآمنة.

### 4. النشر
```bash
npx wrangler deploy
```

هيظهرلك رابط زي:
```
https://606-backend.اسمك.workers.dev
```

### 5. ربط الموقع بالخادم
افتح ملف الموقع `606_chatgpt_style_v29.html` وغيّر السطر ده:

```js
const API_BASE = 'https://606-backend.bebobobo286.workers.dev';
```

ليكون:
```js
const API_BASE = 'https://رابط-الـ-worker-بتاعك.workers.dev';
```

---

## 💻 الطريقة 2: التشغيل المحلي بـ Node.js

### 1. التثبيت
```bash
cd backend
npm install
```

### 2. إضافة المفتاح
اعمل ملف اسمه `.env` جوه فولدر `backend` واكتب فيه:
```
GEMINI_API_KEY=ضع_مفتاحك_هنا
```

### 3. التشغيل
```bash
npm start
```
الخادم هيشتغل على: `http://localhost:8787`

### 4. ربط الموقع محليًا
في ملف الموقع غيّر:
```js
const API_BASE = 'http://localhost:8787';
```

---

## 🔌 مواصفات الـ API

### `POST /api/chat`

يرسل الموقع `multipart/form-data` (نفس ما يرسله الموقع الحالي) أو JSON:

| الحقل | النوع | مطلوب | الوصف |
|---|---|---|---|
| `message` | string | نعم | نص رسالة المستخدم |
| `history` | JSON string | لا | آخر 20 رسالة `[ {role, content} ]` |
| `imageData` | data URL | لا | صورة كـ `data:image/png;base64,...` يراها النموذج |
| `file` | File | لا | الملف الأصلي (اسمه ونوعه يُرسلان للنموذج) |
| `fileContent` | string | لا | نص الملف للملفات النصية/الكود |

**الرد:**
```json
{ "reply": "..." }
```

**أكواد الأخطاء:**
- `EMPTY_MESSAGE` (400) — رسالة فاضية
- `GEMINI_API_KEY missing` (500) — المفتاح مش مضبوط
- `RATE_LIMIT` / `EMPTY_REPLY` / `UPSTREAM_ERROR` — ترجع برسالة ودودة في `reply` عشان المستخدم يشوف رد مقبول

### `GET /health`
```json
{ "ok": true, "service": "606-backend", "model": "gemini-2.0-flash" }
```

---

## 🧠 النموذج
النموذج الافتراضي: **Gemini 2.0 Flash** — سريع ومجاني بحدود سخية.

لتغيير النموذج، عدّل `GEMINI_MODEL` في أعلى الملف:
```js
const GEMINI_MODEL = 'gemini-2.0-flash';
```

---

## 🔒 ملاحظات أمان
- المفتاح بيتخزن كـ **Secret** على Cloudflare — مش ظاهر في المتصفح نهائيًا.
- النموذج بياخد آخر 20 رسالة بس، وكل رسالة بتتقص لـ 6000 حرف.
- CORS مفتوح لكل النطاقات — لو عايز تقفله على نطاق موقعك، غيّر `Access-Control-Allow-Origin` في `CORS_HEADERS`.

---

## ✅ اختبار سريع

بعد تشغيل الخادم:
```bash
curl http://localhost:8787/health
```

```bash
curl -X POST http://localhost:8787/api/chat \
  -F "message=إزيك يا 606" \
  -F "history=[]"
```
