// 発見の元データ（/hakken-data/galton-1886/）の計算。写した表（tools/hakken-data/galton.tsv）と、check-galton.py の出力（kekka-galton.txt）に照らす
const { test } = require('node:test'), A = require('node:assert/strict'), K = require('../hakken-data/galton-1886/keisan.js'), fs = require('fs');
const ne = __dirname + '/../', oya = ne + 'tools/hakken-data/', T = fs.readFileSync(oya + 'galton.tsv', 'utf8').trim().split(/\r?\n/).map(l => l.split('\t')), P = fs.readFileSync(oya + 'kekka-galton.txt', 'utf8');
const wa = a => a.reduce((s, v) => s + v, 0), gyo = T.slice(1, 12).reverse(), goukei = T.find(r => r[0] === 'Totals'), chuo = T.find(r => r[0] === 'Medians');
test('行 11・列 14・928 人が、写した表と、表の合計の欄に合う', () => {
  A.equal(K.HYO.length, 11); A.ok(K.HYO.every(r => r.length === 14)); A.deepEqual(K.HYO, gyo.map(r => r.slice(1, 15).map(Number)));
  A.deepEqual(K.HYO.map(wa), gyo.map(r => +r[15])); A.deepEqual(K.KO.map((_, j) => wa(K.HYO.map(r => r[j]))), goukei.slice(1, 15).map(Number)); A.equal(wa(K.HYO.map(wa)), 928); A.equal(wa(gyo.map(r => +r[16])), 205);
  A.deepEqual(K.OYA.slice(1, 10), gyo.slice(1, 10).map(r => +r[0])); K.KO.slice(1, 13).forEach((v, j) => A.ok(Math.abs(v - T[0][j + 2]) < 1e-9));
});
test('傾き 0.645・0.328、標準偏差をそろえると 0.46・0.46', () => { A.equal(K.katamuki('o', 1, 0).toFixed(3), '0.645'); A.equal(K.katamuki('k', 1, 0).toFixed(3), '0.328'); for (const d of 'ok') A.equal(K.katamuki(d, 1, 1).toFixed(2), '0.46'); });
test('check-galton.py の出力と同じ（平均・標準偏差・相関・傾き）', () => {
  const m = P.match(/端も入れる +n=928 平均 親([\d.]+) 子([\d.]+) SD ([\d.]+) ([\d.]+) 相関 ([\d.]+) \| 親→子 ([\d.]+) 子→親 ([\d.]+)/).slice(1), { o, k } = K.TOKEI;
  A.deepEqual(m, [o.m.toFixed(2), k.m.toFixed(2), o.s.toFixed(2), k.s.toFixed(2), K.katamuki('o', 1, 1).toFixed(3), K.katamuki('o', 1, 0).toFixed(3), K.katamuki('k', 1, 0).toFixed(3)]);
});
test('階級の幅 2・3 インチの傾きが、出力の「区切り 1」と同じ', () => { for (const h of [2, 3]) { const m = P.match(new RegExp(`親 ${h} インチ（区切り 1, \\d 組） 子の平均に引いた親→子 ([\\d.]+) +\\| +子 ${h} インチ 親の平均に引いた子→親 ([\\d.]+)`)); A.deepEqual([m[1], m[2]], [K.katamuki('o', h, 0).toFixed(3), K.katamuki('k', h, 0).toFixed(3)]); } });
test('組の中央値が出力と同じ。論文との差が 0.1 より大きいのは両親 71.5 の組だけ', () => {
  const o = K.erabu({ d: 'o', h: 1 }), k = K.erabu({ d: 'k', h: 1 }), hiku = s => [...P.match(new RegExp(s + 'の中央の値（計算 / 論文）: (.+)'))[1].matchAll(/([\d.]+) ([\d.]+)\/([\d.]+)/g)].map(m => m.slice(1));
  A.equal(o.length, 9); A.equal(k.length, 10); for (const [g, s] of [[o, '子'], [k, '親']]) { const m = hiku(s); A.deepEqual(g.map(q => q.x.toFixed(1)), m.map(r => r[0])); g.forEach((q, i) => A.ok(Math.abs(q.med - m[i][1]) < .0501, `${m[i]} ${q.med}`)); }
  A.equal(o[7].med.toFixed(3), '70.250');   // ちょうど 70.25。python の出力は 70.2 に丸まる
  const ron = [...o.map((g, i) => [g, +gyo[i + 1][17]]), ...k.map((g, i) => [g, +chuo[i + 3]])]; A.deepEqual(ron.filter(([g, r]) => Math.abs(+g.med.toFixed(1) - r) > .1001).map(([g]) => g.x.toFixed(1)), ['71.5']);
});
test('どちらの向きでも、いちばん高い 3 組は「同じ身長」より低く、いちばん低い 3 組は高い', () => { for (const d of 'ok') { const g = K.erabu({ d, h: 1 }); A.ok(g.slice(-3).every(o => o.med < o.x), d); A.ok(g.slice(0, 3).every(o => o.med > o.x), d); } });
test('出典の欄の数: 両端を除いた 892 人の 0.577 と 0.285、標準偏差の cm、幅の表', () => {
  const N = K.HYO.slice(1, 10).map(r => r.slice(1, 13)), x = K.OYA.slice(1, 10), y = K.KO.slice(1, 13), n = wa(N.map(wa)), w = N.map(wa), v = y.map((_, j) => wa(N.map(r => r[j]))), mx = K.heikin(w, x), my = K.heikin(v, y), c = wa(N.map((r, i) => wa(r.map((q, j) => q * (x[i] - mx) * (y[j] - my))))) / n;
  A.equal(n, 892); A.equal((c / K.hensa(w, x) ** 2).toFixed(3), '0.577'); A.equal((c / K.hensa(v, y) ** 2).toFixed(3), '0.285'); A.equal((K.TOKEI.o.s * K.CM).toFixed(1), '4.6'); A.equal((K.TOKEI.k.s * K.CM).toFixed(1), '6.5');
});
test('URL の行き来と、壊れた URL', () => { let n = 0; for (const d of 'ok') for (const z of [0, 1]) for (const h of [1, 2, 3]) for (let p = 0; p < K.erabu({ d, h }).length; p++) { const s = { d, z, h, p }; A.deepEqual(K.fromHash('#' + K.toHash(s)), s); n++; } A.equal(n, 74); for (const h of ['', '#x', '#g-o-0-1-0', '#g-o-0-1-x', '#g-a-0-1-1', '#g-o-2-1-1', '#g-o-0-4-1', '#g-o-0-1-99']) A.deepEqual(K.fromHash(h), K.HAJIME()); });
test('はじめに選ばれている組は、両親 71.5 インチの 43 人', () => { const S = K.HAJIME(), g = K.erabu(S)[S.p]; A.equal(g.x.toFixed(1), '71.5'); A.equal(g.n, 43); });
test('向きを替えると、選んだ組は身長のいちばん近い組へ移り、戻すと元の組', () => { for (let p = 0; p < 9; p++) { const a = { d: 'o', z: 0, h: 1, p }, b = { ...a, d: 'k' }; b.p = K.utsusu(a, b); A.ok(Math.abs(K.erabu(b)[b.p].x - K.erabu(a)[p].x) < .5); A.equal(K.utsusu(b, a), p); } });
test('公開の前: noindex で、sitemap と一覧に無い', () => { const R = f => fs.readFileSync(ne + f, 'utf8'); A.match(R('hakken-data/galton-1886/index.html'), /<meta name="robots" content="noindex">/); for (const f of ['sitemap.xml', 'hakken-data/index.html', 'search-index.json', 'data/pages.json']) A.doesNotMatch(R(f), /galton/, f); });
