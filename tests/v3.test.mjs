// v3 の皮「答えが主役」（yorozu-plans DESIGN.md 3.4・4.2、D2012〜D2019）: 分野の色の対比、トップの例の面の数字、頭の探す窓の一覧
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REPOS, examples, have } from '../tools/top/examples.mjs';
import { loadPages, searchRows, loadExamples } from '../tools/build-top.mjs';
import { projectsOf } from '../tools/sync-common.mjs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\r/g, '');
const css = read('tools/common/v3/skin-v3.css');
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return ((x + 0.05) / (y + 0.05)).toFixed(2); };

// 白い字を面に・分野の色の字を白い地に・暗い側の字を暗い地に（DESIGN 3.4 の表の値）
const FIELDS = { shinkoku: ['#0b5c4a', '#7fd1b9', '7.94', '7.94', '9.86'], kyufu: ['#8a4b00', '#e8b06a', '6.80', '6.80', '9.13'], kakei: ['#9c2f22', '#f0a295', '7.39', '7.39', '8.67'],
  jumin: ['#1f3f8f', '#9db4f5', '9.70', '9.70', '8.65'], kigen: ['#5b3a86', '#c4a8ea', '8.77', '8.77', '8.53'] };
test('v3 の皮: 分野の色 5 つと墨の値が DESIGN 3.4 と同じで、3 つの対比も表の値と同じ', () => {
  const [light, dark] = css.split('@media (prefers-color-scheme: dark)');
  for (const [k, [face, ink, a, b, c]] of Object.entries(FIELDS)) {
    assert.ok(light.includes(`[data-field="${k}"] { --field: ${face}; --field-ink: ${face}; }`), k);
    assert.ok(dark.includes(`[data-field="${k}"] { --field-ink: ${ink}; }`), k + ' 暗い側');
    assert.deepEqual([ratio('#ffffff', face), ratio(face, '#ffffff'), ratio(ink, '#15191d')], [a, b, c], k);
  }
  assert.match(light, /--field: #14181b; --field-ink: #14181b;/);
  assert.match(dark, /--field-ink: #e8ecef;/);
  assert.deepEqual([ratio('#ffffff', '#14181b'), ratio('#e8ecef', '#15191d')], ['17.85', '14.87']);
});

test('v3 の皮: 影・グラデーション・読み込む字・動きが無く、太さは 400 と 700 だけ', () => {
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.doesNotMatch(body, /box-shadow|gradient|@font-face|@import|url\(|animation|transition/);
  assert.deepEqual([...new Set([...body.matchAll(/font-weight:\s*(\w+)/g)].map((m) => m[1]))].sort(), ['400', '700']);
});

test('トップの例の面 3 つは、data/top-examples.json の字のまま。面の色は分野の色', () => {
  const html = read('index.html'), list = loadExamples();
  assert.equal(list.length, 3);
  const at = html.slice(html.indexOf('<!-- top:now:begin -->'), html.indexOf('<!-- top:now:end -->'));
  assert.deepEqual([...at.matchAll(/<a href="\.([^"]+)" data-field="([a-z]+)">[\s\S]*?<span class="v3-n">([\d,]+)<small>円<\/small><\/span>/g)].map((m) => [m[1], m[2], m[3]]), list.map((x) => [x.href, x.field, x.value]));
});

const dir = projectsOf(ROOT);
test('トップの例の面の数字は、その頁が開いた時の例と同じ入力・同じ関数の答え（手で書かない。D2019）', { skip: have(dir) ? false : `隣の repo（${REPOS.join('・')}）が無い` }, () => {
  assert.deepEqual(loadExamples(), JSON.parse(JSON.stringify(examples(dir))), 'node tools/top/examples.mjs と node tools/build-top.mjs を実行する');
});

test('search-index.json は、トップに埋めた検索の一覧と同じ', () => {
  const rows = JSON.parse(read('search-index.json')).rows;
  assert.deepEqual(rows, JSON.parse(JSON.stringify(searchRows(loadPages(), 'ja'))));
  assert.deepEqual(rows, JSON.parse(read('index.html').match(/id="yt-index">([\s\S]*?)<\/script>/)[1]).rows);
});

test('screen-v3.js: 答えの数字の段（7 字まで・8〜9 字・10 字以上・数字でない）。触るまで何も読まない', () => {
  const V = createRequire(import.meta.url)('../tools/common/v3/screen-v3.js');
  assert.deepEqual(['84,686', '116,500', '1,704,000', '12,345,678', '約345', '対象外', '—'].map(V.lenOf), ['s', 's', 'm', 'l', 's', 't', 't']);
  const js = read('tools/common/v3/screen-v3.js');
  assert.equal((js.match(/fetch\(/g) || []).length, 1);
  assert.match(js, /fetch\('\/search-index\.json'\)/);
  assert.match(js, /box\.addEventListener\('focusin', load\);/);
  assert.doesNotMatch(js, /sendBeacon|XMLHttpRequest/);
});

test('トップの「ほかの道具」の 6 つの棚は、閉じた折りたたみ。リンクは閉じていても HTML に在る。広い幅では皮と top.js が開いて出す', () => {
  const html = read('index.html');
  const folds = [...html.matchAll(/<section class="yt-shelf"[\s\S]*?<\/section>/g)].map((m) => m[0]);
  assert.equal(folds.length, 6);
  for (const f of folds) {
    assert.match(f, /^<section[^>]*>\s*<details class="yt-fold"><summary><h3 id="[a-z]+-h">[^<]+<\/h3><\/summary>/);
    assert.ok((f.match(/<a href=/g) || []).length >= 3);
  }
  const wide = css.slice(css.indexOf('@media (min-width: 801px) {'), css.indexOf('@media (max-width: 800px)'));
  assert.match(wide, /\.yt-fold::details-content \{ content-visibility: visible; display: block; \}/);
  assert.match(read('top.js'), /d\.open = wideTop\.matches/);
});

test('トップの一覧の説明（いまの時期の理由も）は、句点で終わらない', () => {
  assert.doesNotMatch(read('index.html'), /。<\/span><\/a><\/li>/);
  const months = JSON.parse(read('data/season.json'));
  assert.doesNotMatch(JSON.stringify(months), /"reason":"[^"]*。"/);
});

test('帯: 2 つ目の字はいつも帯の下で、下の余白も割合で変わらない。印刷ではトップの LINE とホーム画面の行を刷らない', () => {
  assert.match(css, /\.v3-bar > :is\(\.is-out, :last-child\) p \{ position: absolute;/);
  assert.doesNotMatch(css, /\.v3-bar\.is-out/);
  const print = css.slice(css.indexOf('@media print'));
  assert.match(print, /\.v3-top \.yt-first \{ display: none; \}/);
  assert.match(print, /\.v3-opt:is\(\.is-none, \.print-state\) > :not\(summary\) \{ display: none !important; \}/);
});

test('例のままの値の字（--ex）は、明るい地・暗い地のどちらでも 4.5 以上で、墨の字よりうすい。印は ScreenV3.example が付け外しする', () => {
  const ex = [...css.matchAll(/--ex: (#[0-9a-f]{6})/g)].map((m) => m[1]);
  assert.equal(ex.length, 3);   // 明るい側・暗い側・印刷
  for (const [c, bg, ink] of [[ex[0], '#ffffff', '#14181b'], [ex[1], '#15191d', '#e8ecef'], [ex[2], '#ffffff', '#14181b']]) {
    assert.ok(Number(ratio(c, bg)) >= 4.5, c);
    assert.ok(Number(ratio(c, bg)) < Number(ratio(ink, bg)) / 2, c);
  }
  assert.match(css, /html \.v3-tool :is\(input, select\)\.is-ex \{ color: var\(--ex\); \}/);
  assert.match(read('tools/common/v3/screen-v3.js'), /api\.example = function \(id, on\)/);
});

test('screen-v3.js の others: 条件の 1 行に名前の出ない欄で答えが変わる時の「・ほか N 項目」（D2119）', () => {
  const { others } = createRequire(import.meta.url)('../tools/common/v3/screen-v3.js');
  const base = { a: 0, b: { x: 0, y: null }, c: 0, list: [] }, groups = [['a'], ['b.x', 'b.y'], ['c'], ['list']];
  const run = (o, f) => others(Object.assign({}, base, o), base, groups, f || ((s) => s.a + s.b.x + (s.b.y || 0) + s.list.length));
  assert.equal(run({}), '');
  assert.equal(run({ c: 5 }), '', '答えを変えない欄は数えない');
  assert.equal(run({ a: 5 }), '・ほか\u00a01\u00a0項目');
  assert.equal(run({ a: 5, b: { x: 1, y: 2 }, c: 9, list: [1] }), '・ほか\u00a03\u00a0項目', 'まとまりの中の 2 つは 1 つ');
  assert.equal(run({ a: 1, c: 1 }, (s) => (s.a || s.c ? 1 : 0)), '・ほか\u00a02\u00a0項目', '1 つずつ戻しても替わらず、全部を戻すと替わる');
  const s = { a: 5, b: { x: 1, y: 2 }, c: 0, list: [1] }, was = JSON.stringify(s);
  others(s, base, groups, (x) => x.a);
  assert.equal(JSON.stringify(s), was, '渡した入力は変えない');
});

test('読み物の頁（main.v3-read）: 分野の色と答えの面を使わない。2 列は 961px 以上の画面だけ（Q-2391）', () => {
  const read2 = css.slice(css.indexOf('/* 読み物の頁'), css.indexOf('/* 途中で折らないひとかたまり */'));
  assert.ok(read2.length > 1000);
  assert.doesNotMatch(read2, /--field|#[0-9a-f]{3,6}\b|box-shadow/);
  assert.match(read2, /@media screen and \(min-width: 961px\) \{\n {2}\.v3-read \{[^}]*display: grid/);
  assert.match(css, /\.js-loading :is\(\.v3-tool, \.v3-read, \.v3-make\) \{ visibility: hidden; \}/);
});

test('出力を作る画面（main.v3-make）: 面の色は --field だけ、2 列は 800px 以上の画面だけ。紙に出す物（.print-area）の字体・行の高さは皮で替えない（Q-2527）', () => {
  const make = css.slice(css.indexOf('/* 出力を作る画面'), css.indexOf('/* 答えの面が画面の外へ出た間'));
  assert.ok(make.length > 1000);
  assert.match(make, /\.v3-make > h1 \{ background: var\(--field\); color: #ffffff;/);
  assert.match(make, /@media screen and \(min-width: 800px\) \{\n {2}\.v3-make \{ display: grid;/);
  const skin2 = read('tools/common/v2/skin.css'), font = skin2.match(/--font-ui: ([^;]+);/)[1], body = skin2.match(/--lh-body: ([\d.]+); --lh-tight: ([\d.]+);/);
  assert.ok(make.includes(`html body:has(> .v3-make) > .print-area { --lh-body: ${body[1]}; --lh-tight: ${body[2]}; font: 400 1rem/${body[1]} ${font};`), '紙の字体は v2 の皮と同じ');
});
