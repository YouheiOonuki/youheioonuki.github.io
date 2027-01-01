// 脚の「全頁で同じはずの所」の印（yorozu-plans D1345・QUEUE Q-1625）: sync-common.mjs は
// <!-- yorozu-foot:begin <言語> <名> --> 〜 <!-- yorozu-foot:end --> の間だけを正本 tools/common/foot.json の字で置き換え、印の外は 1 バイトも変えない。印の無い頁には何もしない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, rmSync, statSync, utimesSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { footMaster, footBlocks, replaceFoot, genreFor, pathOf } from '../tools/sync-common.mjs';
import { PUBLISHED, GENRES, UNDER, genreOf } from '../tools/top/genres.mjs';

const tool = fileURLToPath(new URL('../tools/sync-common.mjs', import.meta.url));
const run = (...a) => spawnSync(process.execPath, [tool, ...a], { encoding: 'utf8' });
const M = footMaster();
const B = (lang, name) => `<!-- yorozu-foot:begin ${lang} ${name} -->`;
const E = '<!-- yorozu-foot:end -->';

function withPage(text, fn) {
  const d = mkdtempSync(join(tmpdir(), 'yz-foot-'));
  try { const f = join(d, 'index.html'); writeFileSync(f, text); return fn(d, f); } finally { rmSync(d, { recursive: true, force: true }); }
}

test('正本: 日本語と英語の 2 組で、どちらも about・privacy・copy の 3 つ。字は 1 行', () => {
  assert.deepEqual(Object.keys(M).filter((k) => k !== '_').sort(), ['en', 'genre', 'ja']);
  for (const lang of ['ja', 'en']) {
    assert.deepEqual(Object.keys(M[lang]).sort(), ['about', 'copy', 'privacy']);
    for (const v of Object.values(M[lang])) { assert.equal(typeof v, 'string'); assert.ok(v.length > 0); assert.doesNotMatch(v, /[\r\n]/); }
  }
});

test('印の間だけを正本で置き換え、印の外（CRLF・ほかの注釈・li の入れ物）はそのまま', () => {
  const outs = [
    '<!DOCTYPE html>\r\n<html lang="ja">\r\n<!-- yorozu-common:begin v2 --><footer>\r\n  <ul>\r\n    <li>',
    '</li>\r\n    <li>',
    '</li>\r\n  </ul>\n  <p>',
    '</p> <a href="../en/">English</a> ',
    '\n</footer>\r\n</html>\r\n',
  ];
  const keys = [['ja', 'about'], ['ja', 'privacy'], ['ja', 'copy'], ['en', 'about']];
  const olds = ['<a href="../../about.html">運営者情報・免責事項・連絡</a>', '<a href="../../privacy-policy.html" aria-current="page">プライバシーポリシー</a>', '&copy; 2025 yorozu-craft.', ''];
  let text = outs[0], want = outs[0];
  keys.forEach(([l, n], i) => { text += B(l, n) + olds[i] + E + outs[i + 1]; want += B(l, n) + M[l][n] + E + outs[i + 1]; });
  const r = replaceFoot(text);
  assert.equal(r, want);
  assert.equal(replaceFoot(r), r);   // 2 回目は何も変えない
  assert.deepEqual(footBlocks(text).map((x) => [x.lang, x.name]), keys);
});

test('印の外は 1 バイトも変えない（でたらめな外の字 300 通り）', () => {
  const parts = ['<', '>', '<!--', '-->', ' ', '\r\n', '\n', '\t', 'footer', '<li>', '&copy;', '運営者', 'a', '"', '<!-- yorozu-common:end */', 'é', '🌟'];
  let seed = 1625;
  const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  const junk = () => Array.from({ length: rnd(40) }, () => parts[rnd(parts.length)]).join('');
  const names = ['about', 'privacy', 'copy'];
  for (let k = 0; k < 300; k++) {
    const n = rnd(4), outs = Array.from({ length: n + 1 }, junk), olds = Array.from({ length: n }, junk);
    const ks = Array.from({ length: n }, () => [rnd(2) ? 'ja' : 'en', names[rnd(3)]]);
    let text = outs[0];
    ks.forEach(([l, nm], i) => { text += B(l, nm) + olds[i] + E + outs[i + 1]; });
    const r = replaceFoot(text);
    // 結果を印で切り、外の字が元と同じか、間が正本かを 1 つずつ見る
    let at = 0;
    ks.forEach(([l, nm], i) => {
      assert.equal(Buffer.compare(Buffer.from(r.slice(at, at + outs[i].length)), Buffer.from(outs[i])), 0);
      at += outs[i].length;
      const mid = B(l, nm) + M[l][nm] + E;
      assert.equal(r.slice(at, at + mid.length), mid);
      at += mid.length;
    });
    assert.equal(r.slice(at), outs[n]);
    if (!n) assert.equal(r, text);
  }
});

