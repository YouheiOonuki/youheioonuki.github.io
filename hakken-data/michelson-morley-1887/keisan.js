// 計算だけ。画面には触らない（node の試験から同じ物を読む）
const Keisan = (() => {
// マイケルソンとモーリー（1887）の 340 ページの表。昼と夕方の 3 日ずつ、装置の 17 の向き（16 番から 1 周して 16 番まで）。単位はねじの目盛り
const HYO = {
  n: [['7/8', [44.7, 44.0, 43.5, 39.7, 35.2, 34.7, 34.3, 32.5, 28.2, 26.2, 23.8, 23.2, 20.3, 18.7, 17.5, 16.8, 13.7]],
    ['7/9', [57.4, 57.3, 58.2, 59.2, 58.7, 60.2, 60.8, 62.0, 61.5, 63.3, 65.8, 67.3, 69.7, 70.7, 73.0, 70.2, 72.2]],
    ['7/11', [27.3, 23.5, 22.0, 19.3, 19.2, 19.3, 18.7, 18.8, 16.2, 14.3, 13.3, 12.8, 13.3, 12.3, 10.2, 7.3, 6.5]]],
  p: [['7/8', [61.2, 63.3, 63.3, 68.2, 67.7, 69.3, 70.3, 69.8, 69.0, 71.3, 71.3, 70.5, 71.2, 71.2, 70.5, 72.5, 75.7]],
    ['7/9', [26.0, 26.0, 28.2, 29.2, 31.5, 32.0, 31.3, 31.7, 33.0, 35.8, 36.5, 37.3, 38.8, 41.0, 42.7, 43.7, 44.0]],
    ['7/12', [66.8, 66.5, 66.0, 64.3, 62.2, 61.0, 61.3, 59.7, 58.2, 55.7, 53.7, 54.7, 55.0, 58.2, 58.5, 57.0, 56.0]]],
};
const JI = { n: '昼', p: '夕方' }, ME = .02, YOSO = .4, SMAX = .8;   // 1 目盛り = 縞の間隔の 0.02。予想の移動の幅 0.4。直線の傾きは 1 周で ±0.8 まで
const heikin = a => a.reduce((s, v) => s + v, 0) / a.length, haba = a => Math.max(...a) - Math.min(...a);
// 縞の間隔を 1 とした値。d: a 3 日平均、0〜2 日ごと。平均が 0 になるようにそろえる
const atai = (j, d) => { const v = (d === 'a' ? HYO[j][0][1].map((_, i) => heikin(HYO[j].map(r => r[1][i]))) : HYO[j][d][1]).map(x => x * ME), m = heikin(v); return v.map(x => x - m); };
// 予想の波。1 周で 2 往復、幅 0.4
const nami = i => YOSO / 2 * Math.sin(Math.PI * i / 4);
const hiku = (v, s) => v.map((x, i) => x - s * (i - 8) / 16);   // 1 周で s だけ動く直線を差し引く
const oru = v => v.slice(0, 9).map((x, i) => (x + v[i + 8]) / 2);   // 半周で折る
const ryohashi = v => Math.round((v[16] - v[0]) * 1e4) / 1e4;   // 両端を結ぶ直線の傾き
const HAJIME = () => ({ j: 'n', d: 'a', s: 0, f: false, w: false });
const kekka = S => { const v = atai(S.j, S.d).map((x, i) => x + (S.w ? nami(i) : 0)), r = hiku(v, S.s); return { v, r, mama: haba(v), hiita: haba(r), otta: haba(oru(r)), haba: haba(S.f ? oru(r) : r) }; };
// URL: m-時間帯-日-傾き（m は負、p は正、1 万分の 1）-f 半周で折る・w 予想の波
const toHash = S => { const f = (S.f ? 'f' : '') + (S.w ? 'w' : ''), s = Math.round(S.s * 1e4); return S.j === 'n' && S.d === 'a' && !s && !f ? '' : `m-${S.j}-${S.d}-${s < 0 ? 'm' : 'p'}${Math.abs(s)}${f && '-' + f}`; };
const fromHash = h => { const m = /^#?m-([np])-([a012])-([mp])(\d{1,4})(?:-(f?)(w?))?$/.exec(h || ''); if (!m || +m[4] > SMAX * 1e4) return HAJIME(); return { j: m[1], d: m[2] === 'a' ? 'a' : +m[2], s: (m[3] === 'm' && +m[4] ? -1 : 1) * m[4] / 1e4, f: !!m[5], w: !!m[6] }; };
return { HYO, JI, ME, YOSO, SMAX, heikin, haba, atai, nami, hiku, oru, ryohashi, kekka, HAJIME, toHash, fromHash };
})();
if (typeof module !== 'undefined') module.exports = Keisan;
