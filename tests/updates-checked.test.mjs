// QUEUE Q-1939: /updates/ の「出典を確かめた日」。看板の群の値のファイルから、行を手で書かずに作る
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkedRows, checkedLines, checkedDays, checkedHtml, OPEN_LINES, fill, fillChecked, sourcesOf, checkedWindow, BOARD_REPOS, CHECKED_NAMES } from '../tools/build-updates.mjs';

const TODAY = new Date('2026-12-11T12:00:00+09:00');
const EGOV = 'https://laws.e-gov.go.jp/law/';
// 群の値のファイルと同じ形（UMD。ブラウザでは window、Node では module.exports）
const umd = (body) => `(function (root) {\n  'use strict';\n${body}\n  if (typeof module !== 'undefined' && module.exports) module.exports = V; else root.V = V;\n})(typeof window !== 'undefined' ? window : this);\n`;
const SITE = {
  '/seido-keisan/lib/dep.js': umd(`  var V = { add: function (a, b) { return a + b; } };`),
  '/seido-keisan/lib/x-values.js': umd(`
  var D = require('./dep.js');
  var CHECKED = '2026-11-12';
  var EGOV = '${EGOV}';
  var V = {
    CHECKED: CHECKED, sum: D.add(1, 2),
    SOURCES: [
      { label: '国税庁「A の手引」', url: 'https://a.example/1' },
      { label: 'Immigration Services Agency (English page)', url: 'https://a.example/en' },
      { label: '古い http の頁', url: 'http://a.example/old' },
    ],
    KOJO: { CHECKED: '2026-11-18', SOURCES: [{ publisher: '国税庁', label: 'No.1211-1 住宅ローン控除', url: EGOV + '123AC0000000001' }] },
    PREMIUM_CHECKED: '2026-11-13',
    PREMIUM_SOURCES: [{ name: '協会けんぽ「料率」', url: 'https://k.example/rate' }],
  };`),
  '/seido-keisan/app.js': `document.getElementById('x').textContent = 'y';`,
  '/seido-keisan/a/index.html': '<script src="../lib/x-values.js"></script><script src="../app.js"></script><script src="https://cdn.example/x.js"></script><script src="/gengo/constants.js"></script>',
  '/seido-keisan/b/index.html': '<script src="../lib/x-values.js?v=2"></script>',
  '/seido-keisan/en/a/index.html': '<script src="../../lib/x-values.js"></script>',
  '/gengo/constants.js': umd(`
  var V = { ROWS: [
    { value: 1868, label: '明治の始まり', source: '国立公文書館「日本のあゆみ」', url: 'https://g.example/meiji', checked: '2026-09-24' },
    { value: 1, label: '古い確認', source: '国立公文書館「古い」', url: 'https://g.example/old', checked: '2025-12-11' },
    { value: 2, label: '先の日付', source: '国立公文書館「先」', url: 'https://g.example/future', checked: '2026-12-12' },
    { value: 3, label: '一年の窓の端', source: '国立公文書館「端」', url: 'https://g.example/edge', checked: '2025-12-12' },
  ] };`),
  '/gengo/index.html': '<script src="./constants.js"></script>',
  '/other/index.html': '<script src="../seido-keisan/lib/x-values.js"></script>',
};
const read = (p) => SITE[p] ?? null;
const PAGES = [
  { path: '/seido-keisan/a/', name: 'A の道具' },
  { path: '/seido-keisan/b/', name: 'B の道具' },
  { path: '/seido-keisan/en/a/', name: 'A en' },
  { path: '/gengo/', name: '元号' },
  { path: '/other/', name: '看板でない群' },
  { path: '/seido-keisan/none/', name: 'HTML の無い頁' },
];
// 入力の数: 頁ごとに、日本語の名前・https・窓の中の組（手で数えた）
const EXPECTED = [
  ['2026-11-18', '/seido-keisan/a/', EGOV + '123AC0000000001'],
  ['2026-11-18', '/seido-keisan/b/', EGOV + '123AC0000000001'],
  ['2026-11-13', '/seido-keisan/a/', 'https://k.example/rate'],
  ['2026-11-13', '/seido-keisan/b/', 'https://k.example/rate'],
  ['2026-11-12', '/seido-keisan/a/', 'https://a.example/1'],
  ['2026-11-12', '/seido-keisan/b/', 'https://a.example/1'],
  ['2026-09-24', '/gengo/', 'https://g.example/meiji'],
  ['2025-12-12', '/gengo/', 'https://g.example/edge'],
];