test('印の形が崩れていれば throw（end が無い・end の前に次の begin・組の無い end・形の違う begin・正本に無い言語か名）', () => {
  assert.throws(() => replaceFoot(`a${B('ja', 'about')}x`), /end が無い/);
  assert.throws(() => replaceFoot(`${B('ja', 'about')}x${B('ja', 'copy')}y${E}`), /次の begin/);
  assert.throws(() => replaceFoot(`a${E}b`), /組の無い/);
  assert.throws(() => replaceFoot(`${B('ja', 'about')}x${E}${E}`), /組の無い/);
  assert.throws(() => replaceFoot(`<!-- yorozu-foot:begin ja -->x${E}`), /形/);
  assert.throws(() => replaceFoot(`${B('fr', 'about')}x${E}`), /foot\.json に fr about が無い/);
  assert.throws(() => replaceFoot(`${B('ja', 'contact')}x${E}`), /foot\.json に ja contact が無い/);
  assert.throws(() => replaceFoot(`${B('ja', 'constructor')}x${E}`), /foot\.json に ja constructor が無い/);
});

test('--write: 印の無い頁には何もしない（中身も更新の時刻も変わらない）', () => {
  const text = '<html><footer><a href="../about.html">運営者情報</a> &copy; 2026 yorozu-craft. All rights reserved.</footer></html>\r\n';
  withPage(text, (d, f) => {
    const t0 = new Date('2026-01-01T00:00:00Z'); utimesSync(f, t0, t0);
    const r = run('--write', d);
    assert.equal(r.status, 1, r.stdout);   // 印のあるファイルが無いフォルダは今までどおり「なし」
    assert.match(r.stdout, /^なし /m);
    assert.equal(readFileSync(f, 'utf8'), text);
    assert.equal(statSync(f).mtimeMs, t0.getTime());
  });
});

test('--check と --write: 脚の印だけを持つ頁も対象。違えば 1、--write の後は 0 で、印の外は元のまま', () => {
  const head = '<!DOCTYPE html>\r\n<footer><ul><li>', mid = '</li></ul>\r\n<p>', tail = '</p></footer>\r\n';
  const text = `${head}${B('ja', 'about')}<a href="../../about.html">運営者情報</a>${E}${mid}${B('ja', 'copy')}&copy; 2025 yorozu-craft.${E}${tail}`;
  withPage(text, (d, f) => {
    const c = run('--check', d);
    assert.equal(c.status, 1, c.stdout);
    assert.match(c.stdout, /^違う .*（脚の印の間が正本/m);
    assert.equal(readFileSync(f, 'utf8'), text);   // --check は書かない
    const w = run('--write', d);
    assert.equal(w.status, 0, w.stdout);
    assert.match(w.stdout, /^更新 .*（脚）/m);
    assert.equal(readFileSync(f, 'utf8'), `${head}${B('ja', 'about')}${M.ja.about}${E}${mid}${B('ja', 'copy')}${M.ja.copy}${E}${tail}`);
    const c2 = run('--check', d);
    assert.equal(c2.status, 0, c2.stdout);
    assert.match(c2.stdout, /^同じ .*（脚）/m);
  });
});

test('--write: 印が崩れた頁は「壊れ」で終了コード 1、頁は書き換えない', () => {
  const text = `<footer>${B('ja', 'about')}<a href="./about.html">運営者情報</a></footer>`;
  withPage(text, (d, f) => {
    const w = run('--write', d);
    assert.equal(w.status, 1, w.stdout);
    assert.match(w.stdout, /^壊れ .*end が無い/m);
    assert.equal(readFileSync(f, 'utf8'), text);
  });
});

