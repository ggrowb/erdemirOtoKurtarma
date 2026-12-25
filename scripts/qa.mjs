import { createServer } from 'node:http';
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const dist = join(root, 'dist');
const artifacts = process.env.ARTIFACTS_DIR || '/opt/cursor/artifacts';
const chrome = process.env.CHROME_PATH || '/usr/local/bin/google-chrome';
const basePath = process.env.QA_BASE || '/';

mkdirSync(artifacts, { recursive: true });

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json',
};

function stripBase(pathname) {
  const normalized = basePath.endsWith('/') ? basePath.slice(0, -1) : basePath;
  if (!normalized || normalized === '/') return pathname;
  if (pathname === normalized) return '/';
  if (pathname.startsWith(normalized + '/')) return pathname.slice(normalized.length);
  return pathname;
}

function handler(req, res) {
  const url = new URL(req.url || '/', 'http://127.0.0.1');
  let path = stripBase(decodeURIComponent(url.pathname));
  if (path.endsWith('/')) path += 'index.html';
  if (path === '') path = '/index.html';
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
  { name: 'desktop_1920', width: 1920, height: 1080, shots: ['hero', 'scenarios', 'dispatch', 'safety', 'footer'] },
  { name: 'desktop_1440', width: 1440, height: 900, shots: ['hero'] },
  { name: 'tablet_768', width: 768, height: 1024, shots: ['hero'] },
  { name: 'mobile_390', width: 390, height: 844, shots: ['hero', 'dispatch', 'footer'] },
];

const server = createServer(handler);
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const { port } = server.address();
const origin = `http://127.0.0.1:${port}`;
const home =
  basePath === '/' ? `${origin}/` : `${origin}${basePath.endsWith('/') ? basePath : basePath + '/'}`;

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none'],
});

const report = {
  home,
  errors: [],
  overflows: [],
  interactions: {},
  screenshots: [],
  contrastNotes: [],
};

function attachLogging(page, label) {
  page.on('pageerror', (err) => report.errors.push({ label, type: 'pageerror', message: String(err) }));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      report.errors.push({ label, type: 'console', message: msg.text() });
    }
  });
  page.on('requestfailed', (req) => {
    report.errors.push({
      label,
      type: 'requestfailed',
      message: `${req.url()} :: ${req.failure()?.errorText || 'fail'}`,
    });
  });
}

async function checkOverflow(page, label) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const dx = Math.max(doc.scrollWidth, body.scrollWidth) - window.innerWidth;
    return { dx, scrollWidth: Math.max(doc.scrollWidth, body.scrollWidth), innerWidth: window.innerWidth };
  });
  if (overflow.dx > 1) {
    report.overflows.push({ label, ...overflow });
  }
  return overflow;
}

async function shot(page, file) {
  const path = join(artifacts, file);
  await page.screenshot({ path, fullPage: false, type: 'png' });
  report.screenshots.push(file);
  return path;
}

async function scrollToId(page, id) {
  await page.evaluate((targetId) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const header = document.querySelector('.site-header');
    const offset = (header?.getBoundingClientRect().height || 64) + 12;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo(0, Math.max(0, top));
  }, id);
  await new Promise((r) => setTimeout(r, 280));
}

