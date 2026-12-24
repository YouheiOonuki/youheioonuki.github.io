// 発見の元データ（/hakken-data/nisshoku-1919/）の計算。写した表（tools/hakken-data/eddington-1919.tsv）と、元の論文・本の値に照らす
const { test } = require('node:test'), A = require('node:assert/strict'), K = require('../hakken-data/nisshoku-1919/keisan.js');
const near = (a, b, d, m) => A.ok(Math.abs(a - b) <= d, `${m || ''} ${a} ≠ ${b}±${d}`), av = a => a.reduce((s, v) => s + v, 0) / a.length;
const T = require('fs').readFileSync(__dirname + '/../tools/hakken-data/eddington-1919.tsv', 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split('\t'));
const S = (k, y = 's') => ({ k: [...k].map(c => c === '1'), y });
test('天体写真儀の 16 枚が写した表と同じ', () => A.deepEqual(T.filter(c => c[8]).map(c => +c[8]), K.HOSHI5));
test('プリンシペと 4 インチの点が写した表と同じ', () => { A.deepEqual(T.filter(c => c[0] === 'Principe').map(c => +c[7]), K.KANSOKU[1].ten); A.deepEqual(T.filter(c => c[0] === 'Sobral 4-inch').map(c => +c[7]), K.KANSOKU[0].ten); });
test('16 枚の平均 0.0435', () => near(av(K.HOSHI5), .0435, .00005));
test('点の平均から論文の 0.93 と 1.52（丸めの差 0.02 まで）', () => { near(av(K.ten('s')), .92, .005); near(av(K.ten('s')), K.YOMI.s.v, .02); near(av(K.ten('b')), 1.50, .005); near(av(K.ten('b')), K.YOMI.b.v, .02); });
test('e の係数の平均 0.243（312 ページ）と、誤差で重みを付けた 1.93、直径の約 1000 分の 1', () => { near(av(K.KEISU), .243, .0005); const a = .12 ** -2, b = .3 ** -2; near((1.98 * a + 1.61 * b) / (a + b), 1.93, .005); near(2 * 15.8 * 60 / 1.75, 1083, 1); });
test('4 インチ 1.98、プリンシペ 1.61', () => { near((2 * 1.94 + 2.06) / 3, K.KANSOKU[0].v, .005); near(av(K.KANSOKU[1].ten) - .04, K.KANSOKU[1].v, .005); });
test('平均: 選び方 8 通り', () => { for (const [k, v] of [['100', 1.98], ['010', 1.61], ['001', .93], ['110', 1.795], ['011', 1.27], ['101', 1.455], ['111', 1.5067]]) near(K.heikin(S(k)), v, .0001, k); A.equal(K.heikin(S('000')), null); });
test('丸め', () => { A.equal(K.maru(1.795), 1.8); A.equal(K.maru(1.455), 1.46); A.equal(K.maru(K.heikin(S('111'))), 1.51); });
test('読み方で 3 つの平均が替わる', () => { near(K.heikin(S('111', 'b')), 1.7033, .0001); near(K.heikin(S('111', 'r')), 1.7133, .0001); near(K.heikin(S('110', 'r')), 1.795, 1e-9); });
test('URL の行き来と、壊れた URL', () => { for (let i = 0; i < 8; i++) for (const y of 'sbr') { const s = S(i.toString(2).padStart(3, '0'), y); A.deepEqual(K.fromHash('#' + K.toHash(s)), s); } A.equal(K.toHash(K.HAJIME()), ''); for (const h of ['', '#x', '#h-112-s', '#h-111-q']) A.deepEqual(K.fromHash(h), K.HAJIME()); });
