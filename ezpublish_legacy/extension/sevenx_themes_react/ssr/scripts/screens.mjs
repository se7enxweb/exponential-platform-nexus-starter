#!/usr/bin/env node
// Screenshot diff of one page: the PHP media design (request header X-Exp-SSR: off) against react_media, full page,
// at 1440 px (scale 1) and 960 px at scale 2, light and dark. Needs Playwright with Chromium
// (`npm i -D playwright && npx playwright install chromium` in ssr/). Pixel comparison runs in the browser.
//   node scripts/screens.mjs <url> <out dir> [--ssr=http://127.0.0.1:7390] [--tolerance=0.1] [--widths=375,768,1440]
// Prints one JSON line per case and exits 1 when a case differs in more than --tolerance percent of pixels.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [url, out] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
if (!url || !out) { console.error('USAGE: screens.mjs <url> <out dir> [--ssr=origin] [--tolerance=0.1]'); process.exit(2); }
let chromium;
try { ({ chromium } = await import('playwright')); } catch { console.error('UNAVAILABLE: playwright is not installed in ssr/'); process.exit(3); }
mkdirSync(out, { recursive: true });
const tolerance = Number(opt.tolerance ?? 0.1);
// --widths=375,768,1440: those widths at scale 1, light and dark, instead of the default cases
const cases = opt.widths
  ? String(opt.widths).split(',').map(Number).filter((w) => w > 0).flatMap((w) => [[`${w}-light`, w, 900, 1, 'light'], [`${w}-dark`, w, 900, 1, 'dark']])
  : [['1440-light', 1440, 900, 1, 'light'], ['1440-dark', 1440, 900, 1, 'dark'], ['960x2-light', 960, 800, 2, 'light'], ['960x2-dark', 960, 800, 2, 'dark']];
// console errors and page errors (a hydration mismatch among them) of the react side, per case
const errors = [];
const host = new URL(url).host;
const browser = await chromium.launch();

async function shoot(which, w, h, scale, scheme, file) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: scheme, serviceWorkers: 'block' });
  await ctx.addCookies([{ name: 'ng-cc-consent', value: 'v1.rejected', domain: host, path: '/' }]);
  const page = await ctx.newPage();
  if (which === 'react') {
    page.on('console', (m) => { if (m.type() === 'error' || /hydrat/i.test(m.text())) errors.push(m.text().slice(0, 200)); });
    page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  }
  if (which === 'php') await page.setExtraHTTPHeaders({ 'X-Exp-SSR': 'off' });
  else if (opt.ssr) {
    await page.route((u) => u.href === url || u.pathname.includes('/_ssr/'), async (route) => {
      const u = new URL(route.request().url());
      const r = await fetch(`${opt.ssr}${u.pathname}`);
      await route.fulfill({ status: r.status, headers: { 'content-type': r.headers.get('content-type') ?? 'text/html' }, body: Buffer.from(await r.arrayBuffer()) });
    });
  }
  await page.goto(url, { waitUntil: 'networkidle', timeout: 120000 });
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
  await page.waitForLoadState('networkidle');
  // every image decoded, and the kernel's debug output (an installation setting, not the design) left out
  // a lazy image the browser never starts (scrolled past too fast) must not stop the run: at most ten seconds
  await page.evaluate(async () => { await Promise.race([Promise.all(Array.from(document.images).map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })))), new Promise((r) => setTimeout(r, 10000))]); });
  await page.addStyleTag({ content: '#debug, #debug-end, .exp-debug { display: none !important; }' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: file, fullPage: true, animations: 'disabled' });
  await ctx.close();
}

let failed = 0;
for (const [name, w, h, scale, scheme] of cases) {
  const a = join(out, `${name}-media.png`), b = join(out, `${name}-react.png`);
  await shoot('php', w, h, scale, scheme, a);
  await shoot('react', w, h, scale, scheme, b);
  const page = await browser.newPage();
  const { readFileSync } = await import('node:fs');
  const r = await page.evaluate(async ([da, db, fold]) => {
    const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const [ia, ib] = await Promise.all([load(da), load(db)]);
    const W = Math.max(ia.width, ib.width), H = Math.max(ia.height, ib.height);
    const ca = new OffscreenCanvas(W, H), cb = new OffscreenCanvas(W, H);
    ca.getContext('2d').drawImage(ia, 0, 0); cb.getContext('2d').drawImage(ib, 0, 0);
    const pa = ca.getContext('2d').getImageData(0, 0, W, H).data, pb = cb.getContext('2d').getImageData(0, 0, W, H).data;
    let diff = 0, foldDiff = 0;
    for (let p = 0; p < pa.length; p += 4) {
      const x = (p / 4) % W, y = Math.floor(p / 4 / W);
      const inside = x < ia.width && y < ia.height && x < ib.width && y < ib.height;
      const d = inside ? Math.max(Math.abs(pa[p] - pb[p]), Math.abs(pa[p + 1] - pb[p + 1]), Math.abs(pa[p + 2] - pb[p + 2])) : 255;
      if (d > 24) { diff++; if (y < fold) foldDiff++; }
    }
    return { media: [ia.width, ia.height], react: [ib.width, ib.height], percent: (100 * diff) / (W * H), firstScreenPercent: (100 * foldDiff) / (Math.min(fold, H) * W) };
  }, [`data:image/png;base64,${readFileSync(a).toString('base64')}`, `data:image/png;base64,${readFileSync(b).toString('base64')}`, h * scale]);
  await page.close();
  const line = { case: name, ...r, reactErrors: errors.splice(0), pass: r.percent <= tolerance };
  if (!line.pass) failed++;
  console.log(JSON.stringify(line));
}
await browser.close();
writeFileSync(join(out, 'done'), '');
process.exit(failed ? 1 : 0);
