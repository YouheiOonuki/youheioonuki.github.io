// 授業で配る 1 枚の中身（組むのは ../kami.js）。数は keisan.js から取る。現在の値は先生用にだけ書く
const Mondai = (K, { f1, sei, wari, chuo, wa }) => {
  const v = K.KAI.map(d => d.v - 299000), hi = [...new Set(K.KAI.map(d => d.hi))], z = K.zentai(100, 'a'), o = K.zentai(100, 'o'), hazu = K.HAZURE.map(i => v[i]), kai = [...Array(10).keys()].map(i => v.filter(x => x >= 600 + 50 * i && x < 650 + 50 * i).length);
  return {
    dai: '光の速さの 100 回の測定（マイケルソン、1879 年）',
    mae: '回転する鏡で、空気中の光の速さを測った。表の値は、測定した値（km/s）から 299,000 を引いた数で、850 は 299,850 km/s を表す。1 日ごとに、測った順に並ぶ。',
    hyo: wari({ c: 'fu', th: ['日付', '測定した値 − 299,000（km/s）'], tr: hi.map(h => [h.replace('-', '/'), K.KAI.filter(d => d.hi === h).map(d => d.v - 299000).join(' ')]) }, 9),
    zu: [{ h: 89, x: { a: 600, b: 1100, o: 50, k: 10, na: '測定した値 − 299,000（km/s）' }, y: { a: 0, b: 35, o: 5, k: 1, na: '回数' } }],
    toi: ['階級を「600 以上 650 未満」から 50 km/s ごとに分け、100 回のヒストグラムをかく。測定した値の散らばりに、どんな特徴があるか。', '100 回を代表する値を 1 つ決める。平均値か中央値か、離れた値を除くか除かないかを選び、理由も書く。', '光の速さは、決めた値からどのくらい外れている可能性があるか。100 回の全部に同じだけずれが入っていたら、この表から分かるか。'],
    kaki: [(X, Y) => kai.map((n, i) => n ? `<rect x="${X(600 + 50 * i).toFixed(2)}" y="${Y(n).toFixed(2)}" width="${(X(650) - X(600)).toFixed(2)}" height="${(Y(0) - Y(n)).toFixed(2)}"/><text class="r" x="${X(625 + 50 * i).toFixed(2)}" y="${(Y(n) - 1).toFixed(2)}" text-anchor="middle">${n}</text>` : '').join('')],
    gyo: [2, 3, 3],
    kotae: [`${Math.min(...v)} から ${sei(Math.max(...v))} まで散らばり、800 以上 900 未満に ${kai[4] + kai[5]} 回が集まる。${sei(Math.max(...hazu))}、${[...hazu].sort((p, q) => p - q).slice(0, 2).join('、')} は、ほかから離れている。`,
      `平均値は 299,${f1(z.m - 299000)}、中央値は 299,${sei(chuo(v))} km/s で、ほとんど同じ。離れた ${hazu.length} 回を除くと、平均値は 299,${f1(o.m - 299000)}。離れた値が誤りだという記録は表に無いので、除かないほうが理由を立てやすい。`,
      `1 回の測定は、最も離れた物で平均値から ${sei(Math.max(...v.map(x => Math.abs(x - z.m + 299000))))} km/s 外れている。100 回の平均は、離れた値を除いても ${Math.round(o.m - z.m)} km/s しか変わらず、1 回の値より外れにくい。ただし、全部に同じずれが入っていれば、回数を増やしても、この表だけでは分からない。別の装置や方法の値と比べる必要がある。`],
    hatten: [null, ['数学Ⅰ', `離れた ${hazu.length} 回は、四分位範囲の 1.5 倍より外にある外れ値。`], ['数学 B', `平均の標準誤差は、標準偏差 ${Math.round(K.hensa(v))} ÷ √100 = 約 ${Math.round(z.se)} km/s。`]],
    chui: [`現在の値を空気中に直すと約 ${sei(K.IMA)} km/s で、100 回の平均より ${sei(z.m) && Math.round(z.m) - Math.round(K.IMA)} km/s 低い。散らばりから求めた誤差よりずっと大きいずれが、全部の測定に入っていた。`, '平均値の計算は、階級ごとに集計するか、班で分けると早い。'],
    shutten: 'Albert A. Michelson, Experimental Determination of the Velocity of Light（1880 年）、135〜138 ページ。',
  };
};
if (typeof module !== 'undefined') module.exports = Mondai;