test('看板の群は D1600 の 6 つ', () => {
  assert.deepEqual([...BOARD_REPOS].sort(), ['denki-dai', 'gengo', 'lifeplan', 'loan-sim', 'seido-keisan', 'shaho-check']);
});

test('sourcesOf: 確かめた日は、その物の checked / CHECKED、無ければ上の段の CHECKED、XX_SOURCES には XX_CHECKED', () => {
  const s = sourcesOf({
    CHECKED: '2026-01-01',
    SOURCES: [{ label: 'あ', url: 'https://x/1' }, { label: 'い', url: 'https://x/2', checked: '2026-02-02' }],
    P_CHECKED: '2026-03-03', P_SOURCES: [{ name: 'う', url: 'https://x/3' }],
    sub: { list: [{ value: 1, label: '値の名前', source: '出典「え」', url: 'https://x/4' }] },
  });
  assert.deepEqual(s.map((x) => [x.date, x.url, x.name]), [
    ['2026-01-01', 'https://x/1', 'あ'], ['2026-02-02', 'https://x/2', 'い'], ['2026-03-03', 'https://x/3', 'う'], ['2026-01-01', 'https://x/4', '出典「え」'],
  ]);
  assert.deepEqual(sourcesOf({ SOURCES: [{ label: '日付の無い出典', url: 'https://x/5' }] }), [], '日付が無い組は拾わない（作らない）');
});

test('checkedWindow: 直近 12 か月（ちょうど 12 か月前の日は入れない）', () => {
  assert.deepEqual(checkedWindow(TODAY), { from: '2025-12-11', to: '2026-12-11' });
  assert.deepEqual(checkedWindow(new Date('2026-01-31T00:00:00+09:00')), { from: '2025-01-31', to: '2026-01-31' });
});

test('checkedRows: 行の数が入力の数と合う（同じ日・同じ頁・同じ URL は 1 行。英語の頁・看板でない群・ほかの群の script・HTML の無い頁は入れない）', () => {
  const rows = checkedRows(PAGES, read, TODAY);
  assert.equal(rows.length, EXPECTED.length);
  assert.deepEqual(rows.map((r) => [r.date, r.path, r.url]), EXPECTED);
});

test('checkedRows: 日付が新しい順（同じ日は pages.json の順）', () => {
  const rows = checkedRows(PAGES, read, TODAY);
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i - 1].date >= rows[i].date, `${rows[i - 1].date} → ${rows[i].date}`);
  const { from, to } = checkedWindow(TODAY);
  assert.ok(rows.every((r) => r.date > from && r.date <= to), '窓の外の日付は入れない');
});

