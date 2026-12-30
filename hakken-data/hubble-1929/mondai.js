// 授業で配る 1 枚の中身（組むのは ../kami.js）。数は keisan.js から取る
const Mondai = (K, { f1, sei, heikin, sen, han, wari, ten, ore, wa }) => {
  const G = K.GINGA, x = G.map(g => g.r), y = G.map(g => g.v), s = sen(x, y), chika = x.filter(v => v < .9).length, h = han(x, y, chika), g0 = heikin(y) / heikin(x), b0 = K.katamuki(G), to = y.filter((_, i) => x[i] === 2);
  return {
    dai: '銀河の距離と速度（ハッブル、1929 年）',
    mae: 'エドウィン・ハッブルの 1929 年の論文に載る 24 個の銀河。速度の正は遠ざかる向き、負は近づく向き。1 Mpc は約 326 万光年。',
    hyo: wari({ th: ['銀河', '距離（Mpc）', '速度（km/s）'], tr: G.map(g => [g.na + (g.tsusho && `（${g.tsusho}）`), g.r % 1 ? g.r : f1(g.r), sei(g.v)]) }),
    zu: [{ h: 83, x: { a: 0, b: 2.2, o: .2, k: .05, na: '距離（Mpc）', f: f1 }, y: { a: -400, b: 1200, o: 200, k: 50, na: '速度（km/s）', f: sei } }],
    toi: ['24 個の銀河を図に点でかき入れる。距離と速度の間に、どんな関係があるといえるか。', '点の並びに最も合うと思う直線を 1 本引き、傾きを求める。その直線を選んだ理由も書く。', '距離が 1.5 Mpc の銀河の速度を、直線から見積もる。見積もりは、どのくらい外れる可能性があるか。'],
    kaki: [(X, Y) => ore(X, Y, [[0, h.a], [2.2, h.a + 2.2 * h.b]]) + ore(X, Y, [[0, 0], [2.2, 2.2 * g0]], 'm') + ten(X, Y, G.map(g => [g.r, g.v]))],
    gyo: [2, 3, 3],
    kotae: [`距離が大きい銀河ほど、遠ざかる速度が大きい傾向がある。ただし、近づいている銀河も ${y.filter(v => v < 0).length} 個あり、どれも 0.9 Mpc 以内にある。`,
      `例: 距離が 0.9 Mpc 未満の ${chika} 個と 0.9 Mpc 以上の ${x.length - chika} 個の、それぞれの平均の点を通る直線（図の実線）は、傾き ${sei(h.b)} km/s/Mpc。原点と 24 個の平均の点を通る直線（図の破線）は、傾き ${sei(g0)}。「距離が 0 なら速度も 0」と考えるか、点の並びだけで選ぶかで変わる。`,
      `実線で約 ${sei(h.a + 1.5 * h.b)} km/s、破線で約 ${sei(1.5 * g0)} km/s。2.0 Mpc の ${to.length} 個だけでも ${sei(Math.min(...to))}〜${sei(Math.max(...to))} km/s に散らばる。実線から最も離れた銀河は ${sei(h.hazure)} km/s 外れているので、見積もりも、その程度は外れることがある。`],
    hatten: [null, ['数学Ⅰの範囲の外', `最小二乗法では、傾き ${sei(s.b)}、切片 ${sei(s.a)}。原点を通すと、傾き ${sei(b0)}。`], null],
    chui: [`この関係は、今はハッブルの法則と呼ばれる。論文の傾きは、太陽の運動を補正した ${K.RONBUN.kobetsu} と ${K.RONBUN.group}。`, `今の値は 1 Mpc あたり約 ${sei(K.GENZAI.cmb)}〜${sei(K.GENZAI.sn)} km/s。当時の距離は、実際より短く見積もられていた。`],
    shutten: 'Edwin Hubble, “A Relation between Distance and Radial Velocity among Extra-Galactic Nebulae”, PNAS 15 (1929), 168–173、表 1。距離は当時の値で、現在の測定値とは異なる。',
  };
};
if (typeof module !== 'undefined') module.exports = Mondai;
