# BILHUB-AI

مساعد ذكي عربي (RTL) يعمل من أي متصفح أو جهاز دون إعداد من المستخدم. الواجهة والخلفية على نفس النطاق، ولا تظهر أي مفاتيح أو كلمات مرور داخل الصفحة.

## النشر الأساسي: Render

- المستودع: `https://github.com/bilalbilhub/bilhub-ai-render`
- الخدمة: Web Service من Dockerfile في جذر المستودع
- المنفذ: `10000` (يجب ضبطه في متغيرات البيئة)
- الفحص الصحي: `/health`
- متغيرات البيئة المطلوبة:
  - `OPENCODE_PASSWORD` — كلمة مرور داخلية تُحقن في nginx ولا تظهر في الصفحة
  - `PORT=10000`

بعد النشر، افتح الرابط الذي يوفره Render. لا داعي لأي إعداد من المستخدم.

## البديل: Fly.io

النسخة السابقة تعمل على `https://bilhub-ai.fly.dev`، وتبقى كنسخة احتياطية. الإعداد في `fly.toml`.

## البنية

- `index.html` — الواجهة: محادثات محفوظة تلقائيًا، اختيار الموديل من الأسفل مع خيار «تلقائي»، إرفاق ملفات/صور، بطاقات ملفات قابلة للتنزيل، وأكواد داخل صناديق.
- `start.sh` — يضبط مصادقة nginx ثم يشغّل OpenCode وnginx معًا.
- `nginx.conf.template` — يserve الصفحة ويوكّل `/api/*` إلى OpenCode على نفس النطاق.
- `opencode.json` + `BILHUB.md` — يثبّتان هوية BILHUB-AI ويجعلان المهارات تُطبّق تلقائيًا وصامتة.
- `skills.zip` — حزمة الـ17 مهارة (14 مهارة محلية + 3 مهارات مدمجة هي `browser` و`opencode` و`report`) تُفكّ إلى `~/.config/opencode/skills` أثناء بناء الصورة.

## التطوير محليًا

```sh
docker build -t bilhub-ai .
docker run -p 10000:10000 -e OPENCODE_PASSWORD=test -e PORT=10000 bilhub-ai
```

ثم افتح `http://localhost:10000`.
