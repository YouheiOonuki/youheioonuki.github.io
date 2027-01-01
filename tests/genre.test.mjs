// ジャンルのトップ（/hoshi/・/ongaku/・/atsumari/・/tamesu/・/gakko/・/kazoku/・/it/。企画書 136）の決まり
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { GENRE_DIRS, loadPages, loadTop } from '../tools/build-top.mjs';
import { DESC, sitemapWith, moreRows, moreLi, moreList } from '../tools/top/genre.mjs';
import { PUBLISHED } from '../tools/top/genres.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SIB = process.env.SIBLINGS_DIR || join(ROOT, '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const NAMES = { hoshi: '星空', ongaku: '音楽', atsumari: 'イベント・幹事', tamesu: 'セルフチェック', gakko: '学校', kazoku: '家族・介護', it: 'PC の道具' };
const nav = (h) => h.match(/<nav class="g-nav"[\s\S]*?<\/nav>/)[0].replace(/ aria-current="page"/g, '').replace(/href="(?:\.\.?\/)/g, 'href="');

test('7 つのジャンルのトップ: h1 は 1 つでジャンルの名前だけ、総合と同じ帯で自分に印、終わりにすべての道具', () => {
  assert.deepEqual([...GENRE_DIRS].sort(), Object.keys(NAMES).sort());
  const top = nav(read('index.html'));
  for (const d of GENRE_DIRS) {
    const h = read(`${d}/index.html`);
    const h1 = [...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));
    assert.equal(h1.length, 1, d); assert.ok(h1[0].startsWith(NAMES[d]), `${d}: ${h1[0]}`);
    assert.equal(nav(h), top, d);
    assert.equal((h.match(/<nav class="g-nav"[\s\S]*?<\/nav>/)[0].match(/aria-current="page"/g) || []).length, 1, d);
    assert.ok(h.includes('href="../all/"'), d);
    assert.ok(loadTop(ROOT).ROOT_DIRS.includes(d), `${d} は top.js の ROOT_DIRS に在る（道具として数えない）`);
  }
});

test('ジャンルのトップの頭: title・description・canonical・OG がそろい、robots と sitemap.xml は PUBLISHED の 1 か所に従う', () => {
  assert.deepEqual(Object.keys(DESC).sort(), [...GENRE_DIRS].sort());
  assert.equal(new Set(Object.values(DESC)).size, 7);
  const map = read('sitemap.xml');
  assert.equal(sitemapWith(map), map, 'sitemap.xml が PUBLISHED と食い違う（node tools/top/genre.mjs）');
  for (const d of GENRE_DIRS) {
    const h = read(`${d}/index.html`), at = (re) => (h.match(re) || [])[1], url = `https://yorozu-craft.com/${d}/`, title = at(/<title>([^<]+)/), desc = at(/<meta name="description" content="([^"]+)">/);
    assert.equal(title, d === 'it' ? 'PC の道具（差分・全角半角・JSON）｜yorozu-craft' : `${NAMES[d]}${d === 'tamesu' ? '（目・反射）' : ''}のツール｜yorozu-craft`);
    assert.equal(desc, DESC[d]); assert.ok(desc.length >= 50 && desc.length <= 120, `${d}: ${desc.length} 字`);
    assert.equal(at(/<link rel="canonical" href="([^"]+)">/), url);
    assert.equal(at(/property="og:title" content="([^"]+)"/), title); assert.equal(at(/property="og:description" content="([^"]+)"/), desc); assert.equal(at(/property="og:url" content="([^"]+)"/), url);
    assert.equal(at(/<meta name="robots" content="([^"]+)">/), PUBLISHED ? 'index, follow' : 'noindex');
    assert.equal(map.includes(`<loc>${url}</loc>`), PUBLISHED, d);
  }
  const on = sitemapWith(map, true), off = sitemapWith(map, false);
  assert.equal((on.match(/<loc>/g) || []).length, (off.match(/<loc>/g) || []).length + 7);
  assert.equal(sitemapWith(on, true), on); assert.equal(sitemapWith(on, false), off);
});

