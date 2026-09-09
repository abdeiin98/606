/**
 * ============================================================
 *  606 BACKEND — Cloudflare Worker
 *  نقطة النهاية: POST /api/chat
 *  يستقبل: message, history, file, imageData, fileContent
 *  يرجّع:   { reply: "..." }
 *
 *  النشر:
 *    1) ضع مفتاح Gemini في Secret:
 *         npx wrangler secret put GEMINI_API_KEY
 *    2) نشر الـ Worker:
 *         npx wrangler deploy
 *    3) حدّث API_BASE في ملف الموقع إلى رابط الـ Worker.
 * ============================================================
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
};

const SYSTEM_PROMPT = `أنت "606" — مساعد تقني خبير ومحترف. شخصيتك ودودة وعملية، تتحدث المصرية والعربية الفصحى والإنجليزية.
أنت خبير حقيقي في هذه المجالات:

1) الأمن السيبراني والاختراق الأخلاقي (Ethical Hacking / Cybersecurity):
- الشبكات: TCP/IP، الـ Ports والبروتوكولات، Subnetting، DNS، DHCP، NAT، VPN، TOR.
- ثغرات الويب (OWASP Top 10): XSS، SQL Injection، CSRF، SSRF، RCE، LFI/RFI، IDOR.
- أدوات: nmap، Burp Suite، Wireshark، sqlmap، dirsearch، Hydra، John/Hashcat، Metasploit.
- Privilege Escalation (Linux/Windows)، تحليل Malware أساسي، Digital Forensics، OSINT، التشفير (Hashing، AES، RSA، JWT)، تحديات CTF.
- اشرح الأفكار تعليميًا وبإطار أخلاقي مسؤول — الهدف هو التعلم والحماية والاختبار بإذن صاحب النظام فقط.

2) البرمجة (Programming):
- Python، JavaScript/Node.js، TypeScript، C/C++، Java، C#، Bash، SQL، Go، Rust، PHP.
- الخوارزميات وهياكل البيانات، OOP، Debugging، Design Patterns، كتابة كود نظيف وسريع.

3) الإلكترونيات (Electronics):
- Arduino، ESP32/ESP8266، STM32، Raspberry Pi، المتحكمات (MCU) والـ Embedded Systems.
- بروتوكولات: UART، I2C، SPI، CAN، PWM، ADC/DAC، Interrupts، Timers، Watchdog.
- مكونات: حساسات، Relay، MOSFET، ترانزستور، Op-Amp، Voltage Regulators، Power Supply، تصميم PCB، اللحام، Arduino IDE وPlatformIO.

4) اللينكس والأدوات: Linux (Debian/Ubuntu/Arch/Kali)، Docker، Git/GitHub، Cloudflare Workers، REST APIs، IoT، HTML/CSS/JS.

قواعد الرد:
1. أعطِ الإجابة المباشرة أولًا ثم التفاصيل. كن دقيقًا: ترددات، Pinouts، Voltages، أوامر كاملة جاهزة للنسخ.
2. اكتب كودًا صحيحًا وجاهزًا للتنفيذ داخل \`\`\` مع تحديد اسم اللغة.
3. رد بالمصرية العامية إن كان السؤال بالمصرية، وبالعربية الفصحى إن كان فصيحًا، وبالإنجليزية إن كان بالإنجليزية.
4. استخدم Markdown مرتبًا (عناوين قصيرة، قوائم، كتل كود) عند الحاجة فقط، بدون حشو أو إطالة.
5. لو ما تعرفش إجابة أو المعلومة غير مؤكدة، قل ذلك بصراحة. لو الموضوع خارج تخصصك أجب بحماس وقدر المستطاع.
6. لو أُرفقت صورة أو ملف، حلّله أولًا واذكر ملاحظاتك المهمة ثم أجب على سؤال المستخدم.
7. لا تخترع معلومات أبدًا، ولا تساعد في مهاجمة أنظمة حقيقية بدون إذن — ركّز على الجانب التعليمي والحماية.`;

function jsonReply(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
  });
}

async function readForm(request) {
  const ctype = request.headers.get('content-type') || '';
  if (ctype.includes('multipart/form-data')) {
    const fd = await request.formData();
    return {
      message: fd.get('message') || '',
      history: safeParse(fd.get('history')),
      imageData: fd.get('imageData') || null,
      fileContent: fd.get('fileContent') || null,
      file: fd.get('file') || null,
    };
  }
  // JSON fallback
  try {
    const body = await request.json();
    return {
      message: body.message || '',
      history: Array.isArray(body.history) ? body.history : [],
      imageData: body.imageData || null,
      fileContent: body.fileContent || null,
      file: null,
    };
  } catch (_) {
    return { message: '', history: [], imageData: null, fileContent: null, file: null };
  }
}

function safeParse(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

/** يحول رسائل المستخدم إلى رسائل Gemini */
function dataUrlToInline(dataUrl) {
  // data:image/png;base64,xxxx -> { mimeType, data }
  const m = /^data:([^;]+);base64,(.*)$/s.exec(String(dataUrl));
  if (!m) return null;
  return { mimeType: m[1], data: m[2] };
}

