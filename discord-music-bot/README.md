# 🎵 بوت الميوزك لديسكورد

بوت ميوزك احترافي بمستوى البوتات المشهورة — أوامر Slash، أزرار تحكم، فلاتر صوتية، كلمات أغاني، وتشغيل تلقائي.

## ✨ المميزات

- 🎧 تشغيل من **يوتيوب** و**ساوند كلاود** و**سبوتيفاي** و**آبل ميوزك** (رابط أو بحث بالاسم)
- 🔍 **اقتراحات بحث فورية** وأنت تكتب في أمر `/play`
- 🎛️ **أزرار تحكم** تحت رسالة "يتم التشغيل الآن" (سابق / إيقاف / تخطي / خلط / إيقاف كامل)
- 📃 قائمة انتظار مع صفحات، خلط، قفز، حذف
- 🔁 أوضاع تكرار: أغنية / قائمة / **تشغيل تلقائي** لأغاني مشابهة
- ✨ فلاتر صوتية: Bassboost, Nightcore, Vaporwave, 8D, Karaoke
- 📝 كلمات الأغاني (`/lyrics`)
- 👋 يطلع تلقائياً إذا فضى الروم (توفير موارد)
- 🌐 كل الرسائل بالعربي

## 📋 المتطلبات

1. **Node.js 18 أو أحدث** — حمّله من [nodejs.org](https://nodejs.org)
2. **FFmpeg** — ينزل تلقائياً مع التنصيب، وإذا فشل نزّله يدوياً:
   - ويندوز: `winget install ffmpeg` أو من [ffmpeg.org](https://ffmpeg.org/download.html)
   - لينكس: `sudo apt install ffmpeg`
   - ماك: `brew install ffmpeg`

## 🚀 التشغيل

### 1. أنشئ تطبيق البوت

1. روح لـ [Discord Developer Portal](https://discord.com/developers/applications) واضغط **New Application**
2. من تبويب **Bot**: اضغط **Reset Token** وانسخ التوكن (لا تعطيه أحد!)
3. من تبويب **General Information**: انسخ **Application ID**
4. من تبويب **Installation** (أو OAuth2 → URL Generator): اختر Scopes: `bot` + `applications.commands`، وصلاحيات: `Connect`, `Speak`, `Send Messages`, `Embed Links` — وافتح الرابط الناتج لدعوة البوت لسيرفرك

### 2. جهّز الملفات

```bash
cd discord-music-bot
npm install
```

انسخ ملف الإعدادات وعبّيه:

```bash
cp .env.example .env
```

افتح `.env` وحط `DISCORD_TOKEN` و `CLIENT_ID` (و `GUILD_ID` لسيرفر التجربة إذا تبي الأوامر تظهر فوراً).

### 3. سجّل الأوامر وشغّل

```bash
npm run deploy   # مرة وحدة (وكل ما أضفت/عدّلت أمر)
npm start        # تشغيل البوت
```

إذا شفت `✅ تم تسجيل الدخول` فالبوت جاهز — اكتب `/play` في سيرفرك 🎉

## 🎮 الأوامر

| الأمر | الوصف |
|---|---|
| `/play` | تشغيل أغنية أو قائمة (اسم أو رابط) |
| `/pause` / `/resume` | إيقاف مؤقت / إكمال |
| `/skip` / `/back` | التالي / السابق |
| `/seek` | الانتقال لدقيقة معينة (مثل `1:30`) |
| `/stop` | إيقاف كامل والخروج من الروم |
| `/queue` | عرض قائمة الانتظار |
| `/nowplaying` | الأغنية الحالية + شريط تقدم + أزرار |
| `/shuffle` | خلط القائمة |
| `/loop` | تكرار: أغنية / قائمة / تشغيل تلقائي |
| `/jump` / `/remove` / `/clear` | قفز / حذف / مسح القائمة |
| `/volume` | مستوى الصوت (1-100) |
| `/filter` | فلاتر صوتية |
| `/lyrics` | كلمات الأغنية |
| `/help` | قائمة الأوامر |

## 🛠️ حلول مشاكل شائعة

- **الأوامر ما تظهر:** تأكدت شغّلت `npm run deploy`؟ بدون `GUILD_ID` التسجيل العالمي ياخذ حتى ساعة.
- **البوت يدخل الروم بس ما فيه صوت:** تأكد FFmpeg منصّب (`ffmpeg -version`)، وأن البوت عنده صلاحية **Speak**.
- **خطأ بتشغيل بعض أغاني يوتيوب:** حدّث الحزم: `npm update discord-player-youtubei youtube-dl-exec`.

## ⚙️ التقنيات

- [discord.js v14](https://discord.js.org) — مكتبة ديسكورد الرسمية
- [discord-player v7](https://discord-player.js.org) — محرك التشغيل (نفس اللي تعتمد عليه بوتات مشهورة كثيرة)
- discord-player-youtubei — مشغّل يوتيوب
- mediaplex — ترميز الصوت
