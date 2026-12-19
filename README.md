# بصرة زيزو

لعبة بصرة أونلاين لاتنين، فكرة محمد حمدي (زيزو). بتشتغل على الموبايل والكمبيوتر وتتثبت كتطبيق (PWA).

## الهيكل
- `public/`: الموقع (واجهة، قواعد اللعبة `game.js`، الحسابات `account.js`).
- `hub.js`: غرف اللعب والطابور والدعوات (مستقل عن مكان التشغيل).
- `src/worker.js`: ربط الـ Hub بـ Cloudflare (Worker + Durable Object).
- `accounts.js`: التحقق من الحساب وتسجيل الإحصائيات عبر Supabase.
- `supabase.sql`: الجداول والصلاحيات.
- `server.js`: تشغيل محلي بـ Node للتجربة بس.

## النشر على Cloudflare (مجاني)
1. Workers & Pages ثم Create ثم Import a repository، واختار المستودع.
2. سيب الإعدادات الافتراضية (الأمر `npx wrangler deploy`).
3. بعد النشر: Settings ثم Variables and Secrets، وضيف Secret باسم `SUPABASE_SERVICE_KEY`.

## تشغيل محلي
```
npm install
npm run dev
```