test('ジャンルへ戻る道（begin genre 〈形〉）: 公開前は入れ物ごと空、公開後は道からジャンルの URL と名。2 回目は何も変えない', () => {
  for (const form of Object.keys(M.genre)) {
    const t = `<ul><li>前</li>${B('genre', form)}${E}</ul>`;
    assert.equal(replaceFoot(t), t, form);
    const on = replaceFoot(t, M, { url: 'https://yorozu-craft.com/hoshi/', name: '星空' });
    assert.ok(on.includes('<a href="https://yorozu-craft.com/hoshi/">星空</a>') && !/[{}]/.test(on), form);
    assert.equal(replaceFoot(on, M, { url: 'https://yorozu-craft.com/hoshi/', name: '星空' }), on);
    assert.equal(replaceFoot(on), t, form + ': 公開前に戻すと空');
  }
});

test('道 → ジャンル: pages.json の「このサイト」以外の全ページにジャンルの頁（帯の物か、星空）が在り、一覧に無い道は止める', () => {
  const pages = JSON.parse(readFileSync(new URL('../data/pages.json', import.meta.url), 'utf8')).pages, urls = [...GENRES, ...UNDER].map((g) => `https://yorozu-craft.com/${g[2]}`);
  for (const p of pages.filter((x) => x.section !== 'site')) assert.ok(urls.includes(genreOf(p.path, pages).url), p.path);
  assert.deepEqual(genreOf('/web-metronome/drum/', pages), { url: 'https://yorozu-craft.com/ongaku/', name: '音楽' });
  assert.deepEqual(genreOf('/tameshite/hansha/', pages), { url: 'https://yorozu-craft.com/tamesu/', name: 'あそぶ・ためす' });
  assert.deepEqual(genreOf('/hoshizora-sanpo/', pages), { url: 'https://yorozu-craft.com/hoshi/', name: '星空' });
  assert.throws(() => genreOf('/nai/', pages), /pages\.json に無い/);
  assert.throws(() => genreOf('/post/', pages), /ジャンルでない/);
});

test('sync-common.mjs は、隣のファイルを頭で読まない（yorozu-plans の calc-copies.mjs が、calc/ と robots.txt と 3 つだけを取り出して読む）', () => {
  assert.doesNotMatch(readFileSync(tool, 'utf8'), /^import .* from '\.\.?\//m);
});

test('ファイル → 道と、--foot: 印の間だけを書き、公開の切り替えに従う', () => {
  const d = mkdtempSync(join(tmpdir(), 'yz-genre-')), repo = join(d, 'bingo');
  try {
    mkdirSync(repo); spawnSync('git', ['init', '-q'], { cwd: repo });
    const f = join(repo, 'index.html'), t = `<p>${B('genre', 'nav')}古い字${E}</p>`; writeFileSync(f, t);
    writeFileSync(join(repo, 'used.js'), 'x');
    assert.equal(pathOf(f), '/bingo/');
    mkdirSync(join(d, 'dist', 'web-metronome', 'drum'), { recursive: true });   // git の外（配信の合成結果）
    assert.equal(pathOf(join(d, 'dist', 'web-metronome', 'drum', 'index.html'), join(d, 'dist')), '/web-metronome/drum/');
    assert.equal(genreFor(f, t, { PUBLISHED: false, genreOf }), null);
    assert.deepEqual(genreFor(f, t, { PUBLISHED: true, genreOf }), { url: 'https://yorozu-craft.com/atsumari/', name: 'イベント・幹事' });
    assert.equal(run('--foot', repo).status, 0);
    assert.equal(readFileSync(f, 'utf8'), replaceFoot(t, M, genreFor(f, t, { PUBLISHED, genreOf })));
    assert.equal(readFileSync(f, 'utf8').includes('atsumari'), PUBLISHED);
    assert.equal(readFileSync(join(repo, 'used.js'), 'utf8'), 'x', '写しは触らない');
  } finally { rmSync(d, { recursive: true, force: true }); }
});
