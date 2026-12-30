// 発見の元データ（/hakken-data/keeling-1958/）の計算と字。元のファイル（tools/hakken-data/keeling-mlo-2026-12-07.csv）と、check-keeling.py の出力（kekka-keeling.txt）に照らす
const { test } = require('node:test'), A = require('node:assert/strict'), K = require('../hakken-data/keeling-1958/keisan.js'), fs = require('fs');
const ne = __dirname + '/../', oya = ne + 'tools/hakken-data/', CSV = fs.readFileSync(oya + 'keeling-mlo-2026-12-07.csv', 'utf8'), P = fs.readFileSync(oya + 'kekka-keeling.txt', 'utf8'), HTML = fs.readFileSync(ne + 'hakken-data/keeling-1958/index.html', 'utf8');
const R = CSV.split(/\r?\n/).filter((l) => /^(19|20)\d\d,/.test(l)).map((l) => l.split(',').map((x) => x.trim())), F = R.filter((r) => +r[8] > 0);
const ZEN = (w, a = 1958, b = 2026) => K.matome({ w, a, b });
test('825 か月の値と年月が、元のファイルの「CO2 filled」の欄と全部同じ', () => { A.equal(F.length, 825); A.deepEqual(K.HYO.map((o) => [o.y, o.m, o.v]), F.map((r) => [+r[0], +r[1], +r[8]])); });
test('月の位置（年の小数）が、元のファイルの日付の欄と同じ', () => { K.HYO.forEach((o, i) => A.ok(Math.abs(o.t - F[i][3]) < 1e-4, `${o.y}-${o.m} ${o.t} ${F[i][3]}`)); });
test('測った値が無い 5 か月と、マウナケアの 3 か月が、画面の字と同じ', () => {
  A.deepEqual(F.filter((r) => +r[4] < 0).map((r) => `${r[0]}-${+r[1]}`), K.UME); A.ok(HTML.includes('1958 年 6 月と 10 月、1964 年 2〜4 月の 5 か月'));
  A.deepEqual(F.filter((r) => r[10] === 'MKO').map((r) => `${r[0]}-${+r[1]}`), ['2022-12', '2023-1', '2023-2']); A.ok(HTML.includes('2022 年 12 月から 2023 年 2 月までの 3 か月'));
});
test('前の月より下がった回数が、check-keeling.py の出力と同じ（310・320・372・7・1）', () => {
  const m = [...P.matchAll(/ならす月数 (\d+) 前の月より下がる回数 (\d+) \/ (\d+)/g)].map((r) => r.slice(1).map(Number)); A.deepEqual(m.map((r) => r[1]), [310, 320, 372, 7, 1]);
  for (const [w, kai, n] of m) { const q = ZEN(w); A.deepEqual([q.kai, q.hikaku], [kai, n], w); }
});
test('1 年あたりの増え方が、出力と同じ（始まりの年ごと・10 年ごと）', () => {
  const m = [...P.matchAll(/^(\d{4}) 年から: 傾き ([\d.]+)/gm)]; A.equal(m.length, 8); for (const [, y, b] of m) A.equal(ZEN(1, +y).sen.b.toFixed(2), b, y);
  const j = [...P.match(/10年ごと (.+)/)[1].matchAll(/\((\d+), ([\d.]+)\)/g)]; A.equal(j.length, 7); for (const [, y, b] of j.slice(0, 6)) A.equal(+ZEN(1, +y, +y + 9).sen.b.toFixed(2), +b, y);
  for (const w of [6, 12, 24]) A.equal(ZEN(w).sen.b, ZEN(1).sen.b);
});
test('移動平均は、w か月の値の平均と同じ。下がるのは、加わる月が w か月前の月より低い時だけ', () => {
  const v = F.map((r) => +r[8]); for (let w = 1; w <= 24; w++) { const N = ZEN(w).N; A.equal(N.length, 826 - w); N.forEach((o, i) => { const s = v.slice(i, i + w).reduce((a, b) => a + b, 0) / w; A.ok(Math.abs(o.v - s) < 1e-9); }); A.equal(ZEN(w).kai, v.filter((x, i) => i >= w && x < v[i - w]).length, w); }
});
test('下がりやすい月: そのまま 6〜9、3 か月 7〜11、6 か月 8〜12（6 か月前は 2〜6）、12・24 か月はなし', () => {
  const t = (w) => K.hani(ZEN(w).tsuki); A.deepEqual([1, 3, 6, 12, 24].map(t), [[[6, 9]], [[7, 11]], [[8, 12]], [], []]); A.deepEqual(K.hani(ZEN(6).tsuki.map((m) => K.zurasu(m, 6))), [[2, 6]]);
  A.deepEqual(K.hani([1, 2, 9, 12]), [[9, 9], [12, 2]]); A.equal(K.zurasu(1, 1), 12); A.equal(K.zurasu(3, 24), 3);
});
test('10 年以上のどの期間でも、傾きは 0.70〜2.50', () => { const a = []; for (let i = 1958; i <= 2017; i++) for (let j = i + 9; j <= 2026; j++) a.push(K.sen(K.kikan(i, j)).b); A.deepEqual([Math.min(...a).toFixed(2), Math.max(...a).toFixed(2)], ['0.70', '2.50']); });
test('URL の行き来と、壊れた URL', () => { for (const w of [1, 6, 24]) for (const [a, b] of [[1958, 2026], [1958, 1967], [2017, 2026]]) A.deepEqual(K.fromHash('#' + K.toHash({ w, a, b })), { w, a, b }); for (const h of ['', '#x', '#k-0-1958-2026', '#k-25-1958-2026', '#k-6-1957-2026', '#k-6-1958-2027', '#k-6-2018-2026', '#k-6-2026-1958', '#k-6-1958']) A.deepEqual(K.fromHash(h), K.HAJIME(), h); });
test('出どころとライセンス: 著作者・元のページ・CC BY 4.0・ファイルの日付・加工した事', () => {
  for (const s of ['C. D. Keeling', 'スクリップス海洋研究所', 'カリフォルニア大学サンディエゴ校', 'https://scrippsco2.ucsd.edu/data/primary-mauna-loa-co2-record/', 'https://creativecommons.org/licenses/by/4.0/', '2026 年 12 月 7 日', 'yorozu-craft が月ごとの値から計算した']) A.ok(HTML.includes(s), s);
  A.match(HTML.match(/<header><h1>[\s\S]*?<\/header>/)[0], /creativecommons\.org\/licenses\/by\/4\.0/); A.match(CSV, /archive dated 07-Dec-2026/);
});
