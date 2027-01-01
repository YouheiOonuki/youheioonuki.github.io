// 総合とジャンルのトップが、横にはみ出さない・時計が切れない（字の幅は、時刻を固定して実際のブラウザで測る）
// Playwright は repo の依存に入れない。%USERPROFILE%\.yorozu\pw（か NODE_PATH）に在る時だけ動かし、無ければ飛ばす
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GENRE_DIRS } from '../tools/build-top.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let chromium = null;
try { ({ chromium } = createRequire(process.env.NODE_PATH ? import.meta.url : join(homedir(), '.yorozu', 'pw', 'node_modules', 'x.js'))('playwright')); } catch { /* 無い環境では飛ばす */ }
const TYPE = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };

test('総合とジャンルのトップは横にはみ出さない', { skip: !chromium && 'Playwright が無い' }, async () => {
  const srv = createServer((q, r) => {
    let f = join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    if (!existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPE[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : undefined });
  try {
    for (const width of [320, 390, 800, 801, 1100, 1101, 1280, 1680]) {
      const phone = width < 500, cx = await browser.newContext({ viewport: { width, height: 800 }, isMobile: phone, hasTouch: phone, timezoneId: 'Asia/Tokyo' });
      await cx.route(/^https:/, (r) => r.abort());
      const p = await cx.newPage(), wide = () => p.evaluate(() => Math.max(document.documentElement.scrollWidth, Math.floor(visualViewport.width)));
      for (const d of ['', 'en/', ...GENRE_DIRS.map((x) => x + '/')]) { await p.goto(base + d); assert.ok(await wide() <= width, `/${d} 幅 ${width}: ${await wide()}px`); }
      await cx.close();
    }
  } finally { await browser.close(); srv.close(); }
});

test('総合のトップ: 絵は字のリンクを隠さない（どのリンクも、その真ん中を押すとそのリンクに当たる）。帯の高さは 1280 でそろう', { skip: !chromium && 'Playwright が無い' }, async () => {
  const srv = createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]), f = join(ROOT, u === '/' ? 'index.html' : u);
    if (!existsSync(f) || statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPE[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${srv.address().port}/`, browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : undefined });
  try {
    for (const width of [375, 768, 1280]) {
      const cx = await browser.newContext({ viewport: { width, height: 6000 } }); await cx.route(/^https:/, (r) => r.abort());
      const p = await cx.newPage(); await p.goto(base); await p.waitForTimeout(300);
      const m = await p.evaluate(() => ({
        bad: [...document.querySelectorAll('main a')].filter((a) => { const r = a.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !a.contains(t); }).map((a) => a.textContent.trim()),
        small: [...document.querySelectorAll('.t3-picks a, .t3-band a')].filter((a) => { const r = a.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).map((a) => a.textContent.trim()),
        bands: [...document.querySelectorAll('.t3-band:not(.t3-zei)')].map((e) => Math.round(e.getBoundingClientRect().height)),
        zei: Math.round(document.querySelector('.t3-zei').getBoundingClientRect().height),
      }));
      assert.deepEqual(m.bad, [], `幅 ${width}`); assert.deepEqual(m.small, [], `幅 ${width}: 44px より小さい`);
      if (width === 1280) assert.ok(m.zei <= m.bands[0] * 0.6, `税とお金の帯は低く: ${m.zei}`);
      if (width === 1280) assert.equal(new Set(m.bands).size, 1, `帯の高さ ${m.bands}`);
      await cx.close();
    }
  } finally { await browser.close(); srv.close(); }
});
