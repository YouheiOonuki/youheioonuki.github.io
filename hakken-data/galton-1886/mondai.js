// 授業で配る 1 枚の中身（組むのは ../kami.js）。数は keisan.js から取る
const Mondai = (K, { f1, f2, wa, heikin, chuo, ten, ore }) => {
  const hashi = (a, i) => i === 0 ? `${f1(a[1] - .5)} 未満` : i === a.length - 1 ? `${f1(a[i] - .5)} 以上` : f1(a[i]);
  // 紙で使う 5 組。中央値は、表の階級値のまま取る（階級の中で割り振らない）
  const kumi = [64.5, 66.5, 68.5, 70.5, 72.5].map(x => { const w = K.HYO[K.OYA.indexOf(x)], v = w.flatMap((n, j) => Array(n).fill(K.KO[j])), m = Math.max(...w); return { x, w, me: chuo(v), saihin: K.KO.filter((_, j) => w[j] === m) }; });
  const X5 = kumi.map(o => o.x), Y5 = kumi.map(o => o.me), futa = i => heikin(i.map(j => X5[j])), futaY = i => heikin(i.map(j => Y5[j])), b5 = (futaY([3, 4]) - futaY([0, 1])) / (futa([3, 4]) - futa([0, 1])), a5 = futaY([0, 1]) - b5 * futa([0, 1]);
  const s = K.sen('o', 1), naka = K.HYO[K.OYA.indexOf(71.5)], ron = K.kumi('o', 1).filter(o => X5.includes(o.x)).map(o => f1(o.med));
  const jun = K.OYA.map((_, j) => j).reverse();
  return {
    dai: '両親の身長と子の身長（ゴルトン、1886 年）',
    mae: '成人した子 928 人を、両親の平均身長と子の身長で分けた人数（インチ、1 インチは 2.54 cm）。見出しの値は、幅 1 インチの階級の真ん中（階級値）。女性の身長は、男性と比べられるように 1.08 倍してある。',
    hyo: [{ c: 'do', ue: `<tr><th>両親の平均</th><th colspan="${K.KO.length}" style="text-align:center">子の身長（インチ）と人数</th><th></th></tr>`, th: ['（インチ）', ...K.KO.map((_, j) => hashi(K.KO, j).replace(' ', '<br>')), '合計'], tr: jun.map(j => [hashi(K.OYA, j), ...K.HYO[j], wa(K.HYO[j])]) }],
    zu: [{ h: 62, x: { a: 63, b: 74, o: 1, k: .25, na: '両親の平均身長（インチ）' }, y: { a: 64, b: 74, o: 1, k: .25, na: '子の身長（インチ）' } }],
    toi: ['両親の平均が 64.5、66.5、68.5、70.5、72.5 インチの 5 組について、子の身長の代表値を階級値で求め、図に点でかき入れる。両親と子の身長の間に、どんな関係があるといえるか。', '代表値に、平均値・中央値・最頻値のどれを選んだか。理由を書き、点に合う直線を引いて傾きを求める。', '両親の平均が 71.5 インチの子 1 人の身長を、直線から見積もる。見積もりは、どのくらい外れる可能性があるか。'],
    gyo: [2, 3, 3],
    kaki: [(X, Y) => ore(X, Y, [[64, a5 + 64 * b5], [73.5, a5 + 73.5 * b5]]) + ore(X, Y, [[64, 64], [73.5, 73.5]], 'm') + ten(X, Y, kumi.map(o => [o.x, o.me]))],
    kotae: [`両親の身長が高い組ほど、子の身長も高い。階級値で取った中央値は、低い組から順に ${kumi.map(o => f1(o.me)).join('、')} インチ。`,
      `図の点は中央値。両端の階級は「未満」「以上」だけで階級値が無いので、平均値は両端の人数の扱いを決めないと求められない。最頻値は、${kumi.filter(o => o.saihin.length > 1).map(o => f1(o.x)).join(' と ')} インチの組で 2 つある。図の実線は、低い 2 組と高い 2 組の、それぞれの平均の点を通る直線で、傾き ${f2(b5)}。両親が 1 インチ高くても、子は 1 インチまでは高くない（破線は、両親と子が同じ身長の線）。`,
      `実線で約 ${f1(a5 + 71.5 * b5)} インチ。71.5 インチの両親の子 ${wa(naka)} 人は、${f1(K.KO[naka.findIndex(v => v)])} インチから ${hashi(K.KO, 13)}まで散らばるので、1 人については ${Math.floor(a5 + 71.5 * b5 - K.KO[naka.findIndex(v => v)])} インチほど外れることがある。`],
    hatten: [null, ['数学Ⅰの範囲の外', `928 人の全部に最小二乗法で引いた直線は、傾き ${f2(s.b)}（両端の階級は、1 インチ外側の値と置いた）。`], null],
    chui: ['平均より高い両親の子は、両親より平均に近い側に集まる。ゴルトンはこれを regression と呼び、回帰直線という言葉の元になった。', `逆に、子の身長で組を作って両親を見ても、両親のほうが平均に近い側に来る（傾き ${f2(K.katamuki('k', 1, 0))}）。代を重ねると身長がそろっていく、という意味ではない。`, `論文では、階級の中の人数を割り振って中央値を求めている。同じ 5 組を割り振って計算すると、${ron.join('、')} インチで、論文の値と同じになる。`, '平均値を選んだ生徒には、両端の人数をどう扱ったかを聞く。'],
    shutten: 'Francis Galton, “Regression towards Mediocrity in Hereditary Stature”, Journal of the Anthropological Institute 15 (1886), 246–263、表 I。',
  };
};
if (typeof module !== 'undefined') module.exports = Mondai;
