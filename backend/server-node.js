/**
 * ============================================================
 *  606 BACKEND — نسخة Node.js للتشغيل المحلي (بدون Cloudflare)
 *  التشغيل:
 *    1) npm install
 *    2) ضع مفتاح Gemini في ملف .env :
 *         GEMINI_API_KEY=ضع_المفتاح_هنا
 *    3) node server-node.js
 *    4) الخدمة تشتغل على: http://localhost:8787
 *    5) في ملف الموقع غيّر API_BASE إلى:
 *         http://localhost:8787
 * ============================================================
 */

const http = require('http');
const { URL } = require('url');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8787;

// قراءة مفتاح API من .env أو من متغيرات البيئة
function loadEnvFile() {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}
loadEnvFile();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = 'gemini-2.0-flash';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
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

function jsonReply(res, obj, status = 200) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS });
  res.end(body);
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

function dataUrlToInline(dataUrl) {
  const m = /^data:([^;]+);base64,(.*)$/s.exec(String(dataUrl));
  if (!m) return null;
  return { mimeType: m[1], data: m[2] };
}

function readBody(req, limit = 25 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('BODY_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

/** تحليل multipart/form-data يدويًا (Node 20 بدون مكتبات خارجية) */
function parseMultipart(buffer, contentType) {
  const m = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType);
  if (!m) return null;
  const boundary = '--' + (m[1] || m[2]);
  const parts = {};
  const raw = buffer.toString('latin1');

  for (const section of raw.split(boundary)) {
    if (!section || section === '--' || section.trim() === '') continue;
    const headerEnd = section.indexOf('\r\n\r\n');
    if (headerEnd === -1) continue;
    const header = section.slice(0, headerEnd);
    let body = section.slice(headerEnd + 4);
    if (body.endsWith('\r\n')) body = body.slice(0, -2);

    const nameMatch = /name="([^"]*)"/i.exec(header);
    if (!nameMatch) continue;
    const field = nameMatch[1];
    const fileMatch = /filename="([^"]*)"/i.exec(header);
    const typeMatch = /Content-Type:\s*([^\r\n;]+)/i.exec(header);

    if (fileMatch) {
      parts[field] = {
        filename: fileMatch[1],
        type: typeMatch ? typeMatch[1].trim() : 'application/octet-stream',
        buffer: Buffer.from(body, 'latin1'),
        toString() { return `[File: ${this.filename}]`; },
      };
    } else {
      parts[field] = Buffer.from(body, 'latin1').toString('utf8');
    }
  }
  return parts;
}

async function callGemini(apiKey, contents) {
  const body = {
    contents,
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    generationConfig: { temperature: 0.7, maxOutputTokens: 4096, topP: 0.95 },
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
  return (data?.candidates?.[0]?.content?.parts || [])
    .map((p) => p.text || '')
    .join('')
    .trim() || null;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS_HEADERS);
    return res.end();
  }

  if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
    return jsonReply(res, { ok: true, service: '606-backend-node', model: GEMINI_MODEL });
  }

  if (req.method === 'POST' && url.pathname === '/api/chat') {
    if (!GEMINI_API_KEY) {
      return jsonReply(res, { error: 'GEMINI_API_KEY missing. Create .env with GEMINI_API_KEY=...' }, 500);
    }

    try {
      const buffer = await readBody(req);
      const ctype = req.headers['content-type'] || '';
      let fields = { message: '', history: '[]' };

      if (ctype.includes('multipart/form-data')) {
        const parsed = parseMultipart(buffer, ctype);
        if (parsed) fields = parsed;
      } else if (ctype.includes('application/json')) {
        try { fields = JSON.parse(buffer.toString('utf8')); } catch (_) {}
      }

      const userMessage = String(fields.message || '').trim();
      const history = safeParse(fields.history);
      const imageData = typeof fields.imageData === 'string' ? fields.imageData : null;
      const fileContent = typeof fields.fileContent === 'string' ? fields.fileContent : null;
      const file = fields.file && typeof fields.file === 'object' ? fields.file : null;

      if (!userMessage && !imageData && !fileContent && !file) {
        return jsonReply(res, { error: 'EMPTY_MESSAGE' }, 400);
      }

      const contents = [];
      for (const turn of history.slice(-20)) {
        if (!turn || !turn.role || !turn.content) continue;
        contents.push({
          role: turn.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(turn.content).slice(0, 6000) }],
        });
      }

      const parts = [];
      if (imageData) {
        const inline = dataUrlToInline(imageData);
        if (inline) parts.push({ inlineData: inline });
      }

      const notes = [];
      if (file) notes.push(`[مرفق: ${file.filename}${file.type ? ' — ' + file.type : ''}]`);
      if (fileContent) notes.push(`[محتوى الملف المرفق — أول 12000 حرف]:\n${String(fileContent).slice(0, 12000)}`);

      const text = [userMessage, ...notes].filter(Boolean).join('\n\n');
      if (text) parts.push({ text });
      if (parts.length === 0) parts.push({ text: 'مرحبًا' });

      contents.push({ role: 'user', parts });

      const reply = await callGemini(GEMINI_API_KEY, contents);
      if (!reply) {
        return jsonReply(res, { error: 'EMPTY_REPLY', reply: 'معلش، حصلت مشكلة صغيرة في التفكير. جرّب تاني 🙏' });
      }
      return jsonReply(res, { reply });
    } catch (err) {
      const msg = String(err && err.message || err);
      console.error('606 backend error:', msg);
      if (msg === 'BODY_TOO_LARGE') return jsonReply(res, { error: 'BODY_TOO_LARGE' }, 413);
      if (msg.startsWith('GEMINI_429')) {
        return jsonReply(res, { error: 'RATE_LIMIT', reply: 'الطلبات كتير دلوقتي. استنى ثانية وجرّب تاني 🙏' });
      }
      return jsonReply(res, { error: 'UPSTREAM_ERROR', reply: 'تعذر الاتصال بخدمة الذكاء الاصطناعي. جرّب تاني بعد شوية.' });
    }
  }

  return jsonReply(res, { error: 'NOT_FOUND' }, 404);
});

server.listen(PORT, () => {
  console.log('✅ 606 backend running on http://localhost:' + PORT);
  console.log('   POST /api/chat  { message, history, file?, imageData?, fileContent? }');
  if (!GEMINI_API_KEY) console.warn('⚠️  GEMINI_API_KEY is not set yet.');
});
