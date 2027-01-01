// ジャンルのトップを実際に触る: 続けて押した時・回っている間の書き換え・端の入力・専用のツールとの値の一致
// 部品は隣の repo（SIBLINGS_DIR）の物をそのまま読む。Playwright か隣の repo が無ければ飛ばす
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join, dirname, extname } from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { projectsOf } from '../tools/sync-common.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SIB = process.env.SIBLINGS_DIR || projectsOf(ROOT);
const need = createRequire(import.meta.url);
let chromium = null;
try { ({ chromium } = createRequire(process.env.NODE_PATH ? import.meta.url : join(homedir(), '.yorozu', 'pw', 'node_modules', 'x.js'))('playwright')); } catch { /* 無い環境では飛ばす */ }
const PARTS = ['web-metronome', 'web-roulette', 'tameshite', 'henkan', 'hoshizora-sanpo'];
const skip = (!chromium && 'Playwright が無い') || (PARTS.some((r) => !existsSync(join(SIB, r))) && '隣の repo が無い');
const TYPE = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };

/** 本館と隣の repo を 1 つの site として配り、fn(newPage, base) を呼ぶ。slow = 隣の repo の JS を遅らせる ms */
async function site(fn, slow = 0) {
  const srv = createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]), part = PARTS.includes(u.split('/')[1]);
    let f = join(part ? SIB : ROOT, u); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    if (!existsSync(f)) { r.writeHead(404); return r.end(); }
    const send = () => { r.writeHead(200, { 'content-type': TYPE[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); };
    if (part && f.endsWith('.js') && slow) setTimeout(send, slow); else send();
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : undefined }), errors = [];
  try {
    await fn(async (opt) => {
      const cx = await browser.newContext({ timezoneId: 'Asia/Tokyo', ...opt });
      await cx.route(/^https:/, (r) => r.abort());
      const p = await cx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
      return p;
    }, `http://127.0.0.1:${srv.address().port}`);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); srv.close(); }
}

test('音楽: 部品を読む間に続けて押しても、時計は 1 本で、停止で 0 本。別の音を押したら先の音は止まる', { skip }, () => site(async (open, base) => {
  const p = await open();
  await p.addInitScript(() => {
    const set = window.setInterval, clear = window.clearInterval; window.ticking = new Set();
    window.setInterval = (f, ms, ...a) => { const i = set(f, ms, ...a); if (ms === 25) window.ticking.add(i); return i; };
    window.clearInterval = (i) => { window.ticking.delete(i); clear(i); };
  });
  const n = () => p.evaluate(() => window.ticking.size);
  const begin = async () => { await p.waitForFunction(() => window.ticking.size > 0, null, { timeout: 15000 }); await p.waitForTimeout(500); };   // 鳴り始めてから、2 本目が来ないかを見る
  for (const id of ['#drum', '#metro']) {
    await p.goto(`${base}/ongaku/`); await p.click(id); await p.click(id); await begin();
    assert.equal(await n(), 1, `${id} 再生`); await p.click(id); assert.equal(await n(), 0, `${id} 停止`);
  }
  await p.goto(`${base}/ongaku/`); await p.click('#drum'); await p.click('#metro'); await begin();
  assert.equal(await n(), 1, '鳴り続ける物は 1 つだけ');
}, 200));

test('反射: 部品を読む間に押し直しても、待つ時計は 1 本（セルフチェックと総合）', { skip }, () => site(async (open, base) => {
  for (const [url, sel] of [['/tamesu/', '.tm-hit'], ['/', '[data-live="react"]']]) {
    const p = await open();
    await p.addInitScript(() => { const set = window.setTimeout; window.long = 0; window.setTimeout = (f, ms, ...a) => { if (ms >= 1000 && ms < 10000) window.long++; return set(f, ms, ...a); }; });
    await p.goto(base + url); const b = p.locator(sel); await b.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
    await p.evaluate(() => { window.long = 0; });
    for (let i = 0; i < 3; i++) await b.dispatchEvent('pointerdown', { button: 0 });
    await p.waitForTimeout(500);
    assert.equal(await p.evaluate(() => window.long), 1, url);
  }
}, 200));

test('ルーレット: 回っている間に書き換えた候補が次から当たる。13 個目からも輪に入る', { skip }, () => site(async (open, base) => {
  const p = await open({ reducedMotion: 'no-preference' });
  await p.goto(`${base}/atsumari/`); const names = p.locator('.at-in input'), res = p.locator('.at-res'), spin = p.locator('#spin');
  await spin.scrollIntoViewIfNeeded(); await p.waitForSelector('.wheel-sector');
  await spin.dispatchEvent('click'); await p.waitForTimeout(300); await names.fill('甲、乙');
  await p.waitForFunction(() => document.querySelector('.at-res').textContent.trim(), null, { timeout: 8000 });
  await spin.dispatchEvent('click'); await p.waitForFunction(() => /^[甲乙]$/.test(document.querySelector('.at-res').textContent), null, { timeout: 8000 });
  assert.equal(await p.locator('.wheel-sector').count(), 2);
  await names.fill(Array.from({ length: 15 }, (_, i) => `人${i + 1}`).join('、')); await p.waitForTimeout(200);
  assert.equal(await p.locator('.wheel-sector').count(), 15);
  await names.fill(''); await p.waitForTimeout(100); await spin.dispatchEvent('click'); await p.waitForTimeout(200); assert.equal((await res.textContent()).trim(), '');
}));

