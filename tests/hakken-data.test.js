// 発見の元データ（/hakken-data/）の一覧の数と、7 枚の頭・登録。1 枚ずつの計算は tests/hakken-*.test.js
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ne = path.join(__dirname, '..'), R = (f) => fs.readFileSync(path.join(ne, f), 'utf8');
const tsv = (f) => R('tools/hakken-data/' + f).split(/\r?\n/).filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split('\t'));
const KO = ['semmelweis', 'snow-cholera', 'nightingale', 'nisshoku-1919', 'hubble-1929', 'challenger'];
const D = new Function(R('hakken-data/data.js') + '\n;return { TSUKI, HEI, GIN, KAN, SUI, UCHI };')();
const MAI = [['', 'hakken-data/index.html', 'ichiran'], ...KO.map((n) => [n + '/', `hakken-data/${n}/index.html`, n])];

test('一覧の図の数が、写した表と同じ', () => {
  const m = tsv('semmelweis-monthly.tsv');
  D.TSUKI.forEach((t, i) => { const y = `${1841 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, '0')}`, r = m.find((x) => x[0] === y); if (t) assert.deepEqual(t, [+r[1], +r[2]], y); else assert.ok(!r || !+r[1], y); });
  assert.deepEqual(D.HEI, tsv('nightingale.tsv').map((r) => r.slice(1, 5).map(Number)));
  assert.deepEqual(D.GIN, tsv('hubble-1929.tsv').map((r) => [+r[3], +r[4]]));
  assert.deepEqual(D.UCHI, tsv('challenger.tsv').filter((r) => r[9] === '1').map((r) => [+r[2], +r[3]]));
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

test('一覧から 6 枚へのリンクがある', () => { const h = R('hakken-data/index.html') + R('hakken-data/ichiran.js'); for (const n of KO) assert.match(h, new RegExp(`href="(\\./)?${n}/"`), n); });
test('STS-9 の打ち上げ日は NASA の公式のページの値', () => { const h = R('hakken-data/challenger/index.html'); assert.match(h, /href="https:\/\/www\.nasa\.gov\/mission\/sts-9\/"/); assert.match(h, /打ち上げは 1983 年 11 月 28 日/); });
