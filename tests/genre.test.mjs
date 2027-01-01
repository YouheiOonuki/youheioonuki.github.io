// ジャンルのトップ（/hoshi/・/ongaku/・/atsumari/・/tamesu/・/gakko/。企画書 136）の決まり
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GENRE_DIRS, loadPages, loadTop } from '../tools/build-top.mjs';
import { DESC, GROUPS, sitemapWith, groupsOf } from '../tools/top/genre.mjs';
import { PUBLISHED } from '../tools/top/genres.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const NAMES = { hoshi: '星空', ongaku: '音楽', atsumari: 'イベント・幹事', tamesu: 'あそぶ・ためす', gakko: '学び' };
const nav = (h) => h.match(/<nav class="g-nav"[\s\S]*?<\/nav>/)[0].replace(/ aria-current="page"/g, '').replace(/href="(?:\.\.?\/)/g, 'href="');

test('ジャンルのトップ: h1 は 1 つでジャンルの名前だけ、どの頁も同じ帯で自分（星空は学び）に印、終わりにすべての道具', () => {
  assert.deepEqual([...GENRE_DIRS].sort(), Object.keys(NAMES).sort());
  const top = nav(read('all/index.html'));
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
  assert.equal(new Set(Object.values(DESC)).size, GENRE_DIRS.length);
  const map = read('sitemap.xml');
  assert.equal(sitemapWith(map), map, 'sitemap.xml が PUBLISHED と食い違う（node tools/top/genre.mjs）');
  for (const d of GENRE_DIRS) {
    const h = read(`${d}/index.html`), at = (re) => (h.match(re) || [])[1], url = `https://yorozu-craft.com/${d}/`, title = at(/<title>([^<]+)/), desc = at(/<meta name="description" content="([^"]+)">/);
    assert.equal(title, `${NAMES[d]}のツール｜yorozu-craft`);
    assert.equal(desc, DESC[d]); assert.ok(desc.length >= 50 && desc.length <= 120, `${d}: ${desc.length} 字`);
    assert.equal(at(/<link rel="canonical" href="([^"]+)">/), url);
    assert.equal(at(/property="og:title" content="([^"]+)"/), title); assert.equal(at(/property="og:description" content="([^"]+)"/), desc); assert.equal(at(/property="og:url" content="([^"]+)"/), url);
    assert.equal(at(/<meta name="robots" content="([^"]+)">/), PUBLISHED ? 'index, follow' : 'noindex');
    assert.equal(map.includes(`<loc>${url}</loc>`), PUBLISHED, d);
  }
  const on = sitemapWith(map, true), off = sitemapWith(map, false);
  assert.equal((on.match(/<loc>/g) || []).length, (off.match(/<loc>/g) || []).length + GENRE_DIRS.length);
  assert.equal(sitemapWith(on, true), on); assert.equal(sitemapWith(on, false), off);
});

