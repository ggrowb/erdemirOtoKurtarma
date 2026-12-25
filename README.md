# ERDEMİR Oto Kurtarma — demo önizleme

Nilüfer / Bursa için hazırlanmış tek sayfalık satış demosu. Astro 5, statik çıktı.

Bu bir GrowB Dijital önizlemesidir. Sayfa `noindex, nofollow` ile işaretlidir. İçerik yalnızca doğrulanmış işletme bilgilerini kullanır.

## Yerel geliştirme

```bash
npm install
npm run dev
```

Kök dizinde önizleme: [http://localhost:4321](http://localhost:4321)

## İki derleme kipi

Grok Build / kök yayın:

```bash
npm run build
npm run preview
```

GitHub Pages (`ggrowb/erdemirOtoKurtarma`):

```bash
ASTRO_BASE=/erdemirOtoKurtarma ASTRO_SITE=https://ggrowb.github.io npm run build
```

`astro.config.mjs` `ASTRO_BASE` ve `ASTRO_SITE` değerlerini okur. `favicon.svg` ve `og-image.png` yolları `import.meta.env.BASE_URL` ile üretilir.

## GitHub Pages’e taşıma

1. Bu depoyu `ggrowb/erdemirOtoKurtarma` olarak yansıtın veya aynı içeriği o depoya aktarın.
2. GitHub’da Settings → Pages kaynağını **GitHub Actions** yapın.
3. `main` dalına gönderim `.github/workflows/pages.yml` iş akışını çalıştırır.
4. Yayın adresi: `https://ggrowb.github.io/erdemirOtoKurtarma/`

İş akışı derlemede `ASTRO_BASE=/erdemirOtoKurtarma` ve `ASTRO_SITE=https://ggrowb.github.io` kullanır.