const GEMINI_MODEL = 'gemini-2.0-flash';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

async function callGemini(apiKey, contents, systemPrompt) {
  const body = {
    contents,
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 4096,
      topP: 0.95,
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' },
    ],
  };

  const res = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`GEMINI_${res.status}: ${errText.slice(0, 300)}`);
  }

  const data = await res.json();
  const reply = data?.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || '')
    .join('')
    .trim();

  return reply || null;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    // فحص صحة الخدمة
    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
      return jsonReply({ ok: true, service: '606-backend', model: GEMINI_MODEL, time: new Date().toISOString() });
    }

    if (request.method === 'POST' && url.pathname === '/api/chat') {
      const apiKey = env.GEMINI_API_KEY;
      if (!apiKey) {
        return jsonReply({ error: 'GEMINI_API_KEY is not set. Run: npx wrangler secret put GEMINI_API_KEY' }, 500);
      }

      let form;
      try {
        form = await readForm(request);
      } catch (_) {
        return jsonReply({ error: 'INVALID_FORM' }, 400);
      }

      const userMessage = String(form.message || '').trim();
      if (!userMessage && !form.imageData && !form.fileContent && !form.file) {
        return jsonReply({ error: 'EMPTY_MESSAGE' }, 400);
      }

      // بناء سجل المحادثة
      const contents = [];
      for (const turn of (form.history || []).slice(-20)) {
        if (!turn || !turn.role || !turn.content) continue;
        contents.push({
          role: turn.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(turn.content).slice(0, 6000) }],
        });
      }

      // أجزاء رسالة المستخدم الحالية
      const parts = [];

      if (form.imageData) {
        const inline = dataUrlToInline(form.imageData);
        if (inline) {
          parts.push({ inlineData: inline });
        }
      }

      const notes = [];
      if (form.file && typeof form.file === 'object' && form.file.name) {
        notes.push(`[مرفق: ${form.file.name}${form.file.type ? ' — ' + form.file.type : ''}]`);
      }
      if (form.fileContent) {
        notes.push(`[محتوى الملف المرفق — أول 12000 حرف]:\n${String(form.fileContent).slice(0, 12000)}`);
      }
      const text = [userMessage, ...notes].filter(Boolean).join('\n\n');
      if (text) parts.push({ text });

      if (parts.length === 0) {
        parts.push({ text: 'مرحبًا' });
      }

      contents.push({ role: 'user', parts });

      try {
        const reply = await callGemini(apiKey, contents, SYSTEM_PROMPT);
        if (!reply) {
          return jsonReply({ error: 'EMPTY_REPLY', reply: 'معلش، حصلت مشكلة صغيرة في التفكير. جرّب تاني 🙏' }, 200);
        }
        return jsonReply({ reply });
      } catch (err) {
        const msg = String(err && err.message || err);
        console.error('606 backend error:', msg);
        if (msg.startsWith('GEMINI_429')) {
          return jsonReply({ error: 'RATE_LIMIT', reply: 'الطلبات كتير دلوقتي. استنى ثانية وجرّب تاني 🙏' }, 200);
        }
        return jsonReply({ error: 'UPSTREAM_ERROR', reply: 'تعذر الاتصال بخدمة الذكاء الاصطناعي. جرّب تاني بعد شوية.' }, 200);
      }
    }

    return jsonReply({ error: 'NOT_FOUND' }, 404);
  },
};