test('PC の道具: 差分・全角半角・JSON の結果は、henkan の部品の値と同じ。総合の変換も同じ', { skip }, () => site(async (open, base) => {
  const D = need(join(SIB, 'henkan', 'lib', 'diff.js')), K = need(join(SIB, 'henkan', 'lib', 'kana.js')), J = need(join(SIB, 'henkan', 'lib', 'json.js')), V = need(join(ROOT, 'it', 'diff-view.js'));
  const p = await open(); await p.goto(`${base}/it/`);
  const html = (sel) => p.locator(sel).evaluate((e) => e.innerHTML), same = (h) => p.evaluate((x) => { const e = document.createElement('div'); e.innerHTML = x; return e.innerHTML; }, h);
  assert.equal(await html('.pc-res'), await same(V.html(D, await p.inputValue('#t-a'), await p.inputValue('#t-b'))), '開いた時の差分');
  for (const [x, y] of [['甲\n乙\n丙', '甲\n丙\n丁'], ['', 'あ'], ['<b>1</b>&', '<b>2</b>&'], ['同じ', '同じ'], ['', '']]) {
    await p.fill('#t-a', x); await p.fill('#t-b', y); await p.waitForTimeout(200);
    assert.equal(await html('.pc-res'), await same(V.html(D, x, y)), JSON.stringify([x, y]));
  }
  assert.equal(await p.locator('.pc-res b').count(), 0);
  for (const x of ['ｶﾞｷﾞ　ＸＹＺ', '（株）１２３', '']) {
    await p.fill('#t-k', x); await p.waitForTimeout(100);
    for (const d of await p.locator('[data-set]').evaluateAll((l) => l.map((e) => [e.dataset.set, e.textContent]))) assert.equal(d[1], K.convert(x, JSON.parse(d[0])).text);
  }
  await p.fill('#t-j', '[1,{"a":null}]'); await p.waitForFunction(() => document.querySelector('.pc-json').textContent.startsWith('['));
  assert.equal(await p.textContent('.pc-json'), J.format(J.parse('[1,{"a":null}]').value, { indent: 2 }));
  await p.fill('#t-j', '{"a":1,}'); assert.match(await p.textContent('.pc-json'), /^1 行 \d+ 列: /); assert.equal(await p.getAttribute('#t-j', 'aria-invalid'), 'true');
  await p.fill('#t-j', ''); assert.equal(await p.textContent('.pc-json'), '');
  await p.goto(base + '/'); await p.fill('.g-kana input', 'ＡＢｱ'); await p.waitForFunction(() => document.querySelector('.g-kana p').textContent === 'ABア');
}));

test('星空: 月の出・南中・月の入りの字は、月の出入りのツールと同じ', { skip }, () => site(async (open, base) => {
  const R = need(join(SIB, 'hoshizora-sanpo', 'tsuki', 'moonrise.js'));
  const l = vm.runInNewContext(`${readFileSync(join(SIB, 'hoshizora-sanpo', 'data.js'), 'utf8')};LOCS`, {}).find((x) => x.id === 'tokyo'), pos = [l.lat, l.lon];
  for (const d of [26, 28, 30]) {
    const p = await open(); await p.clock.setFixedTime(new Date(`2026-12-${d}T12:00:00+09:00`)); await p.goto(`${base}/hoshi/`); await p.waitForSelector('.hs-rise span');
    const r = R.moonDay(2026, 12, d, ...pos), want = [['月の出', r.rise], ['南中', r.transit], ['月の入り', r.set]].filter((x) => x[1]).sort((x, y) => x[1].ms - y[1].ms).map((x) => `${x[0]} ${R.hm(x[1].ms)}`);
    assert.deepEqual(await p.locator('.hs-rise span').allTextContents(), want, `12/${d}`);
  }
}));

