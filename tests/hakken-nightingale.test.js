// 発見の元データ（/hakken-data/nightingale/）の計算。写した表（tools/hakken-data/nightingale.tsv）と、元の論文・本の値に照らす
const { test } = require('node:test'), A = require('node:assert/strict'), K = require('../hakken-data/nightingale/keisan.js');
const near = (a, b, d, m) => A.ok(Math.abs(a - b) <= d, `${m || ''} ${a} ≠ ${b}±${d}`);
const T = require('fs').readFileSync(__dirname + '/../tools/hakken-data/nightingale.tsv', 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split('\t'));
test('元の表（nightingale.tsv）と 24 か月 × 5 欄が同じ', () => { A.equal(T.length, 24); A.equal(K.HYO.length, 24); T.forEach((c, i) => { const d = K.HYO[i]; A.equal(c[0], `${d.y}-${String(d.m).padStart(2, '0')}`); A.deepEqual(c.slice(1, 5).map(Number), [d.hei, d.z, d.w, d.o]); }); });
test('印刷された率 72 個と一致', () => T.forEach((c, i) => K.IN.forEach((s, j) => near(K.ritsu(K.HYO[i], s), +c[5 + j], .051, c[0] + s))));
test('死者の合計', () => A.deepEqual(K.IN.map(s => K.goukei(s, 'n')), [14476, 1758, 1748]));
test('月が 1854 年 4 月から続く', () => K.HYO.forEach((d, i) => A.equal(d.y * 12 + d.m, 1854 * 12 + 4 + i)));
test('データの比: 率 9.1、死者数 8.2', () => { near(K.hiData('r'), 9.1, .05); near(K.hiData('n'), 8.2, .05); });
test('面積の扇と棒は、データの比のまま', () => { for (const r of ['r', 'n']) for (const z of ['b', 'm']) near(K.hiMen(r, K.P[z]), K.hiData(r), 1e-9); });
test('半径の扇は 86 倍（印刷された率の 2 乗の和でも同じ）', () => { near(K.hiMen('r', 1), 86, .5); const q = j => T.reduce((s, c) => s + (+c[j]) ** 2, 0); near(q(5) / q(6), K.hiMen('r', 1), .1); });
test('最大の扇は 1855 年 1 月の病気で、面積でも半径でも同じ大きさ', () => { for (const r of ['r', 'n']) { A.equal(K.atai(9, 'z', r), K.MAX[r]); for (const p of [.5, 1]) A.equal(K.hankei(K.MAX[r], r, p), 1); } });
test('傷が病気を上回るのは 1855 年 9 月だけ', () => A.deepEqual(K.HYO.filter(d => d.w > d.z).map(d => [d.y, d.m]), [[1855, 9]]));
test('URL の行き来と、壊れた URL', () => { for (const z of 'bmh') for (const r of 'rn') for (const t of [0, 9, 23]) for (const s of 'zwo') { const S = { z, r, t, s }; A.deepEqual(K.fromHash('#' + K.toHash(S)), S); } A.equal(K.toHash(K.HAJIME()), ''); for (const h of ['', '#x', '#h-b-r-24-z', '#h-q-r-1-z']) A.deepEqual(K.fromHash(h), K.HAJIME()); });
test('コピーする表: 見出しと 24 か月、8 列。数は元の表と同じで、桁区切りなし', () => { const L = K.hyoTsv().split('\n').map(l => l.split('\t')); A.equal(L.length, 25); A.deepEqual(L[0], ['月', '兵力', '感染症など（死者数）', '負傷（死者数）', 'その他（死者数）', '感染症など（率）', '負傷（率）', 'その他（率）']); T.forEach((c, i) => { A.deepEqual(L[i + 1].slice(0, 5), c.slice(0, 5)); L[i + 1].slice(5).forEach((v, j) => near(+v, +c[5 + j], .051)); A.equal(L[i + 1].length, 8); }); });
