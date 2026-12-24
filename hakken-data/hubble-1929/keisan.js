// 計算だけ（画面に触らない）。ブラウザでは Keisan、node では require で読む。
(function (root) {
  'use strict';
  // [表1の名前, 通称, 距離(百万パーセク), 速度(km/s), 赤経(度), 赤緯(度), グループ]
  // 距離と速度: Hubble 1929 表1。赤経・赤緯: 2MASS Large Galaxy Atlas（マゼラン雲は NASA のページ）。グループ: 論文に内訳が無く、図1から推定。
  const GINGA = [
    ['小マゼラン雲', '', 0.032, 170, 13.033, -72.857, 0],
    ['大マゼラン雲', '', 0.034, 290, 81.672, -69.186, 0],
    ['NGC 6822', '', 0.214, -130, 296.234, -14.798, 1],
    ['NGC 598', 'M33', 0.263, -70, 23.462, 30.660, 2],
    ['NGC 221', 'M32', 0.275, -185, 10.674, 40.865, 2],
    ['NGC 224', 'M31', 0.275, -220, 10.685, 41.269, 2],
    ['NGC 5457', 'M101', 0.45, 200, 210.802, 54.349, 3],
    ['NGC 4736', 'M94', 0.5, 290, 192.721, 41.120, 4],
    ['NGC 5194', 'M51', 0.5, 270, 202.469, 47.195, 4],
    ['NGC 4449', '', 0.63, 200, 187.046, 44.094, 4],
    ['NGC 4214', '', 0.8, 300, 183.913, 36.327, 4],
    ['NGC 3031', 'M81', 0.9, -30, 148.888, 69.065, 4],
    ['NGC 3627', 'M66', 0.9, 650, 170.062, 12.991, 8],
    ['NGC 4826', 'M64', 0.9, 150, 194.182, 21.683, 8],
    ['NGC 5236', 'M83', 0.9, 500, 204.254, -29.866, 5],
    ['NGC 1068', 'M77', 1.0, 920, 40.670, -0.013, 6],
    ['NGC 5055', 'M63', 1.1, 450, 198.955, 42.029, 7],
    ['NGC 7331', '', 1.1, 500, 339.267, 34.416, 6],
    ['NGC 4258', 'M106', 1.4, 500, 184.740, 47.304, 7],
    ['NGC 4151', '', 1.7, 960, 182.636, 39.406, 7],
    ['NGC 4382', 'M85', 2.0, 500, 186.350, 18.191, 8],
    ['NGC 4472', 'M49', 2.0, 850, 187.445, 8.000, 8],
    ['NGC 4486', 'M87', 2.0, 800, 187.706, 12.391, 8],
    ['NGC 4649', 'M60', 2.0, 1090, 190.917, 11.553, 8],
  ].map(a => ({ na: a[0], tsusho: a[1], r: a[2], v: a[3], ra: a[4], de: a[5], g: a[6] }));
  const GN = 9, N = GINGA.length;
  const RONBUN = { kobetsu: 465, group: 513 };          // 論文 170 ページ
  const GENZAI = { cmb: 67.4, sn: 73.04 };              // Planck 2018 / Riess ほか 2022

  const D = Math.PI / 180;
  const muki = o => [Math.cos(o.ra * D) * Math.cos(o.de * D), Math.sin(o.ra * D) * Math.cos(o.de * D), Math.sin(o.de * D)];
  const U = GINGA.map(muki);
  const heikin = a => a.reduce((s, x) => s + x, 0) / a.length;

  // 連立方程式（部分ピボットの消去法）
  function toku(A, b) {
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
      [M[c], M[p]] = [M[p], M[c]];
      for (let i = 0; i < n; i++) if (i !== c) { const f = M[i][c] / M[c][c]; for (let j = c; j <= n; j++) M[i][j] -= f * M[c][j]; }
    }
    return M.map((r, i) => r[n] / r[i]);
  }
  // v = K r + X cosα cosδ + Y sinα cosδ + Z sinδ の最小二乗。返り: [K, X, Y, Z]
  function taiyo(rs, us, vs) {
    const R = rs.map((r, i) => [r, ...us[i]]);
    const A = [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => R.reduce((s, x) => s + x[i] * x[j], 0)));
    return toku(A, [0, 1, 2, 3].map(i => R.reduce((s, x, k) => s + x[i] * vs[k], 0)));
  }
  const naka = g => GINGA.map((o, i) => i).filter(i => GINGA[i].g === g);
  const uHeikin = I => [0, 1, 2].map(j => heikin(I.map(i => U[i][j])));
  // 太陽の運動の解。除外しても動かさない（1 回に 1 つの事だけが変わるように）
  const KAI = {
    kobetsu: taiyo(GINGA.map(o => o.r), U, GINGA.map(o => o.v)),
    group: (() => { const gs = [...Array(GN).keys()].map(naka); return taiyo(gs.map(I => heikin(I.map(i => GINGA[i].r))), gs.map(uHeikin), gs.map(I => heikin(I.map(i => GINGA[i].v)))); })(),
  };
  const bubun = (kai, u) => kai[1] * u[0] + kai[2] * u[1] + kai[3] * u[2];

  // 銀河 24 個の位置（距離は 1 倍）
  function ten(hosei, group) { const k = group ? KAI.group : KAI.kobetsu; return GINGA.map((o, i) => ({ r: o.r, v: o.v - (hosei ? bubun(k, U[i]) : 0) })); }
  // グループの平均。除外した銀河は平均に入れない。全部除外なら n = 0（位置は全員の平均）
  function groupTen(hosei, jogai) {
    const p = ten(hosei, true);
    return [...Array(GN).keys()].map(g => { const all = naka(g), I = all.filter(i => !jogai.has(i)), J = I.length ? I : all; return { r: heikin(J.map(i => p[i].r)), v: heikin(J.map(i => p[i].v)), n: I.length, all }; });
  }
  // 原点を通る最小二乗の直線の傾き
  function katamuki(ps) { const b = ps.reduce((s, p) => s + p.r * p.r, 0); return b > 0 ? ps.reduce((s, p) => s + p.r * p.v, 0) / b : NaN; }
  function saisho(s) {
    const ps = s.g ? groupTen(s.c, s.x).filter(p => p.n) : ten(s.c, false).filter((_, i) => !s.x.has(i));
    return { K: katamuki(ps) / s.k, n: ps.length };
  }
  // 自分の直線は原点を通る。l = [右の端の距離(1 倍), 右の端の速度, 引いた時の状態(1: 補正あり、2: グループ平均)]
  const jibun = s => s.l ? s.l[1] / s.l[0] / s.k : NaN;
  // 図の軸。横は倍率と一緒に広がる。指数が 1 より小さいので、点は図の上で左へ動かず、右へ寄る
  const YMAX = 1240, YMIN = -420, yoko = k => 2.3 * k ** .94;
  // 受ける直線: 図の上（下）の辺を、左から 1/10 より手前で抜けない
  const yoi = (x, y) => x >= .01 && y / x <= YMAX / .23 && y / x >= YMIN / .23;
  const jotai = s => (s.c ? 1 : 0) + (s.g ? 2 : 0);
  // 最小二乗法を出すか。f: 0 自動（何かを変えたら出す）、1 出す、2 出さない
  const deru = s => s.f === 1 || s.f !== 2 && !!(s.l || s.x.size || s.c || s.g || s.k > 1);

  // 状態と URL の # の行き来。英数字とハイフンだけ（artifact が # に通すのはこの形だけ）
  // l: 直線の右の端（距離は 1 倍での値。1/1000 百万パーセク, km/s。負は m）と、引いた時の状態  x: 除外の 24 ビット（16 進）
  const HAJIME = () => ({ l: null, x: new Set(), c: false, g: false, k: 1, f: 0 });
  const su = n => (n < 0 ? 'm' : '') + Math.abs(Math.round(n));
  function toHash(s) {
    const a = [];
    if (s.l) a.push('l', su(s.l[0] * 1000), su(s.l[1]), su(s.l[2]));
    if (s.x.size) a.push('x', [...s.x].reduce((b, i) => b + 2 ** i, 0).toString(16));
    if (s.c) a.push('c'); if (s.g) a.push('g'); if (s.f) a.push(s.f === 1 ? 'f' : 'n');
    if (s.k !== 1) a.push('k', su(s.k * 10));
    return a.length ? 'h-' + a.join('-') : '';
  }
  function fromHash(h) {
    const s = HAJIME(), a = String(h || '').replace(/^#/, '').split('-');
    if (a.shift() !== 'h') return s;
    const num = t => /^m?\d{1,6}$/.test(t || '') ? (t[0] === 'm' ? -t.slice(1) : +t) : NaN;
    while (a.length) {
      const t = a.shift();
      if (t === 'c' || t === 'g') s[t] = true;
      else if (t === 'f' || t === 'n') s.f = t === 'f' ? 1 : 2;
      else if (t === 'k') { const n = num(a.shift()); if (n >= 10 && n <= 100) s.k = n / 10; }
      else if (t === 'x') { const q = a.shift() || ''; if (/^[0-9a-f]{1,6}$/.test(q)) { const b = parseInt(q, 16); for (let i = 0; i < N; i++) if (b >> i & 1) s.x.add(i); } }
      else if (t === 'l') { const q = a.splice(0, 3).map(num); if (q.length === 3 && q[2] >= 0 && q[2] <= 3 && q[0] <= 2300 && q[1] <= YMAX && q[1] >= YMIN && yoi(q[0] / 1000, q[1])) s.l = [q[0] / 1000, q[1], q[2]]; }
    }
    return s;
  }
  const K = { GINGA, GN, N, RONBUN, GENZAI, KAI, ten, groupTen, katamuki, saisho, jibun, yoko, yoi, jotai, deru, YMAX, YMIN, taiyo, toHash, fromHash, HAJIME, naka };
  if (typeof module === 'object' && module.exports) module.exports = K; else root.Keisan = K;
})(typeof self !== 'undefined' ? self : this);
