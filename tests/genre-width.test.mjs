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

test('総合の時計（20:08・00:00・10:00・11:11）は面の中に入り、総合とジャンルのトップは横にはみ出さない', { skip: !chromium && 'Playwright が無い' }, async () => {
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
      for (const t of ['20:08', '00:00', '10:00', '11:11']) {
        await p.clock.setFixedTime(new Date(`2026-12-24T${t}:00+09:00`)); await p.goto(base);
        const m = await p.evaluate(() => {
          const e = document.querySelector('.g-kazoku .lv-hm'), s = e.closest('section'), r = document.createRange(); r.selectNodeContents(e);
          return { text: e.textContent, over: r.getBoundingClientRect().right - (s.getBoundingClientRect().right - parseFloat(getComputedStyle(s).paddingRight)), size: parseFloat(getComputedStyle(e).fontSize) };
        });
        assert.equal(m.text, t.replace(/^0(?=\d:)/, '')); assert.ok(m.over <= 0, `幅 ${width}・${t}: 時計が ${m.over}px 出る`); assert.ok(m.size >= 80, `幅 ${width}: 時計の字 ${m.size}px`);
        assert.ok(await wide() <= width, `総合 幅 ${width}・${t}: ${await wide()}px`);
      }
      for (const d of GENRE_DIRS) { await p.goto(`${base}${d}/`); assert.ok(await wide() <= width, `/${d}/ 幅 ${width}: ${await wide()}px`); }
      await cx.close();
    }
  } finally { await browser.close(); srv.close(); }
});

test('総合の絵は、絵の面のどこを押しても、その絵の道具が開く（ジャンルの見出しの字の上だけは、ジャンルの頁）', { skip: !chromium && 'Playwright が無い' }, async () => {
  const srv = createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]), f = join(ROOT, u === '/' ? 'index.html' : u);
    if (!existsSync(f) || statSync(f).isDirectory()) { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<title>道具</title>'); }
    r.writeHead(200, { 'content-type': TYPE[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${srv.address().port}/`, browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : undefined });
  try {
    for (const width of [375, 1280]) {
      const cx = await browser.newContext({ viewport: { width, height: 4000 } }); await cx.route(/^https:/, (r) => r.abort());
      const p = await cx.newPage(); await p.goto(base); await p.waitForTimeout(300);
      const pics = await p.locator('.g-in').evaluateAll((l) => l.map((e) => { const r = e.getBoundingClientRect(); return [e.getAttribute('href'), r.x, r.y + scrollY, r.width, r.height]; }));
      assert.equal(pics.length, 9);
      const bad = await p.evaluate(() => [...document.querySelectorAll('.g-in')].flatMap((a) => {
        const r = a.getBoundingClientRect(), out = [];
        for (let x = 0.02; x < 1; x += 0.04) for (let y = 0.02; y < 1; y += 0.04) { const t = document.elementFromPoint(r.x + r.width * x, r.y + r.height * y); if (!a.contains(t) && !t.closest('h2')) out.push(a.getAttribute('href') + ' ' + t.outerHTML.slice(0, 60)); }
        return out;
      }));
      assert.deepEqual(bad, [], `幅 ${width}`);
      for (const [href, x, y, w, h] of pics) for (const [dx, dy] of [[0.5, 0.45], [0.94, 0.94]]) {
        await p.goto(base); await p.mouse.click(x + w * dx, y + h * dy); await p.waitForURL(base + href.slice(2), { timeout: 5000 });
      }
      await cx.close();
    }
  } finally { await browser.close(); srv.close(); }
});
