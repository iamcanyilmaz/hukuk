# Hukuk · HUK101U çalışma uygulaması

Kısa notlar, flash kartlar (aralıklı tekrar), deneme sınavı ve yanlış defteri. Tek sayfa, sunucu gerektirmez; ilerleme tarayıcıda (localStorage) saklanır.

## Yayınlama — hukuk.canyilmaz.cloud

**A) Coolify (önerilen):** Bu klasörü bir git deposuna at → Coolify'da yeni uygulama → Build Pack: **Dockerfile** → Domain: `https://hukuk.canyilmaz.cloud` → Deploy. Port: 80.

**B) Statik hosting (Hostinger vb.):** `hukuk-site.zip` içindekileri alan adının kök klasörüne (public_html) yükle. Başka bir şey gerekmez.

DNS: `hukuk` alt alan adı için A kaydı sunucunun IP'sine.

## iPhone'da ana ekrana ekleme
Safari'de siteyi aç → Paylaş → **Ana Ekrana Ekle**.

## Geliştirme
```
npm install
npm run dev     # geliştirme
npm run build   # dist/ klasörüne tek dosya index.html üretir
```

## İçerik ekleme (final için 5-8. üniteler)
`src/data/` altına `u5.js` gibi yeni dosya ekle (u1.js ile aynı yapı) ve `src/data/index.js` içindeki `UNITS` listesine ekle.
