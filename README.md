# nova-edu-texttospeech

**Talk to a Persian tutor in your own words. It answers out loud, then gives you one correction and one next step.**

A Persian speech tutor that runs in the browser. You speak or type Persian, it replies with a short spoken answer, and after every sentence it shows one correction (grammar, word choice, or pronunciation) plus what to practice next. It keeps a session log and builds a small learning plan from your own errors.

No API key. No cloud service. No account. Everything runs on your machine.

<!-- Demo slot. Add a 10–15 second screen recording here:
     ![Demo](docs/demo.gif)  -->

---

## Run it

Two commands:

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. Type a Persian sentence in the box if your browser has no Persian microphone or voice. The typed path always works.

## What it does

1. **Speech in.** The browser microphone listens in Persian (`fa-IR`). If the browser has no Persian recognition, a text box takes over. The demo never depends on a microphone.
2. **A short spoken reply.** The reply is spoken with a Persian browser voice when one exists (`fa-IR`). No cloud voice.
3. **One correction.** Grammar (spacing of `می`, `ها`, ezafe), word choice (spoken vs. written forms), or a pronunciation hint for Persian sounds (ث/س, ذ/ز, ق/غ, خ).
4. **One next step.** The next practice line, chosen from a small plan that grows with the session.
5. **Session log.** What you said, what was corrected, what to practice. You can download it as text or start a new session.

## How it works

| Path | Role |
| --- | --- |
| `src/tutor/types.ts` | `TutorBrain` interface: one utterance in, reply + correction + next step out. |
| `src/tutor/rules.ts` | Persian spelling and sound rules, plus the correction picker. |
| `src/tutor/ruleTutor.ts` | Rule and template tutor, and the per-session plan. |
| `src/tutor/index.ts` | `createTutor()` — the place to plug in an LLM tutor. |
| `src/speech/recognition.ts` | Browser speech recognition in `fa-IR`, with a clean "not supported" result. |
| `src/speech/tts.ts` | `TtsEngine` interface and the browser voice engine. The local-model adapter goes here. |
| `src/session/log.ts` | Session history in `localStorage`, plus text export. |
| `src/App.tsx`, `src/ui/*` | One page, small components. |

The tutor is deterministic today. It is a real tutor loop, not a demo video: the same interface can be filled by a local LLM later without touching the UI.

**Swapping in a model:**

- **LLM tutor:** implement `TutorBrain` in `src/tutor/` and return it from `createTutor()`. Keep the reply short; return exactly one correction.
- **Local TTS (Piper, Coqui-style):** implement `TtsEngine` in `src/speech/tts.ts` and return it from `createTts()`. Play local audio; do not add a paid key.

No keys, no `.env` file, no hidden calls in this repo.

## Roadmap

- [x] **M0 — working loop.** Browser speech in/out, rule tutor, correction, next step, session log.
- [ ] **M1 — real local TTS model.** Piper voice for Persian, running in the browser or as a small local service. Sample rate and caching handled in the TTS adapter.
- [ ] **M2 — local STT.** Replace the browser recognizer with a local Persian speech model, so Firefox and Safari users get the same lesson.
- [ ] **M3 — LLM tutor brain.** A small local model behind `TutorBrain` for free conversation, still one correction per turn.
- [ ] **M4 — pronunciation scoring.** Compare the learner's audio with a reference and score vowel length, consonant pairs, and word stress.
- [ ] **M5 — school deployment.** Class groups, teacher view of session logs, printable practice plans. Fits with Quanta.

## Contributing

Good first issues: add a Persian correction rule with a test case, add a pronunciation hint, improve the Persian copy, or write the Piper adapter.

- Keep files small. One job per module.
- Keep the tutor interface stable: one reply, one correction, one next step.
- Do not commit keys, model files, or `.env`.
- Open an issue before a big change. Say what the learner gets from it.

```bash
npm run build   # type check and production build
```

---

<div dir="rtl">

## معلم گفتار فارسی

**به فارسی حرف بزن؛ پاسخ را می‌شنوی، و هر نوبت یک اصلاح و یک تمرین بعدی می‌گیری.**

این پروژه یک معلم گفتار فارسی است که در مرورگر اجرا می‌شود. تو فارسی می‌گویی یا می‌نویسی. معلم با یک پاسخ کوتاه و صوتی جواب می‌دهد. بعد از هر جمله یک اصلاح نشان می‌دهد (دستور زبان، انتخاب واژه، یا تلفظ) و می‌گوید بعد چه تمرینی بکنی. دفتر جلسه را نگه می‌دارد و از خطاهای خودت یک برنامهٔ کوچک تمرین می‌سازد.

بدون کلید API. بدون سرویس ابری. بدون حساب کاربری.

### اجرا

دو فرمان:

```bash
npm install
npm run dev
```

سپس <http://localhost:3000> را باز کن. اگر مرورگرت میکروفون یا صدای فارسی ندارد، جمله را تایپ کن. مسیر تایپی همیشه کار می‌کند.

### چه چیزی می‌گیری

- **ورودی گفتار:** میکروفون مرورگر به فارسی گوش می‌دهد. اگر مرورگر این کار را نکند، کادر متن جای آن را می‌گیرد.
- **پاسخ صوتی کوتاه:** با صدای فارسی مرورگر خوانده می‌شود. صدای ابری لازم نیست.
- **یک اصلاح:** پیوند «می» و «ها»، اضافه، شکل گفتاری و کتابی، یا راهنمای تلفظ صداهای فارسی.
- **یک قدم بعدی:** تمرین بعدی از یک برنامهٔ کوچک که با جلسه رشد می‌کند.
- **دفتر جلسه:** چه گفتی، چه اصلاح شد، بعد چه تمرینی لازم است. خروجی متنی هم دارد.
- **برنامهٔ جلسه:** از نوع خطاهای همین جلسه ساخته می‌شود.

### ساختار

- `src/tutor/` منطق معلم. امروز قاعده‌محور است. برای مدل زبانی، همان رابط `TutorBrain` را پیاده کن.
- `src/speech/tts.ts` خروجی صدا. برای مدل محلی مثل Piper، همان رابط `TtsEngine` را پیاده کن.
- `src/speech/recognition.ts` ورودی گفتار مرورگر.
- `src/session/log.ts` دفتر جلسه در حافظهٔ مرورگر.

### نقشهٔ راه

- [x] **گام صفر:** چرخهٔ کامل کار: گفتار در مرورگر، معلم قاعده‌محور، اصلاح، قدم بعدی، دفتر جلسه.
- [ ] **گام یک:** مدل تلفظ محلی (Piper) برای فارسی.
- [ ] **گام دو:** شنیدار محلی فارسی، بدون وابستگی به مرورگر.
- [ ] **گام سه:** مغز معلم با مدل زبانی محلی.
- [ ] **گام چهار:** نمرهٔ تلفظ با مقایسهٔ صدا.
- [ ] **گام پنج:** استقرار در مدرسه، گروه کلاس و نمای معلم.

### مشارکت

یک قاعدهٔ اصلاح جدید، یک راهنمای تلفظ، یا آداپتور Piper، شروع خوبی است. پیش از تغییر بزرگ یک ایشو باز کن. کلید و فایل مدل را کامیت نکن.

</div>

## License

MIT © Sina Jr
