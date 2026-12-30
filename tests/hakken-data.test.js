// 発見の元データ（/hakken-data/）の一覧の数と、1 枚ずつの頭・登録。1 枚ずつの計算は tests/hakken-*.test.js
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ne = path.join(__dirname, '..'), R = (f) => fs.readFileSync(path.join(ne, f), 'utf8');
const tsv = (f) => R('tools/hakken-data/' + f).split(/\r?\n/).filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split('\t'));
const KO = ['semmelweis', 'snow-cholera', 'nightingale', 'darwin-1876', 'michelson-1879', 'galton-1886', 'michelson-morley-1887', 'leavitt-1912', 'nisshoku-1919', 'hubble-1929', 'keeling-1958', 'challenger'];
const D = new Function(R('hakken-data/data.js') + '\n;return { TSUKI, HEI, GIN, KAN, SUI, UCHI, HIKARI, SHIN, TOU, TAN, MORLEY, HENKO };')();
const MAI = [['', 'hakken-data/index.html', 'ichiran'], ...KO.map((n) => [n + '/', `hakken-data/${n}/index.html`, n])];

test('一覧の図の数が、写した表と同じ', () => {
  const m = tsv('semmelweis-monthly.tsv');
  D.TSUKI.forEach((t, i) => { const y = `${1841 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`, r = m.find((x) => x[0] === y); if (t) assert.deepEqual(t, [+r[1], +r[2]], y); else assert.ok(!r || !+r[1], y); });
  assert.deepEqual(D.HEI, tsv('nightingale.tsv').map((r) => r.slice(1, 5).map(Number)));
  assert.deepEqual(D.GIN, tsv('hubble-1929.tsv').map((r) => [+r[3], +r[4]]));
  assert.deepEqual(D.UCHI, tsv('challenger.tsv').filter((r) => r[9] === '1').map((r) => [+r[2], +r[3]]));
  assert.deepEqual(D.HIKARI, tsv('michelson-1879.tsv').map((r) => +r[12]));
  assert.deepEqual(D.SHIN, tsv('galton.tsv').filter((r) => /^(Above|Below|[\d.]+)$/.test(r[0])).reverse().map((r) => r.slice(1, 15).map(Number)));
  assert.deepEqual(D.TOU, tsv('darwin-zea.tsv').map((r) => [+r[1], +r[2]]));
  assert.deepEqual(D.MORLEY, tsv('michelson-morley-1887.tsv').filter((r) => r[0] === 'noon').map((r) => r.slice(2).map(Number)));
  assert.deepEqual(D.HENKO, tsv('leavitt-1912.tsv').map((r) => [+r[2], +r[3], +r[5]]));
  assert.deepEqual(D.TAN, R('tools/hakken-data/keeling-mlo-2026-12-07.csv').split(/\r?\n/).filter((l) => /^(19|20)\d\d,/.test(l)).map((l) => +l.split(',')[8]).filter((v) => v > 0));
  assert.deepEqual(D.SUI.map((r) => r[2]), [1263, 98, 1422]);
  assert.deepEqual(D.KAN.map((r) => r[2]), [1.98, 1.61, 0.93]);
});

for (const [u, f, og] of MAI) test(`/hakken-data/${u}: 頭の決まり`, () => {
  const h = R(f), url = `https://yorozu-craft.com/hakken-data/${u}`;
  assert.ok(h.includes(`<link rel="canonical" href="${url}">`));
  assert.ok(h.includes(`<meta property="og:url" content="${url}">`));
  assert.ok(h.includes(`<meta property="og:image" content="https://yorozu-craft.com/hakken-data/og/${og}.jpg">`));
  const j = fs.readFileSync(path.join(ne, `hakken-data/og/${og}.jpg`)); assert.ok(j.length < 120000);
  const i = j.indexOf(Buffer.from([0xff, 0xc0])); assert.deepEqual([j.readUInt16BE(i + 7), j.readUInt16BE(i + 5)], [1200, 630]);
  assert.ok(R('sitemap.xml').includes(`<loc>${url}</loc>`));
  assert.match(h, /static\.cloudflareinsights\.com\/beacon/);
  assert.match(h, /skin-v3\.css/);
  assert.doesNotMatch(h, /fonts\.g(oogleapis|static)\.com|claude\.ai|adsbygoogle/);
  if (u) { assert.match(h, /used\.js/); assert.match(R(path.dirname(f) + '/gamen.js'), /yzUsed\?\.\(\)/); }
});

test('一覧に全部の枚が年の順に並び、題の枚数が合う', () => { const h = R('hakken-data/index.html'); assert.deepEqual([...h.matchAll(/<article id="([^"]+)">/g)].map((r) => r[1]), KO); assert.match(h, new RegExp(`<title>[^<]*の表 ${KO.length} 件`)); const NEN = R('hakken-data/ichiran.js').match(/const NEN = \{(.*)\}/)[1]; assert.deepEqual([...NEN.matchAll(/'([^']+)':/g)].map((r) => r[1]), KO); });
test('一覧から 1 枚ずつへのリンクがある', () => { const h = R('hakken-data/index.html') + R('hakken-data/ichiran.js'); for (const n of KO) assert.match(h, new RegExp(`href="(\\./)?${n}/"`), n); });
test('「ほかの表」は、自分を除く全部の枚を年の順に載せる', () => { for (const n of KO) assert.deepEqual([...R(`hakken-data/${n}/index.html`).match(/<ul class="hoka">[\s\S]*?<\/ul>/)[0].matchAll(/href="\.\.\/([^/]+)\/"/g)].map((r) => r[1]), KO.filter((k) => k !== n), n); });
test('1 枚ずつと一覧は検索に載せる', () => { for (const [, f] of MAI) assert.match(R(f), /<meta name="robots" content="index, follow">/, f); });
test('STS-9 の打ち上げ日は NASA の公式のページの値', () => { const h = R('hakken-data/challenger/index.html'); assert.match(h, /href="https:\/\/www\.nasa\.gov\/mission\/sts-9\/"/); assert.match(h, /打ち上げは 1983 年 11 月 28 日/); });

// 構造化データの name は h1 の文に揃える（<br> と、間の空いた区切りは空き 1 つ。本番の check-site.mjs と同じ決まり）
test('発見の元データ: JSON-LD の name が h1 と同じ', () => {
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../hakken-data');
  const yomu = (s) => s.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  let n = 0;
  for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, d.name, 'index.html');
    if (!d.isDirectory() || !fs.existsSync(f)) continue;
    const html = fs.readFileSync(f, 'utf8'), names = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => { const j = JSON.parse(m[1]); return j['@graph'] || [j]; }).filter((x) => x['@type'] === 'WebApplication').map((x) => x.name);
    for (const name of names) { n++; require('assert').strictEqual(name, yomu(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]), d.name); }
  }
  require('assert').ok(n >= 10, `見た数 ${n}`);
});
