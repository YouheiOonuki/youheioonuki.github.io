// 計算だけ。画面には触らない（node の試験から同じ物を読む）
const Keisan = (() => {
// スノウ 1855 年 2 版の表 IX。[印, 名, 死者, 家の数]。7 週間（1854 年 7 月 8 日〜8 月 26 日）
const KAISHA = [['sv', 'サザーク・アンド・ヴォクソール社の水', 1263, 40046], ['la', 'ランベス社の水', 98, 26107], ['no', '残りのロンドン', 1422, 256423]];
// 表 VII・VIII の 32 地区を、来ていた水で 3 つにまとめた和。[印, 名, 死者, 人口（1851 年）]
const CHIKU = [['sv', 'サザーク・アンド・ヴォクソール社だけの 12 地区', 844, 167654], ['ma', '2 社が混ざる 16 地区', 652, 300149], ['la', 'ランベス社だけの 4 地区', 18, 19133]];
const hyo = S => (S.m === 'k' ? KAISHA : CHIKU).map(([i, na, d, h]) => ({ i, na, d, h, r: d / h * 10000 }));
const atai = (o, S) => S.v === 'n' ? o.d : o.r;
const narabi = S => hyo(S).sort((a, b) => atai(b, S) - atai(a, S)); // 多い順
const hi = S => { const T = hyo(S), a = atai(T[0], S); return (S.m === 'k' ? [2, 1] : [1, 2]).map(j => ({ a: T[0].na, b: T[j].na, x: a / atai(T[j], S) })); };
const HAJIME = () => ({ v: 'n', m: 'k' });
const toHash = S => { const h = `h-${S.v}-${S.m}`; return h === 'h-n-k' ? '' : h; };
const fromHash = h => { const m = /^#?h-([nr])-([kc])$/.exec(h || ''); return m ? { v: m[1], m: m[2] } : HAJIME(); };
return { KAISHA, CHIKU, hyo, atai, narabi, hi, HAJIME, toHash, fromHash };
})();
if (typeof module !== 'undefined') module.exports = Keisan;