test('星空: 今夜の行は、見える時刻と方角を場所ごとに出し、国立天文台の表と 5 分以内。場所はほしぞらさんぽと同じ', { skip }, () => site(async (open, base) => {
  const p = await open(); await p.clock.setFixedTime(new Date('2027-01-04T17:00:00+09:00')); await p.goto(`${base}/hoshi/`); await p.waitForSelector('.hs-tonight div');
  const LOCS = [...vm.runInNewContext(`${readFileSync(join(SIB, 'hoshizora-sanpo', 'data.js'), 'utf8')};LOCS`, {}).filter((l) => l.tz === 'Asia/Tokyo').map((l) => `${l.name} ${l.lat},${l.lon}`)];
  assert.deepEqual(await p.locator('.hs-place option').evaluateAll((l) => l.map((o) => `${o.textContent} ${o.value}`)), LOCS);
  const min = (s) => { const [h, m] = s.match(/\d+:\d\d/)[0].split(':'); return (+h < 12 ? +h + 24 : +h) * 60 + +m; };
  // 国立天文台「今日のほしぞら」「こよみの計算」（2027-01-04）: 土星の入り・木星の出・火星の出・金星の出・月の出。null は表に出の時刻が無い
  const NAO = { 東京: ['23:26', '19:58', '21:03', '3:13', '4:48'], 札幌: ['23:21', null, '20:47', '3:21', '5:11'], 那覇: ['0:13', null, '22:01', '3:46', '5:10'] };
  for (const [town, want] of Object.entries(NAO)) {
    await p.selectOption('.hs-place select', { label: town });
    const rows = await p.locator('.hs-tonight div').evaluateAll((l) => l.map((e) => [...e.children].map((c) => c.textContent)));
    assert.deepEqual(rows.map((r) => r[0]), ['土星', '木星', '火星', '金星', '月'], town);
    want.forEach((w, i) => { if (w) assert.ok(Math.abs(min(rows[i][1]) - min(w)) <= 5, `${town} ${rows[i].join(' ')} / ${w}`); });
    assert.match(rows[0].join(' '), /^土星 日が暮れてから \d+:\d\d まで (南|南東)→西$/);
    assert.match(rows[1].join(' '), /^木星 \d+:\d\d から明け方まで 東→西$/);
    assert.match(rows[4].join(' '), /^月 明け方の [45]:\d\d まで出ません 南東$/);
    assert.match(await p.textContent('.lv-when'), /^1月4日 /);
  }
  await p.clock.setFixedTime(new Date('2027-01-22T17:00:00+09:00')); await p.goto(`${base}/hoshi/`); await p.waitForSelector('.hs-tonight div');
  assert.match(await p.locator('.hs-tonight div').last().innerText(), /月\s+(一晩中|\d+:\d\d から明け方まで)\s+東→西/);   // 満月の夜
}));

test('星空: 天文カレンダーの流星群は、極大の時刻でなく日本で見る夜を出し、見ごろが過ぎたら消える', { skip }, () => site(async (open, base) => {
  const rows = async (at) => {
    const p = await open(); await p.clock.setFixedTime(new Date(`${at}+09:00`)); await p.goto(`${base}/hoshi/`); await p.waitForSelector('.hs-days li');
    return (await p.locator('.hs-days li').evaluateAll((l) => l.map((e) => [...e.children].map((c) => c.textContent).join('|'))));
  };
  const q = '|しぶんぎ座流星群|1月3日の夜〜4日の明け方';
  assert.ok((await rows('2026-12-30T12:00:00')).includes(`あと4日${q}`));
  assert.equal((await rows('2027-01-03T18:00:00'))[0], `今日${q}`);
  assert.equal((await rows('2027-01-04T03:00:00'))[0], `今日${q}`);
  assert.ok(!(await rows('2027-01-04T06:30:00')).join().includes('しぶんぎ座'));
  assert.ok((await rows('2029-12-20T12:00:00')).some((x) => x.includes('皆既月食（日本では欠けたまま沈む）|12月21日')));
}));

test('総合の星空: 狭い画面でも、星座の名前は題の字に重ならない', { skip }, () => site(async (open, base) => {
  const p = await open(); await p.setViewportSize({ width: 375, height: 812 });
  await p.addInitScript(() => { const f = CanvasRenderingContext2D.prototype.fillText; window.names = []; CanvasRenderingContext2D.prototype.fillText = function (t, x, y) { if (/座$/.test(t)) { const w = this.measureText(t).width; window.names.push([t, x - (this.textAlign === 'center' ? w / 2 : 0), w, y]); } return f.apply(this, arguments); }; });
  await p.clock.setFixedTime(new Date('2026-12-30T12:00:00+09:00')); await p.goto(base + '/');
  await p.locator('.gx.g-hoshi').scrollIntoViewIfNeeded(); await p.waitForFunction(() => window.names.length > 3);
  await p.evaluate(() => { window.names = []; const r = document.querySelector('.g-hoshi input'); r.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForFunction(() => window.names.length > 3); await p.waitForTimeout(500);   // 描き直した後も
  const hit = await p.evaluate(() => { const h = document.querySelector('.gx.g-hoshi h2'), l = h.offsetLeft, r = l + h.offsetWidth, b = h.offsetTop + h.offsetHeight; return window.names.filter(([, x, w, y]) => x < r && x + w > l && y - 15 < b); });
  assert.deepEqual(hit, []); await p.close();
}));
