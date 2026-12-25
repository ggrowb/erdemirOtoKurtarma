import pkg from '/tmp/lab/node_modules/playwright-core/index.js';
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
const { chromium } = pkg;

const BASE = process.env.QA_BASE || 'http://127.0.0.1:4321';
const OUT = process.env.QA_OUT || '/opt/cursor/artifacts';
mkdirSync(OUT, { recursive: true });
mkdirSync('/cursor/stores/self/artifacts', { recursive: true });

const viewports = [
  { name: 'desktop_1920', w: 1920, h: 1080 },
  { name: 'desktop', w: 1440, h: 900 },
  { name: 'tablet', w: 768, h: 1024 },
  { name: 'mobile', w: 390, h: 844 },
];

const browser = await chromium.launch({
  executablePath: '/usr/local/bin/google-chrome',
  args: [
    '--no-sandbox',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
  ],
});

const report = { errors: [], overflows: [], checks: [], shots: [] };

async function shot(page, name, full = false) {
  const path = join(OUT, `${name}.png`);
  await page.screenshot({ path, fullPage: full });
  copyFileSync(path, join('/cursor/stores/self/artifacts', `${name}.png`));
  report.shots.push(path);
  return path;
}

async function checkOverflow(page, label) {
  const bad = await page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const sw = Math.max(doc.scrollWidth, body.scrollWidth);
    const cw = Math.max(doc.clientWidth, body.clientWidth);
    return { sw, cw, overflow: sw > cw + 1 };
  });
  if (bad.overflow) report.overflows.push({ label, ...bad });
  return bad;
}

async function waitFonts(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

// Main interactive pass at 1440
{
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const cons = [];
  page.on('console', (m) => {
    if (m.type() === 'error') cons.push(m.text());
  });
  page.on('pageerror', (e) => cons.push(String(e.message)));

  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await waitFonts(page);
  await shot(page, 'desktop_hero');
  await shot(page, 'desktop_1920_hero'); // will overwrite with real 1920 later

  // dispatch interaction
  await page.locator('#sevk').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Kaza / Hasar' }).click();
  await page.getByRole('button', { name: 'SUV / 4x4', exact: true }).click();
  await page.locator('[data-dispatch] [data-group="place"][data-value="Görükle"]').click();
  await page.locator('[data-street]').fill('Üniversite girişi');
  const preview = await page.locator('[data-preview]').innerText();
  if (!preview.includes('Kaza') || !preview.includes('Görükle')) {
    report.errors.push('Dispatch preview missing selections: ' + preview);
  } else report.checks.push('dispatch-preview-ok');
  await shot(page, 'desktop_dispatch');

  // map
  await page.locator('#bolgeler').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.locator('[data-map-chip="Özlüce"]').click();
  await page.waitForTimeout(400);
  // should scroll to sevk and set place
  const placePressed = await page
    .locator('[data-dispatch] [data-group="place"][data-value="Özlüce"]')
    .getAttribute('aria-pressed');
  if (placePressed !== 'true') report.errors.push('Map chip did not prefill Özlüce');
  else report.checks.push('map-prefill-ok');
  await page.locator('#bolgeler').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await shot(page, 'desktop_map');

  await page.locator('#hizmetler').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await shot(page, 'desktop_services');

  await page.locator('#sss').scrollIntoViewIfNeeded();
  await page.locator('#sss details').first().click();
  await page.waitForTimeout(200);

  await page.locator('footer').scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await shot(page, 'desktop_footer');

  await checkOverflow(page, 'desktop-1440');
  if (cons.length) report.errors.push(...cons.map((c) => 'console: ' + c));
  else report.checks.push('desktop-no-console-errors');
  await page.close();
}

// Viewport matrix
for (const vp of viewports) {
  const page = await browser.newPage({
    viewport: { width: vp.w, height: vp.h },
    deviceScaleFactor: vp.w >= 1440 ? 1 : 2,
  });
  const cons = [];
  page.on('console', (m) => {
    if (m.type() === 'error') cons.push(m.text());
  });
  page.on('pageerror', (e) => cons.push(String(e.message)));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await waitFonts(page);

  if (vp.name === 'desktop_1920') await shot(page, 'desktop_1920_hero');
  if (vp.name === 'desktop') await shot(page, 'desktop_hero');
  if (vp.name === 'tablet') await shot(page, 'tablet_hero');
  if (vp.name === 'mobile') {
    await shot(page, 'mobile_hero');
    // open drawer
    await page.locator('[data-menu-toggle]').click();
    await page.waitForTimeout(250);
    const open = await page.locator('[data-drawer]').evaluate((el) => el.classList.contains('is-open'));
    if (!open) report.errors.push('mobile drawer did not open');
    else report.checks.push('mobile-drawer-ok');
    await page.locator('[data-drawer] a[href="#sss"]').click();
    await page.waitForTimeout(300);

    await page.locator('#sevk').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await shot(page, 'mobile_dispatch');

    await page.locator('footer').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    // dock clearance: footer bottom should be above dock
    const clearance = await page.evaluate(() => {
      const dock = document.querySelector('.mobile-dock');
      const foot = document.querySelector('.site-footer');
      if (!dock || !foot) return null;
      const dr = dock.getBoundingClientRect();
      const fr = foot.getBoundingClientRect();
      const style = getComputedStyle(document.body);
      return {
        dockTop: dr.top,
        footerBottom: fr.bottom,
        bodyPad: style.paddingBottom,
        footerPad: getComputedStyle(foot).paddingBottom,
      };
    });
    report.checks.push({ mobileDock: clearance });
    await shot(page, 'mobile_footer');
  }

  await checkOverflow(page, vp.name);
  if (cons.length) report.errors.push(...cons.map((c) => `${vp.name}: ${c}`));
  else report.checks.push(`${vp.name}-clean`);
  await page.close();
}

// reduced motion
{
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    colorScheme: 'dark',
    reducedMotion: 'reduce',
  });
  const cons = [];
  page.on('pageerror', (e) => cons.push(String(e.message)));
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await waitFonts(page);
  const reveals = await page.evaluate(() =>
    [...document.querySelectorAll('.reveal')].every((el) => el.classList.contains('is-in')),
  );
  if (!reveals) report.errors.push('reduced-motion reveals not forced visible');
  else report.checks.push('reduced-motion-ok');
  if (cons.length) report.errors.push(...cons);
  await page.close();
}

// OG image 1200x630 from designed hero crop
{
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await waitFonts(page);
  await page.waitForTimeout(800);
  // Hide scroll hint / dock noise for OG
  await page.addStyleTag({
    content: `.scroll-hint,.progress-bar,.mobile-dock{display:none!important}`,
  });
  const ogPath = join(OUT, 'og_image.png');
  await page.screenshot({ path: ogPath });
  copyFileSync(ogPath, join('/cursor/stores/self/artifacts', 'og_image.png'));
  copyFileSync(ogPath, '/workspace/public/og-image.png');
  report.shots.push(ogPath);
  report.checks.push('og-regenerated');
  await page.close();
}

await browser.close();
writeFileSync(join(OUT, 'qa-report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (report.errors.length || report.overflows.length) process.exit(1);
