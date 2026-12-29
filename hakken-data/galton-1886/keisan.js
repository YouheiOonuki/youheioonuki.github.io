// 計算だけ。画面には触らない（node の試験から同じ物を読む）
const Keisan = (() => {
// ゴルトン（1886）の表 I の人数。行は両親の平均身長（低い順に Below、64.5〜72.5、Above）、列は子の身長（Below、62.2〜73.2、Above）。インチ
const HYO = [
  [1, 0, 2, 4, 1, 2, 2, 1, 1, 0, 0, 0, 0, 0],
  [1, 1, 4, 4, 1, 5, 5, 0, 2, 0, 0, 0, 0, 0],
  [1, 0, 9, 5, 7, 11, 11, 7, 7, 5, 2, 1, 0, 0],
  [0, 3, 3, 5, 2, 17, 17, 14, 13, 4, 0, 0, 0, 0],
  [0, 3, 5, 14, 15, 36, 38, 28, 38, 19, 11, 4, 0, 0],
  [1, 0, 7, 11, 16, 25, 31, 34, 48, 21, 18, 4, 3, 0],
  [0, 0, 1, 16, 4, 17, 27, 20, 33, 25, 20, 11, 4, 5],
  [1, 0, 1, 0, 1, 1, 3, 12, 18, 14, 7, 4, 3, 3],
  [0, 0, 0, 0, 1, 3, 4, 3, 5, 10, 4, 9, 2, 2],
  [0, 0, 0, 0, 0, 0, 0, 1, 2, 1, 2, 7, 2, 4],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 3, 0]];
const retsu = (n, a) => Array.from({ length: n }, (_, i) => a + i);
const OYA = retsu(11, 63.5), KO = retsu(14, 61.2);        // 階級の真ん中。端の「以下」「以上」は 1 インチ外に置く
const CM = 2.54, wa = a => a.reduce((s, v) => s + v, 0);
const ten = N => N[0].map((_, j) => N.map(r => r[j]));
// 向き d: o 親から子を見る（横が両親、縦が子）、k 子から親を見る（横が子、縦が両親）
const muki = d => d === 'o' ? { N: HYO, x: OYA, y: KO } : { N: ten(HYO), x: KO, y: OYA };
const heikin = (w, v) => wa(w.map((n, i) => n * v[i])) / wa(w);
const hensa = (w, v) => { const m = heikin(w, v); return Math.sqrt(wa(w.map((n, i) => n * (v[i] - m) ** 2)) / wa(w)); };
const chuo = (w, v) => { const h = wa(w) / 2; let k = 0, i = 0; while (k + w[i] < h) k += w[i++]; return v[i] - .5 + (h - k) / w[i]; };   // 階級の中で均等に並ぶとした中央値
const TOKEI = { o: { m: heikin(HYO.map(wa), OYA), s: hensa(HYO.map(wa), OYA) }, k: { m: heikin(ten(HYO).map(wa), KO), s: hensa(ten(HYO).map(wa), KO) } };
// 階級を h インチずつにまとめた組。両端の「以下」「以上」の側から見て、区切りは 2 つ目の階級から始める
const matome = (n, h) => { if (h === 1) return retsu(n, 0).map(i => [i]); const g = [[0]]; for (let i = 1; i < n; i += h) g.push(retsu(Math.min(h, n - i), i)); return g; };
const kumi = (d, h) => {
  const { N, x, y } = muki(d), n = x.length;
  return matome(n, h).map(ix => { const w = y.map((_, j) => wa(ix.map(i => N[i][j]))), nin = ix.map(i => wa(N[i]));
    // 矢印と中央値を出す組。1 インチでは論文が中央値を載せた組だけ、2・3 インチでは端の階級だけの組を除く
    const deru = h === 1 ? (d === 'o' ? ix[0] > 0 && ix[0] < n - 1 : ix[0] > 1 && ix[0] < n - 2) : !(ix.length === 1 && (ix[0] === 0 || ix[0] === n - 1));
    return { ix, a: x[ix[0]] - .5, b: x[ix.at(-1)] + .5, x: heikin(nin, ix.map(i => x[i])), n: wa(w), med: chuo(w, y), av: heikin(w, y), deru }; });
};
// 組の平均に、人数の重みで引いた最小二乗の直線。1 インチなら 928 人の全部に引いた直線と同じ
const sen = (d, h) => { const g = kumi(d, h), w = g.map(o => o.n), X = g.map(o => o.x), Y = g.map(o => o.av), mx = heikin(w, X), my = heikin(w, Y); return { mx, my, b: wa(g.map((o, i) => w[i] * (X[i] - mx) * (Y[i] - my))) / wa(g.map((o, i) => w[i] * (X[i] - mx) ** 2)) }; };
const gyaku = d => d === 'o' ? 'k' : 'o';
const katamuki = (d, h, z) => sen(d, h).b * (z ? TOKEI[d].s / TOKEI[gyaku(d)].s : 1);
const z = (d, v) => (v - TOKEI[d].m) / TOKEI[d].s;
// d 向き、z 標準偏差をそろえる、h 階級の幅、p 選んだ組（出る組の中の番号。x は選ばない）
const HAJIME = () => ({ d: 'o', z: 0, h: 1, p: -1 });
const erabu = S => kumi(S.d, S.h).filter(g => g.deru);
const toHash = S => { const s = `g-${S.d}-${S.z}-${S.h}-${S.p < 0 ? 'x' : S.p + 1}`; return s === 'g-o-0-1-x' ? '' : s; };
const fromHash = s => { const m = /^#?g-([ok])-([01])-([123])-(x|[1-9]\d?)$/.exec(s || ''); if (!m) return HAJIME(); const S = { d: m[1], z: +m[2], h: +m[3], p: m[4] === 'x' ? -1 : m[4] - 1 }; return S.p < erabu(S).length ? S : { ...S, p: -1 }; };
// 向きか幅を替えた時、選んだ組に身長がいちばん近い組へ移る
const utsusu = (S, T) => { if (S.p < 0) return -1; const v = erabu(S)[S.p].x, g = erabu(T); return g.reduce((k, o, i) => Math.abs(o.x - v) < Math.abs(g[k].x - v) - 1e-9 ? i : k, 0); };
return { HYO, OYA, KO, CM, TOKEI, muki, kumi, sen, katamuki, z, heikin, hensa, erabu, gyaku, utsusu, HAJIME, toHash, fromHash };
})();
if (typeof module !== 'undefined') module.exports = Keisan;
