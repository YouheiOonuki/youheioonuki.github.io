// 計算だけ。画面には触らない（node の試験から同じ物を読む）
const Keisan = (() => {
// リービット（1912）の表 I。星の番号（HV）、明るい時の等級、暗い時の等級、周期（日）。周期の短い順
const HYO = [
  [1505, 14.8, 16.1, 1.25336], [1436, 14.8, 16.4, 1.6637], [1446, 14.8, 16.4, 1.7620], [1506, 15.1, 16.3, 1.87502], [1413, 14.7, 15.6, 2.17352],
  [1460, 14.4, 15.7, 2.913], [1422, 14.7, 15.9, 3.501], [842, 14.6, 16.1, 4.2897], [1425, 14.3, 15.3, 4.547], [1742, 14.3, 15.5, 4.9866],
  [1646, 14.4, 15.4, 5.311], [1649, 14.3, 15.2, 5.323], [1492, 13.8, 14.8, 6.2926], [1400, 14.1, 14.8, 6.650], [1355, 14.0, 14.8, 7.483],
  [1374, 13.9, 15.2, 8.397], [818, 13.6, 14.7, 10.336], [1610, 13.4, 14.6, 11.645], [1365, 13.8, 14.8, 12.417], [1351, 13.4, 14.4, 13.08],
  [827, 13.4, 14.3, 13.47], [822, 13.0, 14.6, 16.75], [823, 12.2, 14.1, 31.94], [824, 11.4, 12.8, 65.8], [821, 11.2, 12.1, 127.0]]
  .map(([hv, a, k, p]) => ({ hv, a, k, p, h: (a + k) / 2, l: Math.log10(p) }));
const N = HYO.length, NAGAI = [823, 824, 821];
const P1 = 135, L1 = 2.2;   // 横軸の右の端。周期は 0〜135 日、対数は 0〜2.2
// 横の位置（0〜1）。e = 0 は周期、1 は周期の対数。間は、切り替える途中の位置
const yoko = (p, e) => (1 - e) * p / P1 + e * Math.log10(p) / L1;
// 最小二乗法の直線 y = a + b x と、縦の差の二乗平均の平方根
const sen = (x, y) => { const n = x.length, w = v => v.reduce((s, c) => s + c, 0), mx = w(x) / n, my = w(y) / n, b = w(x.map((v, i) => (v - mx) * (y[i] - my))) / w(x.map(v => (v - mx) ** 2)), a = my - b * mx; return { a, b, s: Math.sqrt(w(x.map((v, i) => (y[i] - a - b * v) ** 2)) / n), n }; };
const nokori = x => HYO.filter(o => !x.has(o.hv));
// 残った星の直線。jiku: p 周期、l 対数。q: a 明るい時、k 暗い時、h 2 つの平均
const ate = (x, jiku, q = 'h') => { const r = nokori(x); return sen(r.map(o => o[jiku]), r.map(o => o[q])); };
const HAJIME = () => ({ m: 'p', x: new Set() });
// URL: l-p か l-l と、除いた星の番号
const toHash = S => S.m === 'p' && !S.x.size ? '' : ['l', S.m, ...HYO.filter(o => S.x.has(o.hv)).map(o => o.hv)].join('-');
const fromHash = s => {
  const m = /^#?l-([pl])((?:-\d{3,4})*)$/.exec(s || ''); if (!m) return HAJIME();
  const x = new Set(m[2].split('-').filter(Boolean).map(Number)); if ([...x].some(v => !HYO.some(o => o.hv === v)) || N - x.size < NOKOSU) return HAJIME();
  return { m: m[1], x };
};
const NOKOSU = 3;   // 直線からのずれが出る、いちばん少ない数
return { HYO, N, NAGAI, NOKOSU, P1, L1, yoko, sen, nokori, ate, HAJIME, toHash, fromHash };
})();
if (typeof module !== 'undefined') module.exports = Keisan;