try {
  for (const vp of viewports) {
    const page = await browser.newPage();
    attachLogging(page, vp.name);
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    await page.goto(home, { waitUntil: 'networkidle0', timeout: 90000 });
    await page.evaluateHandle('document.fonts.ready');
    await checkOverflow(page, `${vp.name}:load`);

    if (vp.shots.includes('hero')) {
      const name =
        vp.name === 'desktop_1920'
          ? 'desktop_1920_hero.png'
          : vp.name === 'desktop_1440'
            ? 'desktop_hero.png'
            : vp.name === 'tablet_768'
              ? 'tablet_hero.png'
              : 'mobile_hero.png';
      await page.evaluate(() => window.scrollTo(0, 0));
      await shot(page, name);
    }

    if (vp.shots.includes('scenarios')) {
      await scrollToId(page, 'senaryolar');
      await shot(page, 'desktop_scenarios.png');
      const tabs = await page.$$('[data-scenario-tab]');
      for (const tab of tabs.slice(0, 3)) {
        await tab.click();
        await new Promise((r) => setTimeout(r, 150));
      }
      report.interactions.scenarios = tabs.length;
    }

    if (vp.shots.includes('dispatch')) {
      await scrollToId(page, 'sevk');
      await page.waitForSelector('[data-dispatch]', { visible: true });
      await page.evaluate(() => {
        const dock = document.querySelector('.mobile-dock');
        if (dock instanceof HTMLElement) dock.style.display = 'none';
      });
      const file = vp.name.startsWith('mobile') ? 'mobile_dispatch.png' : 'desktop_dispatch.png';
      const sheet = await page.$('[data-dispatch]');
      if (sheet) {
        const path = join(artifacts, file);
        await sheet.screenshot({ path, type: 'png' });
        report.screenshots.push(file);
      } else {
        await shot(page, file);
      }
      await page.evaluate(() => {
        const dock = document.querySelector('.mobile-dock');
        if (dock instanceof HTMLElement) dock.style.display = '';
      });
      await page.click('[data-group="issue"][data-value="Lastik Sorunu"]');
      await page.click('[data-group="place"][data-value="Görükle"]');
      await page.type('[data-vehicle]', 'Binek · yürür değil');
      const preview = await page.$eval('[data-preview]', (el) => el.textContent || '');
      if (!preview.includes('Lastik Sorunu') || !preview.includes('Görükle')) {
        report.errors.push({ label: vp.name, type: 'dispatch', message: 'preview mismatch' });
      }
      report.interactions.dispatch = true;
    }

    if (vp.shots.includes('safety')) {
      await scrollToId(page, 'guvenlik');
      await shot(page, 'desktop_safety.png');
      const steps = await page.$$('[data-safety-step]');
      for (const step of steps) await step.click();
      const progress = await page.$eval('[data-safety-progress]', (el) => el.textContent || '');
      if (!progress.includes('4 / 4')) {
        report.errors.push({ label: vp.name, type: 'safety', message: progress });
      }
      report.interactions.safety = true;
    }

    if (vp.shots.includes('footer')) {
      await page.evaluate(() => {
        const footer = document.querySelector('.site-footer');
        if (!footer) return;
        const top = footer.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, Math.max(0, top - 8));
      });
      await new Promise((r) => setTimeout(r, 300));
      const file = vp.name.startsWith('mobile') ? 'mobile_footer.png' : 'desktop_footer.png';
      await page.evaluate(() => {
        const dock = document.querySelector('.mobile-dock');
        if (dock instanceof HTMLElement) dock.style.visibility = 'hidden';
      });
      const footerEl = await page.$('.site-footer');
      if (footerEl) {
        const path = join(artifacts, file);
        await footerEl.screenshot({ path, type: 'png' });
        report.screenshots.push(file);
      } else {
        await shot(page, file);
      }
      await page.evaluate(() => {
        const dock = document.querySelector('.mobile-dock');
        if (dock instanceof HTMLElement) dock.style.visibility = '';
      });
      await checkOverflow(page, `${vp.name}:footer`);
    }

    // FAQ + menu on mobile
    if (vp.name === 'mobile_390') {
      await page.click('[data-menu-toggle]');
      await new Promise((r) => setTimeout(r, 250));
      const open = await page.$eval('[data-drawer]', (el) => el.classList.contains('is-open'));
      report.interactions.mobileMenu = open;
      await page.keyboard.press('Escape');
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await new Promise((r) => setTimeout(r, 250));
      const clearance = await page.evaluate(() => {
        const dock = document.querySelector('.mobile-dock');
        const demo = document.querySelector('.demo-pill');
        if (!dock || !demo) return null;
        const d = dock.getBoundingClientRect();
        const p = demo.getBoundingClientRect();
        return {
          dockTop: d.top,
          demoBottom: p.bottom,
          gap: d.top - p.bottom,
          demoInView: p.bottom > 0 && p.top < window.innerHeight,
        };
      });
      report.interactions.dockClearance = clearance;
      if (clearance?.demoInView && clearance.gap < 8) {
        report.errors.push({ label: 'dock', type: 'overlap', message: JSON.stringify(clearance) });
      }
    }

    if (vp.name === 'desktop_1920') {
      await scrollToId(page, 'sss');
      const summary = await page.$('#sss summary');
      if (summary) {
        await summary.click();
        const open = await page.$eval('#sss details', (el) => el.open);
        report.interactions.faq = open;
      }
    }

    // reduced motion pass
    if (vp.name === 'desktop_1440') {
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      await page.reload({ waitUntil: 'networkidle0' });
      const anim = await page.evaluate(() => {
        const track = document.querySelector('.ticker-track');
        if (!track) return null;
        return getComputedStyle(track).animationName;
      });
      report.interactions.reducedMotion = anim;
      if (anim && anim !== 'none') {
        report.errors.push({ label: 'reduced-motion', type: 'animation', message: anim });
      }
    }

    await checkOverflow(page, `${vp.name}:end`);
    await page.close();
  }

  // OG artifact copy if present
  const ogPublic = join(root, 'public', 'og-image.png');
  if (existsSync(ogPublic)) {
    writeFileSync(join(artifacts, 'og_image.png'), readFileSync(ogPublic));
    report.screenshots.push('og_image.png');
  }

  // Basic contrast sampling via computed styles
  {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
    await page.goto(home, { waitUntil: 'networkidle0' });
    const samples = await page.evaluate(() => {
      function parse(c) {
        const m = c.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
        if (!m) return null;
        return [Number(m[1]), Number(m[2]), Number(m[3])];
      }
      function lum([r, g, b]) {
        const a = [r, g, b].map((v) => {
          v /= 255;
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
      }
      function ratio(fg, bg) {
        const L1 = lum(fg);
        const L2 = lum(bg);
        const light = Math.max(L1, L2);
        const dark = Math.min(L1, L2);
        return (light + 0.05) / (dark + 0.05);
      }
      const checks = [
        { sel: '.hero h1', fg: null, bg: [246, 247, 249] },
        { sel: '.btn-cobalt', fg: [255, 255, 255], bg: [0, 71, 204] },
        { sel: '.section--cobalt h2', fg: [255, 255, 255], bg: [0, 71, 204] },
        { sel: '.section--ink h2', fg: [255, 255, 255], bg: [8, 16, 28] },
        { sel: '.section--ink h2 em', fg: [210, 255, 40], bg: [8, 16, 28] },
        { sel: '.section--chalk .lead', fg: null, bg: [246, 247, 249] },
      ];
      return checks.map((c) => {
        const el = document.querySelector(c.sel);
        if (!el) return { sel: c.sel, ok: false };
        const cs = getComputedStyle(el);
        const fg = c.fg || parse(cs.color);
        const background = c.bg;
        if (!fg || !background) return { sel: c.sel, ok: false };
        const r = ratio(fg, background);
        return { sel: c.sel, ratio: Number(r.toFixed(2)), ok: r >= 4.4 };
      });
    });
    report.contrastNotes = samples;
    for (const s of samples) {
      if (!s.ok) {
        report.errors.push({ label: 'contrast', type: 'aa', message: JSON.stringify(s) });
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}

const outPath = join(artifacts, 'qa-report.json');
writeFileSync(outPath, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));

if (report.errors.length || report.overflows.length) {
  console.error('QA FAILED');
  process.exit(1);
}
console.log('QA PASSED');
