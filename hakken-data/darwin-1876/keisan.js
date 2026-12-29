// 計算だけ。画面には触らない（node の試験から同じ物を読む）
const Keisan = (() => {
// ダーウィン（1876）の表 XCVII。鉢、他家受粉の草丈、自家受粉の草丈（インチ）。並びは本の行の順
const HYO = [
  [1, 23.5, 17.375], [1, 12, 20.375], [1, 21, 20],
  [2, 22, 20], [2, 19.125, 18.375], [2, 21.5, 18.625],
  [3, 22.125, 18.625], [3, 20.375, 15.25], [3, 18.25, 16.5], [3, 21.625, 18], [3, 23.25, 16.25],
  [4, 21, 18], [4, 22.125, 12.75], [4, 23, 15.5], [4, 12, 18]];
const N = HYO.length, TA = HYO.map(r => r[1]), JI = HYO.map(r => r[2]);
const wa = a => a.reduce((s, v) => s + v, 0), heikin = a => wa(a) / a.length;
const hensa = a => { const m = heikin(a); return Math.sqrt(wa(a.map(v => (v - m) ** 2)) / (a.length - 1)); };
const HT = heikin(TA), HJ = heikin(JI), SA = HT - HJ;
// 高い順の番号。同じ高さは本の行の順
const jun = a => a.map((_, i) => i).sort((p, q) => a[q] - a[p] || p - q);
const JT = jun(TA), JJ = jun(JI);
// 組み方 m: a 組にしない、k 同じ鉢の組、t 高い順の組。返すのは、他家の i 番と組になる自家の番号
const aite = m => m === 't' ? TA.map((_, i) => JJ[JT.indexOf(i)]) : TA.map((_, i) => i);
const sa = m => aite(m).map((j, i) => TA[i] - JI[j]);
const T95 = { 14: 2.144787, 28: 2.048407 };   // t 分布の両側 5% の点
// t 分布の両側の確率（自由度が偶数の時の式）
const p2 = (t, v) => { const c = 1 / (1 + t * t / v); let k = 1, s = 1; for (let i = 1; i < v / 2; i++) { k *= c * (2 * i - 1) / (2 * i); s += k; } return 1 - Math.sqrt(1 - c) * s; };
const kekka = m => {
  const d = m === 'a' ? null : sa(m), v = d ? N - 1 : 2 * N - 2, sd = d && hensa(d);
  const se = d ? sd / Math.sqrt(N) : Math.sqrt((hensa(TA) ** 2 + hensa(JI) ** 2) / N), h = T95[v] * se, t = SA / se;
  return { m: SA, se, lo: SA - h, hi: SA + h, haba: 2 * h, v, t, p: p2(t, v), sd, d, ue: d && d.filter(x => x > 0).length };
};
const HAJIME = () => ({ m: 'a' });
const toHash = S => S.m === 'a' ? '' : `d-${S.m}`;
const fromHash = s => { const m = /^#?d-([akt])$/.exec(s || ''); return m ? { m: m[1] } : HAJIME(); };
return { HYO, N, TA, JI, HT, HJ, SA, JT, JJ, aite, sa, kekka, heikin, hensa, p2, HAJIME, toHash, fromHash };
})();
if (typeof module !== 'undefined') module.exports = Keisan;
