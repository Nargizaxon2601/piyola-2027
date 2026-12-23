# Piyola 2027

Rishton piyolasidagi choy barglari 2027-yil uchun **hazil bashorat** aytadigan 3D o'yin. Brauzerda va Telegram Mini App sifatida ishlaydi.

- **Sayt:** https://nargizaxon2601.github.io/piyola-2027/
- **Bot:** https://t.me/Piyola2027_bot

## Ichida nima bor
- 3D piyola, choynak, choyni barmoq bilan aylantirish, barglardan yig'iladigan belgi
- 12 ta belgi kolleksiyasi (nodir Oltin Toj bilan)
- Do'stga chaqiruv havolasi, ovozlar, Yangi yil sanog'i va mushaklar, kunlik bashorat
- Shaxsiy ishlar ro'yxati (qilingan / qilinmagan) va eslatma. Eslatma ilova ochiq paytda chiqadi, yopiq payt uchun Google Taqvim tugmasi bor
- Do'stlik choyi, kunlik vazifa, "Barg tutish" va "Topag'on" o'yinlari
- Shu telefondagi natijalar reytingi, bashorat kartochkasini rasm qilib olish

## Tuzilishi
| Fayl | Vazifasi |
|---|---|
| `js/config.js` | bot va kanal havolasi |
| `js/content.js` | bashorat matnlari, kunlik vazifalar |
| `js/symbols.js` | belgilar shakli |
| `js/scene.js` | 3D sahna (Three.js) |
| `js/sound.js` | ovozlar (WebAudio) |
| `js/app.js` | ekranlar va o'yin mantig'i |

Server kerak emas. Ismlar serverga yuborilmaydi: brauzerda (Telegram'da esa Telegram xotirasida ham) saqlanadi.

**Bot tokenini bu repoga yozmang.**

Yangilaganda `index.html` dagi hamma `v=` va `VERSIYA` hamda `version.json` dagi sonni oshiring, shunda Telegram yangi versiyani ochadi.

Lokal ishga tushirish: `python -m http.server` va `http://localhost:8000`.
