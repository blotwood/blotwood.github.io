# Blotwood Wiki

Blotwood oyununun wikisi ve yasal sayfaları. Kurulum istemez: `index.html` dosyasına çift tıklayınca açılır.

## GitHub'da yayımlamak

1. github.com'da **New repository** ile yeni bir depo aç. Ücretsiz hesapta Pages için **Public** seç.
2. **Add file > Upload files** de. Bu klasörün **içindekileri** (klasörün kendisini değil) sayfaya sürükle, **Commit changes** de.
3. **Settings > Pages** bölümünde **Deploy from a branch**, `main`, `/ (root)` seç ve **Save** de.
4. Birkaç dakika sonra adres hazır olur: `https://KULLANICI.github.io/DEPO/`

Mağazaların istediği doğrudan adresler: `/privacy/`, `/terms/`, `/contact/`

## Dosyalar

- `js/text.js`: elle yazılan bütün yazılar ve yasal metinler. Her yazı `[Türkçe, English]` çiftidir.
- `js/data.js`: oyunun dosyalarından üretilir, elle değiştirme.
- `js/app.js`, `css/site.css`: sayfalar ve görünüş.

Siteyi GitHub Pages dışında bir yerde yayımlarsan `js/text.js` içindeki gizlilik metninin "Bu site" bölümünü değiştir.
