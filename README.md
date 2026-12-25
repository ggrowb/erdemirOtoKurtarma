# ERDEMİR Oto Kurtarma — Üçevler Atelier

Nilüfer / Bursa için hazırlanmış tek sayfalık satış demosu. Astro 5, statik çıktı.

**Üçevler Atelier** — Swiss editorial automotive magazine: chalk/titanium yüzey, karbon mürekkep tipografi (Archivo + Instrument Serif + IBM Plex Mono), kobalt manifesto bantları ve yalnızca canlı durum için signal lime.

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

`astro.config.mjs` `ASTRO_BASE` ve `ASTRO_SITE` değerlerini okur. `favicon.svg`, `og-image.png` ve `fonts.css` yolları `import.meta.env.BASE_URL` / `assetUrl()` ile üretilir. Tipografi `public/fonts` altında self-host edilir.

## OG görseli

```bash
npm run build
npm run og
```

`public/og-image.png` (1200×630) `/og/` sayfasından headless Chromium ile üretilir.

## QA

```bash
npm run build
ARTIFACTS_DIR=/opt/cursor/artifacts npm run qa
```

## GitHub Pages’e taşıma

1. Bu depoyu `ggrowb/erdemirOtoKurtarma` olarak yansıtın veya aynı içeriği o depoya aktarın.
2. GitHub’da Settings → Pages kaynağını **GitHub Actions** yapın.
3. `main` dalına gönderim `.github/workflows/pages.yml` iş akışını çalıştırır.
4. Yayın adresi: `https://ggrowb.github.io/erdemirOtoKurtarma/`

İş akışı derlemede `ASTRO_BASE=/erdemirOtoKurtarma` ve `ASTRO_SITE=https://ggrowb.github.io` kullanır.
