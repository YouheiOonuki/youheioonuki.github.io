// 計算だけ。画面には触らない（node の試験から同じ物を読む）
const Keisan = (() => {
// 1858 年の冊子の表 K 図 1: [月, 兵力, 感染症など (Zymotic Diseases), 負傷 (Wounds and Injuries), その他 (All other Causes)]
const HYO = [
  ['1854-04', 8571, 1, 0, 5], ['1854-05', 23333, 12, 0, 9], ['1854-06', 28333, 11, 0, 6],
  ['1854-07', 28722, 359, 0, 23], ['1854-08', 30246, 828, 1, 30], ['1854-09', 30290, 788, 81, 70],
  ['1854-10', 30643, 503, 132, 128], ['1854-11', 29736, 844, 287, 106], ['1854-12', 32779, 1725, 114, 131],
  ['1855-01', 32393, 2761, 83, 324], ['1855-02', 30919, 2120, 42, 361], ['1855-03', 30107, 1205, 32, 172],
  ['1855-04', 32252, 477, 48, 57], ['1855-05', 35473, 508, 49, 37], ['1855-06', 38863, 802, 209, 31],
  ['1855-07', 42647, 382, 134, 33], ['1855-08', 44614, 483, 164, 25], ['1855-09', 47751, 189, 276, 20],
  ['1855-10', 46852, 128, 53, 18], ['1855-11', 37853, 178, 33, 32], ['1855-12', 43217, 91, 18, 28],
  ['1856-01', 44212, 42, 2, 48], ['1856-02', 43485, 24, 0, 19], ['1856-03', 46140, 15, 0, 35]
].map(([ym, hei, z, w, o]) => ({ y: +ym.slice(0, 4), m: +ym.slice(5), hei, z, w, o }));
const IN = ['z', 'w', 'o'], NA = { z: '感染症など', w: '負傷', o: 'その他' };
const ritsu = (d, s) => d[s] * 12000 / d.hei;                 // 年あたり、兵 1,000 人に対する死者
const atai = (i, s, r) => r === 'n' ? HYO[i][s] : ritsu(HYO[i], s);
const MAX = { r: Math.max(...HYO.flatMap(d => IN.map(s => ritsu(d, s)))), n: Math.max(...HYO.flatMap(d => IN.map(s => d[s]))) };
const goukei = (s, r, e = 1) => HYO.reduce((a, _, i) => a + atai(i, s, r) ** e, 0);
const hiData = r => goukei('z', r) / goukei('w', r);
// 扇の半径 = 値の p 乗（面積に取る時 1/2、半径に取る時 1）。面積は半径の 2 乗
const hiMen = (r, p) => goukei('z', r, 2 * p) / goukei('w', r, 2 * p);
const P = { b: .5, m: .5, h: 1 };                              // 棒の面積は値に比例するので、比は面積の扇と同じ
const hankei = (v, r, p) => v <= 0 ? 0 : (v / MAX[r]) ** p;    // 最大の扇を 1 とする
// 24 か月の表を、表計算に貼れるタブ区切りにする。数に桁区切りを付けない
const hyoTsv = () => [['月', '兵力', ...['死者数', '率'].flatMap(k => IN.map(s => `${NA[s]}（${k}）`))], ...HYO.map(d => [`${d.y}-${String(d.m).padStart(2, '0')}`, d.hei, ...IN.map(s => d[s]), ...IN.map(s => ritsu(d, s).toFixed(1))])].map(r => r.join('\t')).join('\n');
const HAJIME = () => ({ z: 'b', r: 'r', t: 9, s: 'z' });
const toHash = S => { const h = `h-${S.z}-${S.r}-${S.t}-${S.s}`; return h === 'h-b-r-9-z' ? '' : h; };
const fromHash = h => { const m = /^#?h-([bmh])-([rn])-(\d{1,2})-([zwo])$/.exec(h || ''); return m && +m[3] < 24 ? { z: m[1], r: m[2], t: +m[3], s: m[4] } : HAJIME(); };
return { HYO, IN, NA, ritsu, atai, MAX, goukei, hiData, hiMen, P, hankei, hyoTsv, HAJIME, toHash, fromHash };
})();
if (typeof module !== 'undefined') module.exports = Keisan;
