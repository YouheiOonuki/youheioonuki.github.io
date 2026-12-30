// 授業で配る 1 枚の中身（組むのは ../kami.js）。数は keisan.js から取る
const Mondai = (K, { f1, f2, wa, ten, ore }) => {
  const hashi = (a, i) => i === 0 ? `${f1(a[1] - .5)} 未満` : i === a.length - 1 ? `${f1(a[i] - .5)} 以上` : f1(a[i]);
  const g = K.kumi('o', 1).filter(o => o.deru), s = K.sen('o', 1), a = s.my - s.b * s.mx, q = g.find(o => o.x === 71.5), i = K.OYA.indexOf(71.5), naka = K.HYO[i];
  const jun = K.OYA.map((_, j) => j).reverse();
  return {
    dai: '両親の身長と子の身長（ゴルトン、1886 年）',
    mae: '成人した子 928 人を、両親の平均身長と子の身長で分けた人数（インチ、1 インチは 2.54 cm）。見出しの値は、幅 1 インチの階級の真ん中。女性の身長は、男性と比べられるように 1.08 倍してある。',
    hyo: [{ c: 'do', ue: `<tr><th>両親の平均</th><th colspan="${K.KO.length}" style="text-align:center">子の身長（インチ）と人数</th><th></th></tr>`, th: ['（インチ）', ...K.KO.map((_, j) => hashi(K.KO, j).replace(' ', '<br>')), '合計'], tr: jun.map(j => [hashi(K.OYA, j), ...K.HYO[j], wa(K.HYO[j])]) }],
    zu: [{ h: 84, x: { a: 63, b: 74, o: 1, k: .25, na: '両親の平均身長（インチ）' }, y: { a: 64, b: 74, o: 1, k: .25, na: '子の身長（インチ）' } }],
    toi: ['64.5〜72.5 インチの両親の組ごとに、子の身長の代表値を求め、図に点でかき入れる。両親と子の身長の間に、どんな関係があるといえるか。', '代表値に、平均値・中央値・最頻値のどれを選んだか。理由を書き、点に合う直線を引いて傾きを求める。', '両親の平均が 71.5 インチの子 1 人の身長を、直線から見積もる。見積もりは、どのくらい外れる可能性があるか。'],
    kaki: [(X, Y) => ore(X, Y, [[64, a + 64 * s.b], [73.5, a + 73.5 * s.b]]) + ore(X, Y, [[64, 64], [73.5, 73.5]], 'm') + ten(X, Y, g.map(o => [o.x, o.med]))],
    kotae: [`両親の身長が高い組ほど、子の身長も高い。中央値は、低い組から順に ${g.map(o => f1(o.med)).join('、')} インチ。`,
      `図の点は中央値。両端の階級は「未満」「以上」だけで値が分からないので、平均値は計算できず、中央値が使いやすい。赤の線は 928 人に引いた最小二乗法の直線で、傾き ${f2(s.b)}。両親が 1 インチ高くても、子は約 ${f2(s.b)} インチしか高くない（青の破線は、両親と子が同じ身長の線）。`,
      `赤の線で約 ${f1(a + 71.5 * s.b)} インチ。71.5 インチの両親の子 ${wa(naka)} 人は、${f1(K.KO[naka.findIndex(v => v)])} インチから ${hashi(K.KO, 13)}まで散らばるので、1 人については 5 インチほど外れることがある。`],
    chui: ['平均より高い両親の子は、両親より平均に近い側に集まる。ゴルトンはこれを regression と呼び、回帰直線という言葉の元になった。', `逆に、子の身長で組を作って両親を見ても、両親のほうが平均に近い側に来る（傾き ${f2(K.katamuki('k', 1, 0))}）。代を重ねると身長がそろっていく、という意味ではない。`, '平均値を選んだ生徒には、両端の人数をどう扱ったかを聞く。9 組は、班で分けると早い。'],
    shutten: 'Francis Galton, “Regression towards Mediocrity in Hereditary Stature”, Journal of the Anthropological Institute 15 (1886), 246–263、表 I。',
  };
};
if (typeof module !== 'undefined') module.exports = Mondai;
