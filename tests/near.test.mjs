// 道具のページの「関連するツール」: 手で選んだ、結果を次に使う道具だけ・2 本まで・書いていないページは欄なし・置き場・2 度差し込まない・near_click は道と event だけ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { nearBlock, injectNear, injectScreen, NEAR_STYLE, GUIDE_ANCHORS, isGuideFile, nearItems, buildNear, MAX_ITEMS } from '../tools/build-near.mjs';

const items = [{ url: '/seido-keisan/iryohi/', title: '医療費控除の計算', note: 'いくら戻るかの目安' }, { url: '/otasuke/tejun/', title: '手順カード<b>', note: '' }];

test('0 個なら欄を出さない。中身はエスケープし、日英で見出しが変わる', () => {
  assert.equal(nearBlock([]), '');
  assert.equal(injectNear('<main>x</main>', []), '<main>x</main>');
  const b = nearBlock(items);
  assert.match(b, /<h2 id="yz-near-h">関連するツール<\/h2>/);
  assert.match(b, /<a href="\/seido-keisan\/iryohi\/" data-near-link>医療費控除の計算<\/a><span>いくら戻るかの目安<\/span>/);
  assert.match(b, /手順カード&lt;b&gt;/);
  assert.match(nearBlock(items, 'en'), /<h2 id="yz-near-h">Related tools<\/h2>/);
  assert.match(b, /class="yz-near no-print"/, '印刷しない');
});

test('置き場は「この道具について」の直前、無ければ </main> の直前。2 度は入れない', () => {
  const page = '<head></head><main><p>計算</p>\n<!-- about-tool: 説明 -->\n<details class="about-tool card" id="about-tool">…</details></main>';
  const out = injectNear(page, items);
  assert.ok(out.indexOf('data-near-block') < out.indexOf('<!-- about-tool:'));
  assert.equal(injectNear(out, items), out, '2 度目は何もしない');
  const plain = injectNear('<head></head><main><p>x</p></main>', items);
  assert.ok(plain.indexOf('data-near-block') < plain.indexOf('</main>'));
  assert.equal(injectNear('<div>main が無い</div>', items), '<div>main が無い</div>');
});