test('ジャンルのトップは、外の host の物を読まない（script・link・img・font・fetch）', () => {
  for (const d of GENRE_DIRS) {
    const h = read(`${d}/index.html`);
    assert.doesNotMatch(h, /<(?:script|img|iframe|audio|video|source)[^>]*\ssrc="(?:https?:)?\/\//, d);
    assert.doesNotMatch(h, /<link[^>]*rel="(?:stylesheet|preload|preconnect|modulepreload)"[^>]*href="(?:https?:)?\/\//, d);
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

test('ジャンルの頁は、押せる物がリンクだけ（その場で動く部品を置かない）。読む script は共通の 1 本と計測だけで、頁ごとの css・js は無い', () => {
  for (const d of GENRE_DIRS) {
    const h = read(`${d}/index.html`), main = h.match(/<main[\s\S]*<\/main>/)[0];
    assert.doesNotMatch(main, /<(?:button|input|select|textarea|canvas|form|details|audio|video|script)\b|\srole="(?:button|slider|radio)|\stabindex=|\sdata-live=|\sstyle="/, d);
    assert.deepEqual([...h.matchAll(/<script[^>]*\ssrc=["']([^"']+)/g)].map((m) => m[1].replace(/^\.\.\//, '')), ['screen-v3.js', 'https://static.cloudflareinsights.com/beacon.min.js'], d);
    for (const f of [`${d}/${d}.js`, `${d}/${d}.css`, 'live.js', 'live.css']) assert.ok(!existsSync(join(ROOT, f)), f);
    assert.match(main, new RegExp(`^<main id="main">\\s*<section class="t3-band t3-${d} gp-head"`), `${d}: 頭は総合のトップの帯と同じ組`);
  }
});

test('ジャンルの頁には、そのジャンルの道具が全部、まとまりごとに 1 回ずつ並ぶ（pages.json の節の頁と genre-more.json の行）', () => {
  const SECTION = { tamesu: 'tamesu', atsumari: 'atsumari', ongaku: 'oto', gakko: 'gakko', hoshi: 'hoshi' }, { pages } = loadPages(ROOT), more = JSON.parse(read('data/genre-more.json')).rows;
  assert.deepEqual(Object.keys(GROUPS).sort(), [...GENRE_DIRS].sort());
  for (const d of GENRE_DIRS) {
    const gs = groupsOf(d, '../'), h = read(`${d}/index.html`), own = gs.filter((g) => !g.under).flatMap((g) => g.rows.map((r) => r.path));
    assert.deepEqual([...own].sort(), [...pages.filter((p) => p.section === SECTION[d]).map((p) => p.path), ...more.filter((r) => r.genre === d && !pages.some((p) => p.path === r.url && p.section === SECTION[d])).map((r) => r.url)].sort(), d);
    assert.equal(new Set(own).size, own.length, `${d}: 同じ道具が 2 つのまとまりに在る`);
    for (const g of gs) { assert.ok(g.rows.length > 0, `${d}: 「${g.name}」が空`); for (const r of g.rows) assert.equal(h.split(`<li><a href="${r.href}">`).length - 1, 1, `${d}: ${r.href}`); }
    assert.equal((h.match(/<section class="gp-sec/g) || []).length, gs.length, d);
    for (const g of gs.flatMap((x) => x.rows)) assert.ok([...g.note].length <= 18, `${g.name}: 添え書きが長い（${g.note}）`);
  }
  assert.throws(() => groupsOf('ongaku', '../', [...pages, { path: '/x/', section: 'oto', title: 'x' }]), /GROUPS）に無い頁: \/x\//);
  assert.throws(() => groupsOf('tamesu', '../', pages, [{ genre: 'tamesu', group: '無い', url: 'https://lab.yorozu-craft.com/x/', name: 'x' }]), /まとまり「無い」/);
});

test('学びの頁の「星空」は /hoshi/ と同じ道具を並べ、見出しが /hoshi/ へ行く。/hoshi/ の頭から学びへ戻れる', () => {
  const g = groupsOf('gakko', '../').find((x) => x.under === 'hoshi');
  assert.deepEqual(g.rows.map((r) => r.path), groupsOf('hoshi', '../').flatMap((x) => x.rows.map((r) => r.path)));
  assert.match(read('gakko/index.html'), /<section class="gp-sec gp-hoshi"[^>]*><div class="gp-in"><h2 id="gp-\d"><a href="\.\.\/hoshi\/">星空<\/a><\/h2>/);
  assert.match(read('hoshi/index.html'), /<p class="gp-up"><a href="\.\.\/gakko\/">学び<\/a><\/p><h1 id="gp-h">星空<\/h1>/);
});

test('あそぶ・ためす: ファイアーエムブレムの 2 本は最後の独立したまとまりで、ほかの遊びに混ざらない。総合のトップの帯には出さない', () => {
  const gs = groupsOf('tamesu', '../'), fe = gs[gs.length - 1];
  assert.equal(fe.name, 'ファイアーエムブレム');
  assert.deepEqual(fe.rows.map((r) => r.path), ['https://lab.yorozu-craft.com/growth/', 'https://lab.yorozu-craft.com/growth-table/']);
  for (const g of gs.slice(0, -1)) for (const r of g.rows) assert.doesNotMatch(r.name + r.path, /FE|growth/, g.name);
  assert.doesNotMatch(read('index.html').match(/<!-- top:live:begin -->[\s\S]*?<!-- top:live:end -->/)[0], /lab\.yorozu-craft\.com\/growth|FE /);
});

test('data/genre-more.json: 行はどれもジャンルの頁に入っていて、まとまり（group）はそのジャンルに在る。公開前の行を書く欄は無い', () => {
  assert.throws(() => groupsOf('ongaku', '../', loadPages(ROOT).pages, [{ genre: 'ongaku', url: '/nai/' }]), /pages\.json に無い/);
  for (const r of JSON.parse(read('data/genre-more.json')).rows) {
    assert.ok(GENRE_DIRS.includes(r.genre), r.genre);
    assert.deepEqual(Object.keys(r).filter((k) => !['genre', 'group', 'url', 'name', 'note', 'aliases'].includes(k)), []);
    assert.ok(/^\/[^/].*\/$/.test(r.url) || (/^https:\/\//.test(r.url) && r.name), r.url);
    if (r.group) assert.ok(GROUPS[r.genre].some((g) => g[0] === r.group && Array.isArray(g[1])), `${r.url}: まとまり「${r.group}」`);
    assert.ok(read(`${r.genre}/index.html`).includes(`<li><a href="${r.url.startsWith('/') ? '..' + r.url : r.url}">`), `${r.url} が ${r.genre}/index.html に無い（node tools/top/genre.mjs）`);
  }
});