test('ジャンルのトップは、外の host の物を読まない（script・link・img・font・fetch）', () => {
  for (const d of GENRE_DIRS) {
    const h = read(`${d}/index.html`);
    assert.doesNotMatch(h, /<(?:script|img|iframe|audio|video|source)[^>]*\ssrc="(?:https?:)?\/\//, d);
    assert.doesNotMatch(h, /<link[^>]*rel="(?:stylesheet|preload|preconnect|modulepreload)"[^>]*href="(?:https?:)?\/\//, d);
    for (const f of [`${d}/${d}.js`, `${d}/${d}.css`]) if (existsSync(join(ROOT, f))) assert.doesNotMatch(read(f), /fetch\(\s*['"`](?:https?:)?\/\/|url\(\s*['"]?(?:https?:)?\/\/|@import|sendBeacon|XMLHttpRequest|WebSocket/, f);
  }
});

test('ジャンルのトップの、道具へのリンクは pages.json の頁か、この repo に在る頁（切れたリンクを作らない）', () => {
  const paths = new Set([...loadPages(ROOT).pages.map((p) => p.path), '/api/']);   // /api/（公開データ）は配信の組み立てで置く
  for (const d of GENRE_DIRS) for (const m of read(`${d}/index.html`).matchAll(/<a\b[^>]*\shref="([^"#]+)/g)) {
    const u = new URL(m[1], `https://yorozu-craft.com/${d}/`);
    if (u.host !== 'yorozu-craft.com') { assert.match(u.host, /\.yorozu-craft\.com$/, `${d}: ${m[1]}`); continue; }
    assert.ok(paths.has(u.pathname) || existsSync(join(ROOT, u.pathname, 'index.html')) || existsSync(join(ROOT, u.pathname)), `${d}: ${m[1]}`);
  }
});

test('音楽: web-metronome の drum-core.js・drum-synth.js の口（makeKit・hit）で、置いた音が鳴る', { skip: !existsSync(join(SIB, 'web-metronome', 'drum', 'drum-synth.js')) && 'web-metronome が無い' }, () => {
  const js = read('ongaku/ongaku.js'), self = {}; let started = 0;
  for (const f of ['drum-core.js', 'drum-synth.js']) { assert.ok(js.includes(`drum/${f}`), f); vm.runInNewContext(readFileSync(join(SIB, 'web-metronome', 'drum', f), 'utf8'), { self, Math, Float32Array }); }
  const param = () => new Proxy({ value: 0 }, { get: (o, k) => (k in o ? o[k] : () => {}) });
  const node = () => new Proxy({}, { get: (o, k) => (k === 'connect' ? (d) => d : k === 'start' ? () => { started++; } : k === 'stop' ? () => {} : (o[k] ??= param())), set: (o, k, v) => { o[k] = v; return true; } });
  const ctx = { sampleRate: 8000, currentTime: 0, destination: {}, createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n), copyToChannel() {} }) };
  for (const k of ['Gain', 'DynamicsCompressor', 'WaveShaper', 'BufferSource', 'BiquadFilter', 'Oscillator']) ctx['create' + k] = node;
  const kit = self.DrumSynth.makeKit(ctx, 'standard', 0.7), ids = [...new Set([...read('ongaku/index.html').matchAll(/data-t="([^"]+)"/g)].map((m) => m[1]))];
  assert.ok(ids.length >= 3);
  for (const id of ids) for (const level of [1, 2]) { const n = started; kit.hit(id, 0, level); assert.ok(started > n, `${id} が鳴らない`); }
});

test('data/genre-more.json: 1 行足すとそのジャンルだけに出る。行はどれもジャンルの頁に入っていて、公開前の行を書く欄は無い', () => {
  const rows = [{ genre: 'it', url: 'https://metal.yorozu-craft.com/x/', name: '甲<', note: '説明' }, { genre: 'hoshi', url: '/hoshizora-sanpo/' }];
  assert.deepEqual(moreRows('it', '../', rows), [{ a: '<a href="https://metal.yorozu-craft.com/x/">甲&lt;</a>', note: '説明' }]);
  assert.match(moreLi('hoshi', '../', true, rows), /^<li><a href="\.\.\/hoshizora-sanpo\/">[^<]+<\/a>/);
  assert.equal(moreList('ongaku', '../', rows), '');
  assert.match(moreList('ongaku', '../', [{ ...rows[0], genre: 'ongaku' }]), /<ul class="g-more"><li>/);
  assert.throws(() => moreRows('it', '../', [{ genre: 'it', url: '/nai/' }]), /pages\.json に無い/);
  for (const r of JSON.parse(read('data/genre-more.json')).rows) {
    assert.ok(GENRE_DIRS.includes(r.genre), r.genre);
    assert.deepEqual(Object.keys(r).filter((k) => !['genre', 'url', 'name', 'note', 'aliases'].includes(k)), []);
    assert.ok(/^\/[^/].*\/$/.test(r.url) || (/^https:\/\//.test(r.url) && r.name), r.url);
    assert.ok(read(`${r.genre}/index.html`).includes(moreRows(r.genre, '../', [r])[0].a), `${r.url} が ${r.genre}/index.html に無い（node tools/top/genre.mjs）`);
  }
});
