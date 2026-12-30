// 計算だけ。画面には触らない（node の試験から同じ物を読む）
const Keisan = (() => {
// ロジャース報告 1 巻 6 章の図 2。[便, 日付（報告の印字）, 継ぎ目の温度 °F, フィールド継ぎ目の損傷件数, 浸食, 吹き抜け, 熱の跡だけ]。後ろの 3 つは全部の継ぎ目
const KAI = [["STS-1", "1981-04-12", 66, 0, 0, 0, 0],
  ["STS-2", "1981-11-12", 70, 1, 1, 0, 0],
  ["STS-3", "1981-03-22", 80, 0, 0, 0, 0],
  ["STS-5", "1982-11-11", 68, 0, 0, 0, 0],
  ["STS-6", "1983-04-04", 67, 0, 0, 0, 1],
  ["STS-7", "1983-06-18", 72, 0, 0, 0, 0],
  ["STS-8", "1983-08-30", 73, 0, 0, 0, 0],
  ["STS-9", "1983-12-28", 70, 0, 0, 0, 0],
  ["STS 41-B", "1984-02-03", 57, 1, 1, 0, 0],
  ["STS 41-C", "1984-04-06", 63, 1, 1, 1, 1],
  ["STS 41-D", "1984-08-30", 70, 1, 1, 1, 0],
  ["STS 41-G", "1984-10-05", 67, 0, 0, 0, 0],
  ["STS 51-A", "1984-11-08", 67, 0, 0, 0, 0],
  ["STS 51-C", "1985-01-24", 53, 3, 1, 1, 1],
  ["STS 51-D", "1985-04-12", 67, 0, 1, 1, 0],
  ["STS 51-B", "1985-04-29", 75, 0, 1, 1, 0],
  ["STS 51-G", "1985-06-17", 70, 0, 1, 1, 0],
  ["STS 51-F", "1985-07-29", 81, 0, 0, 0, 1],
  ["STS 51-I", "1985-08-27", 76, 0, 1, 0, 0],
  ["STS 51-J", "1985-10-03", 79, 0, 0, 0, 0],
  ["STS 61-A", "1985-10-30", 75, 2, 1, 1, 0],
  ["STS 61-B", "1985-11-26", 76, 0, 1, 1, 0],
  ["STS 61-C", "1986-01-12", 58, 1, 1, 1, 0]].map(([na, hi, t, n, e, b, h]) => ({ na, hi, t, n, e, b, h, z: e || b ? 1 : 0 }));
const NA = 'STS-3';                                       // 図 2 の損傷の欄が「-」と「NA」の回。損傷なしに数えている
const JIKO = 31, SAKAI = 65;                              // 事故の日の温度。65 以下と 66 以上に分ける
const atai = (d, j) => j === 'f' ? d.n : d.z;             // j: f フィールド継ぎ目の件数、z 全部の継ぎ目の浸食・吹き抜けの有無
const mieru = S => KAI.map((_, i) => i).filter(i => S.v === 'a' || atai(KAI[i], S.j) > 0);
const kazu = j => { const w = f => { const a = KAI.filter(f); return [a.filter(d => atai(d, j) > 0).length, a.length]; }; return { hiku: w(d => d.t <= SAKAI), taka: w(d => d.t > SAKAI) }; };
const jun = x => x.map(v => x.filter(u => u < v).length + (x.filter(u => u === v).length + 1) / 2);
const soukan = (a, b) => { const p = jun(a), q = jun(b), m = (a.length + 1) / 2; let s = 0, u = 0, v = 0; p.forEach((x, i) => { s += (x - m) * (q[i] - m); u += (x - m) ** 2; v += (q[i] - m) ** 2; }); return u && v ? s / Math.sqrt(u * v) : NaN; };
const r = S => { const ix = mieru(S); return soukan(ix.map(i => KAI[i].t), ix.map(i => atai(KAI[i], S.j))); };
// 損傷の有無のロジスティック回帰（ニュートン法の最尤推定）。p = 1 ÷ (1 + e^−(a + b × 温度))。幅は推定値 ± 1.96 標準誤差（ワルド法）
const kaiki = (t, y) => {
  let a = 0, b = 0, V;
  for (let k = 0; k < 40; k++) {
    let g = 0, h = 0, p = 0, q = 0, s = 0; t.forEach((x, i) => { const u = 1 / (1 + Math.exp(-a - b * x)), w = u * (1 - u); g += y[i] - u; h += (y[i] - u) * x; p += w; q += w * x; s += w * x * x; });
    const d = p * s - q * q; V = [s / d, -q / d, p / d]; a += V[0] * g + V[1] * h; b += V[1] * g + V[2] * h;
  }
  return { a, b, V };
};
const mikomi = ({ a, b, V }, x) => { const e = a + b * x, s = 1.96 * Math.sqrt(V[0] + 2 * x * V[1] + x * x * V[2]); return [e, e - s, e + s].map(v => 1 / (1 + Math.exp(-v))); };
const field = () => kaiki(KAI.map(d => d.t), KAI.map(d => d.n ? 1 : 0));
const cel = f => (f - 32) / 1.8;
const HAJIME = () => ({ v: 's', j: 'f', p: -1 });
const toHash = S => { const h = `h-${S.v}-${S.j}-${S.p < 0 ? 'x' : S.p + 1}`; return h === 'h-s-f-x' ? '' : h; };
const fromHash = h => { const m = /^#?h-([sa])-([fz])-(x|[1-9]\d?)$/.exec(h || ''); if (!m) return HAJIME(); const S = { v: m[1], j: m[2], p: m[3] === 'x' ? -1 : m[3] - 1 }; return S.p < 0 || mieru(S).includes(S.p) ? S : { ...S, p: -1 }; };
return { KAI, NA, JIKO, SAKAI, atai, mieru, kazu, soukan, r, kaiki, mikomi, field, cel, HAJIME, toHash, fromHash };
})();
if (typeof module !== 'undefined') module.exports = Keisan;