test('「この道具について」の無い v3 のページは、余白の枠の中に入れる（.v3-end の直前、.v3-table は枠の </div> の直前）', () => {
  const end = injectNear('<head></head><main class="v3-make"><div class="v3-rest"><p>x</p><div class="v3-end"><p>g</p></div></div>\n\n  </main>', items);
  assert.match(end, /<\/script>\n<div class="v3-end"><p>g<\/p><\/div><\/div>\s*<\/main>/);
  const table = injectNear('<head></head><main class="v3-table"><div class="v3-rest"><p>x</p>\n    </div>\n  </main>', items);
  assert.match(table, /<p>x<\/p>\n    <section class="yz-near[\s\S]*<\/script>\n<\/div>\s*<\/main>/);
  // 「この道具について」が在れば、今までどおりその直前
  const about = injectNear('<head></head><main class="v3-make"><div class="v3-end"></div><!-- about-tool: x --></main>', items);
  assert.ok(about.indexOf('class="v3-end"') < about.indexOf('data-near-block'));
  // 枠を持たないページは </main> の直前
  assert.match(injectNear('<head></head><main class="x"><div><p>x</p></div></main>', items), /<\/div><section class="yz-near[\s\S]*<\/script>\n<\/main>/);
});

test('使い方（guide.html）には本文の末尾（</main> の直前、フッターの前）に同じ欄を入れる。about-tool の印があっても置き場は </main>', () => {
  const guide = '<head></head><main><h2>使い方</h2><h3 id="changelog">更新履歴</h3></main><footer>f</footer>';
  const out = injectNear(guide, items, 'ja', GUIDE_ANCHORS);
  assert.ok(out.indexOf('id="changelog"') < out.indexOf('data-near-block'));
  assert.ok(out.indexOf('data-near-block') < out.indexOf('</main>'));
  assert.equal(out.match(/data-near-link/g).length, items.length);
  assert.equal(injectNear(out, items, 'ja', GUIDE_ANCHORS), out, '2 度目は何もしない');
  const withAbout = '<head></head><main><!-- about-tool: x --><p>y</p></main>';
  assert.ok(injectNear(withAbout, items, 'ja', GUIDE_ANCHORS).indexOf('data-near-block') > withAbout.indexOf('<p>y</p>'));
  assert.equal(injectNear(guide, [], 'ja', GUIDE_ANCHORS), guide, '0 個なら出さない');
});

test('全画面の印（<body data-fullscreen>）の在る画面は、入った物と出た物がバイトで同じ（Q-564）', () => {
  for (const html of [
    '<html><head></head><body class="app" data-fullscreen><main><canvas id="sky"></canvas></main></body></html>',
    '<html><head></head><body data-fullscreen>\n<main><p>x</p>\n<!-- about-tool: x -->\n</main></body></html>',
  ]) assert.equal(injectScreen(html, items), html);
  // 本文の中の字や別の要素の属性は印ではない
  const notBody = '<html><head></head><body class="app"><main><div data-fullscreen>x</div></main></body></html>';
  assert.ok(injectScreen(notBody, items).includes('data-near-block'));
});

test('印の無い画面は今までどおり差し込む（injectNear と同じ物を返す）', () => {
  for (const html of [
    '<head></head><main><p>計算</p>\n<!-- about-tool: 説明 -->\n<details class="about-tool card" id="about-tool">…</details></main>',
    '<html><head></head><body class="app"><main><p>x</p></main></body></html>',
  ]) {
    const out = injectScreen(html, items);
    assert.equal(out, injectNear(html, items));
    assert.ok(out.includes('data-near-block'));
  }
});

test('near.js は data-near-link を押したときだけ、行き先の道と near_click を送る（入力は読まない）', () => {
  const js = readFileSync(new URL('../near.js', import.meta.url), 'utf8');
  assert.match(js, /closest\('a\[data-near-link\]'\)/);
  assert.match(js, /JSON\.stringify\(\{ page: a\.getAttribute\('href'\), event: 'near_click' \}\)/);
  assert.doesNotMatch(js, /\.value|localStorage|document\.cookie/);
});

test('data/near.json: 1 ページ 2 本まで、どれにも use（結果をどう使うか）が在り、行き先は pages.json の同じ言語に在る。空の行は置かない', () => {
  const read = (f) => JSON.parse(readFileSync(new URL('../data/' + f, import.meta.url), 'utf8'));
  const { near } = read('near.json'), pages = read('pages.json');
  assert.equal(MAX_ITEMS, 2);
  for (const [p, list] of Object.entries(near)) {
    assert.ok(nearItems(p, list, pages).length >= 1, p);
    assert.deepEqual(list.map((n) => Object.keys(n).sort()), list.map(() => ['url', 'use']), p);
  }
  // 入口（一覧のページ）には置かない: 同じ画面の一覧に在る物の繰り返しになる
  for (const p of ['/seido-keisan/', '/quiz-hiroba/', '/gakko-keisan/', '/tameshite/', '/seido-keisan/en/']) assert.ok(!Object.hasOwn(near, p), p);
});

test('見た目の <style> は <section> の中でなく </head> の直前に 1 回だけ入る（HTML の妥当性、Q-088）。<head> が無ければ差し込まない', () => {
  assert.ok(!nearBlock(items).includes('<style'), '欄の中に <style> を置かない');
  const out = injectNear('<html><head><title>t</title></head><body><main><p>x</p></main></body></html>', items);
  assert.equal(out.match(/<style data-near-style>/g).length, 1);
  assert.ok(out.indexOf(NEAR_STYLE) < out.indexOf('</head>'));
  assert.ok(out.indexOf('</head>') < out.indexOf('data-near-block'));
  assert.ok(!/<section[^>]*data-near-block[\s\S]*<style[\s\S]*<\/section>/.test(out));
  assert.equal(injectNear('<main><p>x</p></main>', items), '<main><p>x</p></main>', '<head> が無いページはそのまま');
});

const PAGES = {
  pages: [
    { path: '/a/', title: 'A', section: 'okane', priority: 5, note: 'a の道具' },
    { path: '/b/', title: 'B', section: 'okane', priority: 7 },
    { path: '/c/', title: 'C', section: 'okane', priority: 7 },
    { path: '/d/', title: 'D', section: 'okane', priority: 7 },
    { path: '/a/x/', title: 'AX', section: 'okane', priority: 7 },
  ],
  en: { pages: [{ path: '/a/en/', title: 'A en' }, { path: '/b/en/', title: 'B en' }] },
};
const to = (...urls) => urls.map((url) => ({ url, use: '結果を入れる' }));

test('使い方のファイルは同じフォルダの guide.html と guide-*.html', () => {
  for (const f of ['guide.html', 'guide-hasuu.html', 'guide-keisha.html']) assert.ok(isGuideFile(f), f);
  for (const f of ['index.html', 'guidebook.html', 'guide-.html', 'my-guide.html', 'guide.htm']) assert.ok(!isGuideFile(f), f);
});

test('名前と一言は pages.json から。決まりに外れた行（3 本・空・use なし・自分・一覧に無い・言語違い）は止める', () => {
  assert.deepEqual(nearItems('/b/', to('/a/'), PAGES), [{ url: '/a/', title: 'A', note: 'a の道具' }]);
  assert.deepEqual(nearItems('/a/en/', to('/b/en/'), PAGES), [{ url: '/b/en/', title: 'B en', note: '' }]);
  for (const [p, list] of [
    ['/a/', to('/b/', '/c/', '/d/')], ['/a/', []], ['/a/', [{ url: '/b/' }]], ['/a/', to('/a/')], ['/a/', to('/nai/')], ['/a/', to('/b/en/')], ['/nai/', to('/a/')],
  ]) assert.throws(() => nearItems(p, list, PAGES), /near\.json/, p + JSON.stringify(list));
});

test('配信フォルダに差し込む: near.json に在るページと、その guide-*.html にだけ入る。書いていないページは、同じ節に道具が在っても何も変わらない', () => {
  const site = mkdtempSync(join(tmpdir(), 'near-'));
  try {
    const page = (t) => `<html><head></head><body><main><p>${t}</p></main></body></html>`;
    for (const d of ['a', 'b']) mkdirSync(join(site, d));
    for (const f of ['index.html', 'guide.html', 'guide-hasuu.html', 'other.html']) writeFileSync(join(site, 'a', f), page(f));
    writeFileSync(join(site, 'b', 'index.html'), page('b'));
    writeFileSync(join(site, 'b', 'guide.html'), page('bg'));
    const r = buildNear(site, { '/a/': to('/b/', '/c/'), '/d/': to('/a/') }, PAGES);
    const read = (...f) => readFileSync(join(site, ...f), 'utf8');
    const links = (h) => [...h.matchAll(/<a href="([^"]+)" data-near-link>/g)].map((m) => m[1]);
    for (const f of ['index.html', 'guide.html', 'guide-hasuu.html']) assert.deepEqual(links(read('a', f)), ['/b/', '/c/'], f);
    assert.equal(read('a', 'other.html'), page('other.html'), 'guide 以外の名前には入れない');
    assert.equal(read('b', 'index.html'), page('b'));
    assert.equal(read('b', 'guide.html'), page('bg'));
    assert.deepEqual(r, { done: 1, guides: 2, missing: 1, full: 0, noPlace: 0 });
  } finally { rmSync(site, { recursive: true, force: true }); }
});
