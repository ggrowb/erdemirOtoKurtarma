import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const dist = join(root, 'dist');
const artifacts = process.env.QA_ARTIFACTS || '/opt/cursor/artifacts';
const chrome =
  process.env.CHROME_PATH ||
  ['/usr/bin/google-chrome', '/usr/bin/chromium-browser', '/usr/bin/chromium'].find((p) =>
    existsSync(p),
  ) ||
  '/usr/bin/google-chrome';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json',
};

mkdirSync(artifacts, { recursive: true });

function handler(req, res) {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  let path = decodeURIComponent(url.pathname);
  if (path.endsWith('/')) path += 'index.html';
  const file = join(dist, path);
  if (!file.startsWith(dist) || !existsSync(file)) {
    res.writeHead(404);
    res.end(`missing ${path}`);
    return;
  }
  const type = mime[extname(file)] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': type });
  res.end(readFileSync(file));
}

const viewports = [
  { name: 'desktop_1920', width: 1920, height: 1080 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'desktop_1280', width: 1280, height: 720 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];

const server = createServer(handler);
await new Promise((resolveReady) => server.listen(0, '127.0.0.1', resolveReady));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}/`;

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none', '--use-gl=swiftshader'],
});

const report = {
  consoleErrors: [],
  pageErrors: [],
  overflows: [],
  contrastSamples: [],
  interactions: {},
  screenshots: [],
  glyphCheck: null,
  framing: {},
};

try {
  const page = await browser.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') report.consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => report.pageErrors.push(String(err)));

  async function shot(name) {
    const path = join(artifacts, `${name}.png`);
    await page.screenshot({ path, type: 'png', fullPage: false });
    report.screenshots.push(name);
  }

  async function checkOverflow(label) {
    const overflow = await page.evaluate(() => {
      const doc = document.documentElement;
      const body = document.body;
      const dx = Math.max(doc.scrollWidth - window.innerWidth, body.scrollWidth - window.innerWidth);
      return { dx, scrollWidth: Math.max(doc.scrollWidth, body.scrollWidth), innerWidth: window.innerWidth };
    });
    if (overflow.dx > 1) report.overflows.push({ label, ...overflow });
  }

  // ---- Desktop 1920 hero + sections ----
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 90000 });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise((r) => setTimeout(r, 900));

  report.glyphCheck = await page.evaluate(() => {
    const sample = document.createElement('span');
    sample.className = 'serif-em';
    sample.style.cssText = 'position:fixed;left:-9999px;font-size:48px;font-style:italic;';
    sample.textContent = 'ğüşıöçĞÜŞİÖÇ Yoldayız.';
    document.body.appendChild(sample);
    const style = getComputedStyle(sample);
    const family = style.fontFamily;
    const italic = style.fontStyle;
    document.body.removeChild(sample);
    return { family, italic, sample: 'ğüşıöçĞÜŞİÖÇ' };
  });

  report.framing['1920'] = await page.evaluate(() => {
    const canvas = document.querySelector('[data-spatial-hero]');
    const hud = document.querySelector('.hud-frame');
    if (!canvas || !hud) return null;
    const c = canvas.getBoundingClientRect();
    const h = hud.getBoundingClientRect();
    return {
      canvas: { w: Math.round(c.width), h: Math.round(c.height), aspect: +(c.width / c.height).toFixed(3) },
      hud: { w: Math.round(h.width), h: Math.round(h.height) },
    };
  });

  await shot('desktop_1920_hero');
  await checkOverflow('1920-hero');

  await page.evaluate(() => document.getElementById('nasil-calisir')?.scrollIntoView({ block: 'start' }));
  await new Promise((r) => setTimeout(r, 400));
  await shot('desktop_hydraulic');

  await page.evaluate(() => document.getElementById('ilk-60')?.scrollIntoView({ block: 'start' }));
  await new Promise((r) => setTimeout(r, 300));
  // Checklist 0→4
  report.interactions.checklist = await page.evaluate(async () => {
    const buttons = Array.from(document.querySelectorAll('[data-check]'));
    const count = () => document.querySelector('[data-check-count]')?.textContent?.trim();
    const barWidth = () => {
      const bar = document.querySelector('[data-check-bar]');
      if (!bar) return null;
      const cs = getComputedStyle(bar);
      return { width: cs.width, inline: bar.style.width, pctAttr: bar.getAttribute('data-progress') };
    };
    const steps = [count()];
    for (const btn of buttons) {
      btn.click();
      steps.push(count());
    }
    return { steps, final: count(), bar: barWidth() };
  });
  await new Promise((r) => setTimeout(r, 450));
  report.interactions.checklistBarAfterWait = await page.evaluate(() => {
    const bar = document.querySelector('[data-check-bar]');
    const track = document.querySelector('[data-check-progress]');
    if (!bar || !track) return null;
    const br = bar.getBoundingClientRect();
    const tr = track.getBoundingClientRect();
    return {
      fillPx: Math.round(br.width),
      trackPx: Math.round(tr.width),
      ratio: tr.width ? +(br.width / tr.width).toFixed(2) : 0,
      cssVar: getComputedStyle(track).getPropertyValue('--check-progress').trim(),
    };
  });
  await shot('desktop_checklist');

  await page.evaluate(() => document.getElementById('bolgeler')?.scrollIntoView({ block: 'start' }));
  await new Promise((r) => setTimeout(r, 400));
  await page.evaluate(() => {
    document.querySelector('[data-map-chip="Özlüce"]')?.click();
  });
  await new Promise((r) => setTimeout(r, 700));
  report.interactions.mapPrefill = await page.evaluate(() => {
    const pressed = document.querySelector('[data-group="place"][aria-pressed="true"]')?.getAttribute('data-value');
    const sevk = document.getElementById('sevk');
    const top = sevk?.getBoundingClientRect().top ?? 9999;
    return {
      chipClicked: true,
      placePressed: pressed,
      scrolledNearSevk: top < window.innerHeight * 0.85,
    };
  });
  await page.evaluate(() => document.getElementById('bolgeler')?.scrollIntoView({ block: 'start' }));
  await new Promise((r) => setTimeout(r, 400));
  await shot('desktop_map');

  await page.evaluate(() => document.getElementById('sevk')?.scrollIntoView({ block: 'start' }));
  await new Promise((r) => setTimeout(r, 300));
  report.interactions.dispatch = await page.evaluate(() => {
    const preview = document.querySelector('[data-preview]')?.textContent || '';
    const gps = Boolean(document.querySelector('[data-gps-btn]'));
    const copy = document.querySelectorAll('[data-copy]').length;
    return { previewHasOzluce: /Özlüce/i.test(preview), gpsBtn: gps, copyButtons: copy, previewLen: preview.length };
  });
  await shot('desktop_dispatch');

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await new Promise((r) => setTimeout(r, 250));
  await shot('desktop_footer');
  await checkOverflow('1920-footer');

  // Contrast samples
  report.contrastSamples = await page.evaluate(() => {
    function parseColor(input) {
      if (!input) return [4, 8, 18];
      if (input.startsWith('#')) {
        const h = input.slice(1);
        const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
        return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
      }
      const m = input.match(/\d+/g);
      if (!m || m.length < 3) return [4, 8, 18];
      return m.slice(0, 3).map(Number);
    }
    function lum(rgb) {
      const [r, g, b] = parseColor(rgb).map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    function ratio(fg, bg) {
      const L1 = lum(fg);
      const L2 = lum(bg);
      const hi = Math.max(L1, L2);
      const lo = Math.min(L1, L2);
      return (hi + 0.05) / (lo + 0.05);
    }
    const voidBg = '#040812';
    const samples = [
      ['.hero-title', voidBg],
      ['.hero-lead', voidBg],
      ['.section-lead', voidBg],
      ['.pill-clock', voidBg],
      ['.map-note', voidBg],
      ['.btn-cobalt', '#0052ff'],
    ];
    return samples.map(([sel, bg]) => {
      const el = document.querySelector(sel);
      if (!el) return { sel, ok: false };
      const cs = getComputedStyle(el);
      // For gradient-clipped titles, use ink token fallback
      let fg = cs.color;
      if (sel === '.hero-title') fg = '#f5f8ff';
      const r = ratio(fg, bg);
      return { sel, ratio: +r.toFixed(2), aa: r >= 4.5, aaa: r >= 7 };
    });
  });

  // ---- 1440 hero ----
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise((r) => setTimeout(r, 700));
  report.framing['1440'] = await page.evaluate(() => {
    const c = document.querySelector('[data-spatial-hero]')?.getBoundingClientRect();
    return c ? { w: Math.round(c.width), h: Math.round(c.height), aspect: +(c.width / c.height).toFixed(3) } : null;
  });
  await shot('desktop_hero');
  await checkOverflow('1440');

  // ---- 1280 hero ----
  await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
  await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise((r) => setTimeout(r, 700));
  report.framing['1280'] = await page.evaluate(() => {
    const c = document.querySelector('[data-spatial-hero]')?.getBoundingClientRect();
    return c ? { w: Math.round(c.width), h: Math.round(c.height), aspect: +(c.width / c.height).toFixed(3) } : null;
  });
  await shot('desktop_1280_hero');
  await checkOverflow('1280');

  // ---- Tablet ----
  await page.setViewport({ width: 768, height: 1024, deviceScaleFactor: 1 });
  await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise((r) => setTimeout(r, 600));
  await shot('tablet_hero');
  await checkOverflow('tablet');

  // ---- Mobile ----
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 });
  await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise((r) => setTimeout(r, 600));
  await shot('mobile_hero');
  await page.evaluate(() => document.getElementById('sevk')?.scrollIntoView({ block: 'start' }));
  await new Promise((r) => setTimeout(r, 300));
  await shot('mobile_dispatch');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await new Promise((r) => setTimeout(r, 250));
  await shot('mobile_footer');
  await checkOverflow('mobile');

  // ---- Reduced motion Canvas2D fallback ----
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(baseUrl, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise((r) => setTimeout(r, 500));
  report.interactions.reducedMotion = await page.evaluate(() => {
    const canvas = document.querySelector('[data-spatial-hero]');
    return { hasCanvas: Boolean(canvas), width: canvas?.width || 0, height: canvas?.height || 0 };
  });
  await shot('desktop_fallback_canvas2d');

  // ---- OG image ----
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.goto(`${baseUrl}og/`, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.evaluateHandle('document.fonts.ready');
  await new Promise((r) => setTimeout(r, 400));
  const ogPath = join(artifacts, 'og_image.png');
  await page.screenshot({ path: ogPath, type: 'png' });
  // Also write into public for shipping
  writeFileSync(join(root, 'public', 'og-image.png'), readFileSync(ogPath));
  report.screenshots.push('og_image');

  writeFileSync(join(artifacts, 'qa-report.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));

  const failed =
    report.consoleErrors.length > 0 ||
    report.pageErrors.length > 0 ||
    report.overflows.length > 0 ||
    report.interactions.checklist?.final !== '4 / 4';

  if (failed) {
    console.error('QA FAILED');
    process.exitCode = 1;
  } else {
    console.log('QA PASSED');
  }
} finally {
  await browser.close();
  server.close();
}
