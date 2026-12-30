// 授業で配る 1 枚の中身（組むのは ../kami.js）。数は keisan.js から取る
const Mondai = (K, { f1, sei, heikin, sen, wari, ten, ore, wa }) => {
  const G = K.GINGA, x = G.map(g => g.r), y = G.map(g => g.v), s = sen(x, y), b0 = K.katamuki(G), to = y.filter((_, i) => x[i] === 2);
  return {
    dai: '銀河の距離と速度（ハッブル、1929 年）',
    mae: 'エドウィン・ハッブルの 1929 年の論文に載る 24 個の銀河。速度の正は遠ざかる向き、負は近づく向き。1 Mpc は約 326 万光年。',
    hyo: wari({ th: ['銀河', '距離（Mpc）', '速度（km/s）'], tr: G.map(g => [g.na + (g.tsusho && `（${g.tsusho}）`), g.r % 1 ? g.r : f1(g.r), sei(g.v)]) }),
    zu: [{ h: 98, x: { a: 0, b: 2.2, o: .2, k: .05, na: '距離（Mpc）', f: f1 }, y: { a: -400, b: 1200, o: 200, k: 50, na: '速度（km/s）', f: sei } }],
    toi: ['24 個の銀河を図に点でかき入れる。距離と速度の間に、どんな関係があるといえるか。', '点の並びに最も合うと思う直線を 1 本引き、傾きを求める。その直線を選んだ理由も書く。', '距離が 1.5 Mpc の銀河の速度を、直線から見積もる。見積もりは、どのくらい外れる可能性があるか。'],
    kaki: [(X, Y) => ore(X, Y, [[0, s.a], [2.2, s.a + 2.2 * s.b]]) + ore(X, Y, [[0, 0], [2.2, 2.2 * b0]], 'm') + ten(X, Y, G.map(g => [g.r, g.v]))],
    kotae: [`距離が大きい銀河ほど、遠ざかる速度が大きい傾向がある。ただし、近づいている銀河も ${y.filter(v => v < 0).length} 個あり、どれも 0.9 Mpc 以内にある。`,
      `最小二乗法では、傾き ${sei(s.b)} km/s/Mpc（赤の線、切片 ${sei(s.a)}）。原点を通す直線では ${sei(b0)}（青の破線）。「距離が 0 なら速度も 0」と考えるか、点との差の小ささだけで選ぶかで変わる。`,
      `赤の線で約 ${sei(s.a + 1.5 * s.b)} km/s、青の破線で約 ${sei(1.5 * b0)} km/s。2.0 Mpc の ${to.length} 個だけでも ${sei(Math.min(...to))}〜${sei(Math.max(...to))} km/s に散らばるので、300〜500 km/s ほど外れることもある。`],
    chui: [`この関係は、今はハッブルの法則と呼ばれる。論文の傾きは、太陽の運動を補正した ${K.RONBUN.kobetsu} と ${K.RONBUN.group}。`, `今の値は 1 Mpc あたり約 ${sei(K.GENZAI.cmb)}〜${sei(K.GENZAI.sn)} km/s。当時の距離は、実際より短く見積もられていた。`],
    shutten: 'Edwin Hubble, “A Relation between Distance and Radial Velocity among Extra-Galactic Nebulae”, PNAS 15 (1929), 168–173、表 1。距離は当時の値で、現在の測定値とは異なる。',
  };
};
if (typeof module !== 'undefined') module.exports = Mondai;
