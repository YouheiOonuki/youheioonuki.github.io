// 発見の元データ（/hakken-data/hubble-1929/）の計算。写した表（tools/hakken-data/hubble-1929.tsv）と、元の論文・本の値に照らす
const { test } = require('node:test'), A = require('node:assert/strict'), K = require('../hakken-data/hubble-1929/keisan.js');
const near = (a, b, d, m) => A.ok(Math.abs(a - b) <= d, `${m || ''} ${a} ≠ ${b}±${d}`);
const S = o => ({ ...K.HAJIME(), ...o }), kai = o => K.saisho(S(o));
test('24 個、距離と速度の合計（写し違いの見張り）', () => { A.equal(K.N, 24); near(K.GINGA.reduce((s, o) => s + o.r, 0), 21.873, 1e-9); A.equal(K.GINGA.reduce((s, o) => s + o.v, 0), 8955); });
test('元の表（hubble-1929.tsv）と距離・速度が全部同じ', () => {
  const t = require('fs').readFileSync(__dirname + '/../tools/hakken-data/hubble-1929.tsv', 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split('\t'));
  A.equal(t.length, 24); t.forEach((c, i) => { A.equal(+c[3], K.GINGA[i].r); A.equal(+c[4], K.GINGA[i].v); });
});
test('補正なし・個別 = 424', () => near(kai({}).K, 423.94, .01));
test('補正あり・個別 = 465（論文の値）', () => { near(kai({ c: true }).K, 465.2, .1); A.equal(Math.round(kai({ c: true }).K), K.RONBUN.kobetsu); });
test('補正の線の傾きは、4 つを同時に解いた K と同じ', () => { near(kai({ c: true }).K, K.KAI.kobetsu[0], 1e-9); near(kai({ c: true, g: true }).K, K.KAI.group[0], 1e-9); });
test('太陽の速さと成分が論文の誤差の内', () => { const [, X, Y, Z] = K.KAI.kobetsu; near(X, -65, 50); near(Y, 226, 95); near(Z, -195, 40); near(Math.hypot(X, Y, Z), 306, 15); });
test('9 グループ、24 個が 1 回ずつ', () => { const n = [...Array(9).keys()].map(g => K.naka(g).length); A.deepEqual(n, [2, 1, 3, 1, 5, 1, 2, 3, 6]); });
test('グループ平均・補正あり = 約 518（論文の 513 とは別の値）', () => { const k = kai({ c: true, g: true }); near(k.K, 518, .6); A.equal(k.n, 9); A.notEqual(Math.round(k.K), K.RONBUN.group); });
test('おとめ座の 4 個を除外 = 446（補正なし）', () => { const k = kai({ x: new Set([20, 21, 22, 23]) }); near(k.K, 446, .6); A.equal(k.n, 20); });
test('近い 7 個を除外 = 433、負の 5 個を除外 = 446', () => { near(kai({ x: new Set([0, 1, 2, 3, 4, 5, 6]) }).K, 433, .6); near(kai({ x: new Set([2, 3, 4, 5, 11]) }).K, 446, .6); });
test('除外しても、残った点の補正は動かない', () => { const a = K.ten(true, false); kai({ c: true, x: new Set([3]) }); A.deepEqual(K.ten(true, false), a); });
test('グループの一部を除外すると、残りの平均になる', () => { const g = K.groupTen(false, new Set([5]))[2]; near(g.v, (-70 - 185) / 2, 1e-9); A.equal(g.n, 2); });
test('グループを丸ごと除外すると、計算は 8 グループ', () => A.equal(kai({ g: true, x: new Set([0, 1]) }).n, 8));
test('全部除外した時は値なし', () => { const k = kai({ x: new Set([...Array(24).keys()]) }); A.ok(Number.isNaN(k.K)); A.equal(k.n, 0); });
test('距離 k 倍で傾きは 1/k。6.5 倍で 72、6.6 倍で 70', () => { near(kai({ c: true, k: 6.5 }).K, 465.12 / 6.5, .01); near(kai({ c: true, k: 6.6 }).K, 70.5, .1); near(kai({ k: 10 }).K, 42.39, .01); });
test('自分の直線の傾き。原点を通るので、速度 ÷ 距離', () => { near(K.jibun(S({ l: [2, 900, 0] })), 450, 1e-9); near(K.jibun(S({ l: [2, 900, 0], k: 6 })), 75, 1e-9); A.ok(Number.isNaN(K.jibun(S({})))); });
test('線の決まり: 上の辺を左から 1/10 より手前で抜ける線は受けない', () => { A.ok(K.yoi(2, 900)); A.ok(K.yoi(.24, 1240)); A.ok(!K.yoi(.22, 1240)); A.ok(!K.yoi(.1, 700)); A.ok(K.yoi(1, -300)); A.ok(!K.yoi(.1, -300)); A.ok(!K.yoi(0, 0)); A.ok(!K.yoi(-1, 5)); });
test('倍率の軸: 1 から 10 まで、どの点も左へ動かず、枠からも出ない', () => { let p = -1; for (let k = 10; k <= 100; k++) { const x = 2 * k / 10 / K.yoko(k / 10); A.ok(x > p, 'k=' + k); A.ok(x <= 1); p = x; } near(K.yoko(1), 2.3, 1e-9); });
test('最小二乗法を出す決まり', () => { A.ok(!K.deru(S({}))); for (const o of [{ l: [1, 1, 0] }, { x: new Set([1]) }, { c: true }, { g: true }, { k: 1.1 }, { f: 1 }]) A.ok(K.deru(S(o))); A.ok(!K.deru(S({ c: true, f: 2 }))); });
test('URL の往復（全部入り、負の数）', () => { const s = S({ l: [2.123, -210, 3], x: new Set([0, 7, 23]), c: true, g: true, f: 2, k: 6.5 }), h = K.toHash(s); A.match(h, /^[a-z0-9-]+$/); A.deepEqual(K.fromHash('#' + h), s); });
test('URL の往復（1 つずつ）と、初めの状態は空', () => { A.equal(K.toHash(S({})), ''); for (const o of [{ c: true }, { g: true }, { f: 1 }, { f: 2 }, { k: 10 }, { k: 1.1 }, { x: new Set([23]) }, { l: [1, 1, 0] }, { l: [1, 400, 1], g: true }]) A.deepEqual(K.fromHash(K.toHash(S(o))), S(o)); });
test('URL の往復（3,000 通り）', () => { let n = 1; const r = () => (n = n * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 3000; i++) { const x = Math.round(r() * 2300) / 1000, y = Math.round(r() * 1660 - 420) + 0, s = S({ c: r() < .5, g: r() < .5, f: Math.floor(r() * 3), k: (10 + Math.floor(r() * 91)) / 10, x: new Set([...Array(24).keys()].filter(() => r() < .3)), l: K.yoi(x, y) ? [x, y, Math.floor(r() * 4)] : null }); A.deepEqual(K.fromHash(K.toHash(s)), s); } });
test('傾きの欄の論文と現在の値は keisan.js の数で、出典の節の値・年と同じ', () => {
  const h = require('fs').readFileSync(__dirname + '/../hakken-data/hubble-1929/index.html', 'utf8'), ne = h.slice(h.indexOf('<div id="ne"'), h.indexOf('<div id="ue"')), de = h.slice(h.indexOf('<h2>出典</h2>'));
  A.deepEqual([...ne.matchAll(/<b data-n="(\w+)"><\/b>/g)].map(m => m[1]), [...Object.keys(K.RONBUN), ...Object.keys(K.GENZAI)]);
  A.doesNotMatch(ne.replace(/<[^>]*>/g, ''), /465|513|67\.4|73\.0/);
  A.ok(de.includes(`<dt>距離と速度、${K.RONBUN.kobetsu} と ${K.RONBUN.group}</dt>`)); A.match(de, /PNAS 15 \(1929\)/); A.match(ne, /1929 年の論文/);
  A.ok(de.includes(`<dt>現在の値 ${K.GENZAI.cmb.toFixed(1)}</dt><dd>${K.GENZAI.cmb} ± `)); A.match(de, /Planck 2018 results/); A.match(ne, /data-n="cmb"><\/b><small>宇宙背景放射<br>2018 年/);
  A.ok(de.includes(`<dt>現在の値 ${K.GENZAI.sn.toFixed(1)}</dt><dd>${K.GENZAI.sn} ± `)); A.match(de, /Riess ほか（2022 年）/); A.match(ne, /data-n="sn"><\/b><small>超新星<br>2022 年/);
});
test('壊れた URL は初めの状態か、読める分だけ', () => {
  for (const h of ['', '#', '#abc', '#h', '#h-l', '#h-l-1-2', '#h-l-1000-400', '#h-l-1000-400-4', '#h-l-0-400-0', '#h-l-100-900-0', '#h-l-9000-400-0', '#h-k-9', '#h-k-101', '#h-x-zz', '#h-x-1ffffff', '#h-l-1000-9999-0', '#h-<b>-1']) A.deepEqual(K.fromHash(h), S({}), h);
  A.deepEqual(K.fromHash('#h-k-999-c'), S({ c: true }));
});