test('checkedRows: 出典の URL は https:// で始まり、群の値のファイルに在る物だけ', () => {
  const rows = checkedRows(PAGES, read, TODAY);
  const files = Object.entries(SITE).filter(([p]) => /\.js$/.test(p)).map(([, c]) => c).join('\n');
  for (const r of rows) {
    assert.match(r.url, /^https:\/\//);
    // 値のファイルの字に、URL がそのまま在るか、EGOV + 番号の形で在る
    assert.ok(files.includes(`'${r.url}'`) || (r.url.startsWith(EGOV) && files.includes(`'${r.url.slice(EGOV.length)}'`)), r.url);
  }
  assert.ok(rows.every((r) => !r.url.includes('/en')), '名前に日本語の字が無い出典（英語の頁のための物）は入れない');
});

test('checkedLines: 1 行は「日 × 道具」（同じ日の同じ頁の出典は 1 行にまとめる。D1612）', () => {
  const rows = checkedRows(PAGES, read, TODAY);
  const lines = checkedLines(rows);
  assert.deepEqual(lines.map((l) => [l.date, l.path, l.sources.length]), [
    ['2026-11-18', '/seido-keisan/a/', 1], ['2026-11-18', '/seido-keisan/b/', 1],
    ['2026-11-13', '/seido-keisan/a/', 1], ['2026-11-13', '/seido-keisan/b/', 1],
    ['2026-11-12', '/seido-keisan/a/', 1], ['2026-11-12', '/seido-keisan/b/', 1],
    ['2026-09-24', '/gengo/', 1], ['2025-12-12', '/gengo/', 1],
  ]);
  assert.equal(lines.reduce((n, l) => n + l.sources.length, 0), rows.length, '出典の数は組の数と合う');
});

test('checkedHtml: 同じ日は 1 つの tbody に、1 行は「日 × 道具」。出典は 4 つまで名前を並べ、残りは数。行が無ければ見出しも出さない', () => {
  const rows = checkedRows(PAGES, read, TODAY);
  const html = checkedHtml(rows);
  assert.equal((html.match(/<tbody>/g) || []).length, new Set(rows.map((r) => r.date)).size);
  assert.equal((html.match(/<th scope="row">/g) || []).length, checkedLines(rows).length);
  assert.equal((html.match(/<a href="https:/g) || []).length, rows.length);
  assert.match(html, /<th colspan="2" scope="colgroup"><time datetime="2026-11-18">2026-11-18<\/time><\/th>/);
  assert.match(html, /<th scope="row"><a href="\/seido-keisan\/a\/">A の道具<\/a><\/th><td><a href="https:\/\/laws\.e-gov\.go\.jp\/law\/123AC0000000001">No\.1211-1 住宅ローン控除<\/a><\/td>/);
  assert.equal(CHECKED_NAMES, 4);
  const many = (n) => Array.from({ length: n }, (_, i) => ({ date: '2026-11-12', path: '/t/', tool: 'T', name: `出典 ${i + 1}`, url: `https://x/${i + 1}` }));
  const four = checkedHtml(many(4));
  assert.equal((four.match(/<tr><th scope="row">/g) || []).length, 1);
  assert.match(four, /<td><a href="https:\/\/x\/1">出典 1<\/a>、<a href="https:\/\/x\/2">出典 2<\/a>、<a href="https:\/\/x\/3">出典 3<\/a>、<a href="https:\/\/x\/4">出典 4<\/a><\/td>/);
  assert.ok(!four.includes('ほか'));
  const seven = checkedHtml(many(7));
  assert.match(seven, /<a href="https:\/\/x\/4">出典 4<\/a>、ほか 3 件<\/td>/);
  assert.ok(!seven.includes('https://x/5'), '5 つ目からは名前を出さない');
  assert.equal(checkedHtml([]), '');
});

test('checkedDays / checkedHtml: 新しい日から行の計が 20 を越えない日までを開き、それより前は月ごとの <details> に畳む（D1620・Q-1965）', () => {
  assert.equal(OPEN_LINES, 20);
  // 日ごとの行の数（新しい順）: 12-11 は 2、12-05 は 8、11-30 は 9、11-20 は 3（ここで 22 になるので畳む側）、11-02 は 1、10-15 は 4
  const plan = [['2026-12-11', 2], ['2026-12-05', 8], ['2026-11-30', 9], ['2026-11-20', 3], ['2026-11-02', 1], ['2026-10-15', 4]];
  const rows = plan.flatMap(([date, n]) => Array.from({ length: n }, (_, i) => ({ date, path: `/t${i}/`, tool: `T${i}`, name: `出典 ${date}`, url: `https://x/${date}/${i}` })));
  const { open, months } = checkedDays(rows);
  assert.deepEqual(open.map((d) => [d.date, d.lines.length]), [['2026-12-11', 2], ['2026-12-05', 8], ['2026-11-30', 9]], '日の途中で切らない（19 行で止まる）');
  assert.deepEqual(months.map((m) => [m.ym, m.days.map((d) => d.date)]), [['2026-11', ['2026-11-20', '2026-11-02']], ['2026-10', ['2026-10-15']]], '同じ月でも、開いた日より前は畳む側');
  const html = checkedHtml(rows);
  assert.equal((html.match(/<details class="ck-month">/g) || []).length, 2);
  assert.match(html, /<summary id="ck-2026-11">2026年11月（2 日・4 行）<\/summary>/);
  assert.match(html, /<summary id="ck-2026-10">2026年10月（1 日・4 行）<\/summary>/);
  assert.ok(!/<script|<details[^>]*\bopen/.test(html), 'script は足さない。畳んだ側は閉じたまま');
  assert.equal((html.match(/<a href="https:/g) || []).length, rows.length, '畳んだ中の字も HTML に在る');
  assert.equal((html.match(/<tbody>/g) || []).length, plan.length, '表の中は今と同じく日ごとの tbody');
  // 開いた表が先で、畳んだ月は新しい順
  assert.ok(html.indexOf('2026-11-30') < html.indexOf('ck-2026-11') && html.indexOf('ck-2026-11') < html.indexOf('ck-2026-10'));
  // 最初の 1 日だけで 20 を越える時は、その 1 日を開く
  const big = Array.from({ length: 25 }, (_, i) => ({ date: '2026-12-11', path: `/b${i}/`, tool: 'B', name: '出典', url: `https://y/${i}` }))
    .concat([{ date: '2026-12-10', path: '/c/', tool: 'C', name: '出典', url: 'https://y/c' }]);
  const b = checkedDays(big);
  assert.deepEqual(b.open.map((d) => [d.date, d.lines.length]), [['2026-12-11', 25]]);
  assert.deepEqual(b.months.map((m) => m.ym), ['2026-12']);
  // 20 行ちょうどまでは開く
  const exact = checkedDays(plan.slice(0, 2).concat([['2026-11-30', 10]]).flatMap(([date, n]) => Array.from({ length: n }, (_, i) => ({ date, path: `/t${i}/`, tool: 'T', name: '出典', url: `https://x/${date}/${i}` }))));
  assert.equal(exact.open.length, 3);
  assert.equal(exact.months.length, 0);
});

test('値のファイル（module.exports を持つ script）が投げた群は、黙って外さず build を終了コード 1 で落とす（D1612）', () => {
  // 関数: 投げた群と script の名前を添えて投げる。画面の script（module.exports が無い）が投げるのは数えない
  const broken = { ...SITE, '/gengo/constants.js': umd(`  var V = { ROWS: [ { url: 'https://g.example/x', checked: '2026-11-01', label: NOT_DEFINED.x } ] };`) };
  assert.throws(() => checkedRows(PAGES, (p) => broken[p] ?? null, TODAY), (e) => /gengo/.test(e.message) && /\/gengo\/constants\.js: ReferenceError/.test(e.message));
  assert.doesNotThrow(() => checkedRows(PAGES, read, TODAY), '/seido-keisan/app.js（document を触る画面の script）は数えない');
  // build: 配信フォルダの看板の頁が読む値のファイルが投げると、終了コード 1 で、/updates/ を書かない
  const root = fileURLToPath(new URL('..', import.meta.url));
  const tpl = readFileSync(join(root, 'updates', 'index.html'), 'utf8');
  const site = mkdtempSync(join(tmpdir(), 'q1955-'));
  try {
    for (const d of ['updates', 'denki-dai']) mkdirSync(join(site, d));
    writeFileSync(join(site, 'updates', 'index.html'), tpl);
    writeFileSync(join(site, 'index.html'), '<!-- top:updates:begin --><!-- top:updates:end --><!-- top:next:begin --><!-- top:next:end -->');
    writeFileSync(join(site, 'denki-dai', 'index.html'), '<script src="./constants.js"></script>');
    writeFileSync(join(site, 'denki-dai', 'constants.js'), umd(`  var V = { SOURCES: [ { name: '出典', url: 'https://d.example/', checked: '2026-11-01' } ], X: undefined.y };`));
    const r = spawnSync(process.execPath, [join(root, 'tools', 'build-updates.mjs')], { env: { ...process.env, UPDATES_SITE_DIR: site }, encoding: 'utf8' });
    assert.equal(r.status, 1, r.stdout + r.stderr);
    assert.match(r.stderr, /denki-dai/);
    assert.match(r.stderr, /\/denki-dai\/constants\.js: TypeError/);
    assert.equal(readFileSync(join(site, 'updates', 'index.html'), 'utf8'), tpl, '/updates/ は書かない');
  } finally { rmSync(site, { recursive: true, force: true }); }
});

test('/updates/ の並び: h1 の直後に道具の更新の行、その後ろに見出しつきの「出典を確かめた日」（Q-2292）。repo の区間は空で、印の間だけを書き換える', () => {
  const tpl = readFileSync(new URL('../updates/index.html', import.meta.url), 'utf8');
  assert.match(tpl, /<h1>更新情報<\/h1>\s*<section class="card">\s*<!-- updates:begin -->\s*<!-- updates:end -->/, '更新の行は h1 の直後');
  assert.ok(tpl.includes('<!-- checked:begin --><!-- checked:end -->'), 'repo の区間は空');
  const out = fillChecked(tpl, checkedRows(PAGES, read, TODAY));
  assert.match(out, /<h2 id="checked-h">出典を確かめた日<\/h2>/);
  const strip = (h) => h.replace(/<!-- checked:begin -->[\s\S]*<!-- checked:end -->/, '');
  assert.equal(strip(out), strip(tpl));
  const page = fill(out, [{ date: '2026-12-22', url: '/x/', name: 'X', what: '公開' }]);
  const at = ['<h1>', '<ul class="updates-list">', '<h2 id="checked-h">', '<table class="ck"'].map((s) => page.indexOf(s));
  assert.ok(at[0] > 0 && at.every((n, i) => !i || n > at[i - 1]), `並び: ${at}`);
});
