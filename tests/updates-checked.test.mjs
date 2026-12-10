// QUEUE Q-1939: /updates/ の「出典を確かめた日」。看板の群の値のファイルから、行を手で書かずに作る
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkedRows, checkedHtml, fillChecked, sourcesOf, checkedWindow, BOARD_REPOS } from '../tools/build-updates.mjs';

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

test('checkedHtml: 同じ日は 1 つの tbody に、同じ日の同じ道具は 1 つのマスに。行が無ければ見出しも出さない', () => {
  const rows = checkedRows(PAGES, read, TODAY);
  const html = checkedHtml(rows);
  assert.equal((html.match(/<tbody>/g) || []).length, new Set(rows.map((r) => r.date)).size);
  assert.equal((html.match(/<td><a href="https:/g) || []).length, rows.length);
  assert.match(html, /<th colspan="2" scope="colgroup"><time datetime="2026-11-18">2026-11-18<\/time><\/th>/);
  assert.match(html, /<th scope="row"><a href="\/seido-keisan\/a\/">A の道具<\/a><\/th><td><a href="https:\/\/laws\.e-gov\.go\.jp\/law\/123AC0000000001">No\.1211-1 住宅ローン控除<\/a><\/td>/);
  const two = checkedHtml([
    { date: '2026-11-12', path: '/t/', tool: 'T', name: '出典 1', url: 'https://x/1' },
    { date: '2026-11-12', path: '/t/', tool: 'T', name: '出典 2', url: 'https://x/2' },
  ]);
  assert.match(two, /<tr><th scope="row" rowspan="2"><a href="\/t\/">T<\/a><\/th><td><a href="https:\/\/x\/1">出典 1<\/a><\/td><\/tr>\n\s*<tr><td><a href="https:\/\/x\/2">出典 2<\/a><\/td><\/tr>/);
  assert.equal(checkedHtml([]), '');
});

test('fillChecked: repo の /updates/ の区間は空で、h1 の直後（今の字は表の下に残る）。印の間だけを書き換える', () => {
  const tpl = readFileSync(new URL('../updates/index.html', import.meta.url), 'utf8');
  assert.ok(tpl.includes('<h1>更新情報</h1>\n      <!-- checked:begin --><!-- checked:end -->\n      <p>'), 'h1 の直後・今の段落の前');
  const out = fillChecked(tpl, checkedRows(PAGES, read, TODAY));
  assert.match(out, /<h2 id="checked-h">出典を確かめた日<\/h2>/);
  const strip = (h) => h.replace(/<!-- checked:begin -->[\s\S]*<!-- checked:end -->/, '');
  assert.equal(strip(out), strip(tpl));
  assert.ok(out.indexOf('<table class="ck"') < out.indexOf('<p>新しく公開した道具と'), '表は今の字の上');
});
