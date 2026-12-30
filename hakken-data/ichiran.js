{
const f = n => n.toFixed(1), $ = s => document.querySelector(s), L = (c, x1, y1, x2, y2) => `<line class="${c}" x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}"/>`, T = (x, y, s, a = 'start', c = '') => `<text class="${c}" x="${f(x)}" y="${f(y)}" text-anchor="${a}">${s}</text>`;
const P = (c, x, y, r) => `<circle class="${c}" cx="${f(x)}" cy="${f(y)}" r="${r}"/>`;
const ZU = {
  // 月ごとの死亡率。1841-12 は表に数が無いので切る
  'semmelweis'(W, H) { const x0 = 48, x1 = W - 6, y0 = H - 22, X = i => x0 + i / 99 * (x1 - x0), Y = v => y0 - v / 33 * (y0 - 4); let h = '', d = '', t = 'M', p = '';
    for (const v of [0, 10, 20, 30]) h += L(v ? 'me' : 'jk', x0, Y(v), x1, Y(v)) + (v % 20 === 10 && v < 30 ? '' : T(x0 - 6, Y(v) + 5, v + (v === 30 ? '%' : ''), 'end', 'su'));
    for (let y = 0; y < 9; y++) { h += L('jk', X(y * 12), y0, X(y * 12), y0 + 5); if (y < 8 && (W > 480 || y % 2 === 0)) h += T(X(y * 12 + 6), y0 + 19, 1841 + y, 'middle', 'su'); }
    TSUKI.forEach((m, i) => { if (!m) { t = 'M'; return; } const v = 100 * m[1] / m[0]; d += t + f(X(i + .5)) + ' ' + f(Y(v)); t = 'L'; p += P('tn', X(i + .5), Y(v), W > 480 ? 2.2 : 1.6); });
    return h + `<path class="or" d="${d}"/>` + p; },
  // 年あたり、兵 1,000 人に対する死者。左は棒、右は同じ数を面積に取った扇形
  'nightingale'(W, H) { const R = (r, k) => r[k] * 12000 / r[0], na = W < 560, r = na ? 52 : 62, fw = na ? 2 * r + 4 : 4 * r + 34, x0 = 58, x1 = W - fw - (na ? 14 : 30), y0 = H - 22, m = (x1 - x0) / 24, Y = v => y0 - v / 1200 * (y0 - 24), MX = Math.max(...HEI.map(d => R(d, 1))); let h = T(0, 13, W < 340 ? '死者（千人あたり年率）' : '死者（兵 1,000 人あたり、年率）');
    for (const v of [0, 500, 1000]) h += L(v ? 'me' : 'jk', x0, Y(v), x1, Y(v)) + T(x0 - 6, Y(v) + 5, v.toLocaleString('en-US'), 'end', 'su');
    HEI.forEach((d, i) => { let u = 0; [['z', 1], ['w', 2], ['o', 3]].forEach(([c, k]) => { const v = R(d, k); if (v) h += `<rect class="${c}" x="${f(x0 + i * m + .75)}" width="${f(m - 1.5)}" y="${f(Y(u + v))}" height="${(Y(u) - Y(u + v)).toFixed(2)}"/>`; u += v; }); });
    [[0, 9], [9, 21], [21, 24]].forEach(([a, b], k) => { h += L('jk', x0 + a * m, y0, x0 + a * m, y0 + 5) + (k < 2 ? T(x0 + (a + b) / 2 * m, y0 + 19, k && m < 7 ? '55' : 1854 + k, 'middle', 'su') : T(na ? x1 + 6 : x0 + 22.5 * m, y0 + 19, m < 9 ? '56' : 1856, na ? 'end' : 'middle', 'su')); });
    [['z', '感染症など'], ['w', '負傷'], ['o', 'その他']].forEach(([c, n], i) => { const x = na ? W - 2 * r + 14 : x1 - 78, y = (na ? 7 : 30) + i * 19; h += `<rect class="${c}" x="${f(x - 15)}" y="${y - 5}" width="10" height="10"/>` + T(x, y + 5, n, 'start', 'fz'); });
    for (let k = 0; k < (na ? 1 : 2); k++) { const cx = na ? W - r - 2 : W - fw + r + k * (2 * r + 30), cy = H - (na ? 43 : 23) - r;
      h += `<circle class="me" cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"/>` + T(na ? W : cx, H - (na ? 23 : 3), k ? '1855 年 4 月〜' : '1854 年 4 月〜', na ? 'end' : 'middle');
      for (let i = 0; i < 12; i++) { const d = HEI[k * 12 + i], a = (180 + i * 30) * Math.PI / 180, b = a + Math.PI / 6; [['z', 1], ['w', 2], ['o', 3]].map(([c, j]) => [c, r * Math.sqrt(R(d, j) / MX)]).sort((p, q) => q[1] - p[1]).forEach(([c, q]) => { if (q > 0) h += `<path class="${c}" d="M${f(cx)} ${f(cy)}L${f(cx + q * Math.sin(a))} ${f(cy - q * Math.cos(a))}A${f(q)} ${f(q)} 0 0 1 ${f(cx + q * Math.sin(b))} ${f(cy - q * Math.cos(b))}Z"/>`; }); } }
    return h; },
  // 他家受粉と自家受粉の草丈。線は同じ鉢の組、太い線は自家が高い組
  'darwin-1876'(W, H) { const na = W < 480, x0 = 78, x1 = Math.min(W - 12, 640), y0 = H - 24, ya = 46, yb = y0 - 28, R = na ? 3.6 : 4.6, X = v => x0 + (v - 11) / 13.5 * (x1 - x0), he = k => TOU.reduce((s, r) => s + r[k], 0) / TOU.length; let h = L('jk', x0, y0, x1, y0) + T(0, ya + 5, '他家受粉', 'start', 'fz') + T(0, yb + 5, '自家受粉', 'start', 'fz') + T(0, 13, '草丈（インチ）') + T(X(he(0)), 24, '平均', 'middle', 'aj');
    for (const v of [12, 15, 18, 21, 24]) h += L('jk', X(v), y0, X(v), y0 + 5) + T(X(v), y0 + 20, v, 'middle', 'su');
    const narabe = (k, y, g) => { const ok = []; return TOU.map(r => { const x = X(r[k]); let c = y; while (ok.some(o => Math.hypot(o[0] - x, o[1] - c) < R * 2.1)) c += g; ok.push([x, c]); return [x, c]; }); }, A = narabe(0, ya, -1), B = narabe(1, yb, 1);
    TOU.forEach(([t, j], i) => { h += L(t < j ? 'y1' : 'ku1', A[i][0], A[i][1], B[i][0], B[i][1]); }); TOU.forEach((_, i) => { h += P('tn', ...A[i], R) + P('t0', ...B[i], R - .6); });
    return h + [[he(0), ya], [he(1), yb]].map(([v, y]) => L('ks1', X(v), y - 13, X(v), y + 13)).join(''); },
  // 光の速さの測定 100 回。測定した順
  'michelson-1879'(W, H) { const na = W < 480, x0 = 80, x1 = W - 8, y0 = H - 24, X = i => x0 + (i + .5) / 100 * (x1 - x0), Y = v => y0 - (v - 299600) / 500 * (y0 - 24), IMA = 299712; let h = T(0, 13, '光の速さ（km/s）');
    for (const v of [299600, 299800, 299900, 300000]) h += L(v === 299600 ? 'jk' : 'me', x0, Y(v), x1, Y(v)) + T(x0 - 6, Y(v) + 5, v.toLocaleString('en-US'), 'end', 'su');
    for (const n of [1, 20, 40, 60, 80, 100]) h += L('jk', X(n - 1), y0, X(n - 1), y0 + 5) + (na && n === 80 ? '' : T(n === 100 ? x1 : X(n - 1), y0 + 20, n + (n === 100 ? ' 回' : ''), n === 100 ? 'end' : 'middle', 'su'));
    HIKARI.forEach((v, i) => { h += P('nz', X(i), Y(v), na ? 2.4 : 3.2); });
    return h + L('im', x0, Y(IMA), x1, Y(IMA)) + T(x0 - 6, Y(IMA) + 5, '299,712', 'end', 'su jj') + T(x1, Y(IMA) + 18, na ? '現在の値' : '現在の値（空気中に換算）', 'end', 'jj'); },
  // 両親と子の身長。丸の面積が人数。階級の真ん中に置き、両端は 1 インチ外
  'galton-1886'(W, H) { const na = W < 480, x0 = 44, x1 = Math.min(W - 10, 640), y0 = H - 24, A = 150, B = 192, X = v => x0 + (v - A) / (B - A) * (x1 - x0), Y = v => y0 - (v - A) / (B - A) * (y0 - 22), R = (Y(0) - Y(2.54)) * .56; let h = T(0, 13, '子の身長（cm）') + L('jk', x0, y0, x1, y0) + L('jk', x0, 22, x0, y0);
    for (const v of [160, 170, 180, 190]) h += L('jk', x0 - 5, Y(v), x0, Y(v)) + T(x0 - 9, Y(v) + 5, v, 'end', 'su') + L('jk', X(v), y0, X(v), y0 + 5) + T(X(v), y0 + 20, v, 'middle', 'su');
    SHIN.forEach((r, i) => r.forEach((n, j) => { if (n) h += P('nz', X((63.5 + i) * 2.54), Y((61.2 + j) * 2.54), Math.max(1, R * Math.sqrt(n / 48)).toFixed(1)); }));
    return h + L('y2', X(A), Y(A), X(B), Y(B)) + T(X(150) + 8, Y(163), '同じ身長', 'start', 'fz') + T(x1, y0 - 5, '両親の平均身長（cm）', 'end'); },
  // 干渉縞の移動。昼の 3 日の平均。1 目盛り = 縞の間隔の 0.02。点線は、エーテルの中を動く時の予想の波（幅 0.4）
  'michelson-morley-1887'(W, H) { const x0 = 48, x1 = Math.min(W - 14, 640), y0 = H - 24, X = i => x0 + i / 16 * (x1 - x0), Y = v => (y0 + 24) / 2 - v / .5 * (y0 - 24), v = MORLEY[0].map((_, i) => MORLEY.reduce((s, r) => s + r[i], 0) / 3 * .02), m = v.reduce((s, a) => s + a, 0) / 17; let h = T(0, 13, '縞の移動（縞の間隔 = 1）') + L('jk', x0, y0, x1, y0), d = '';
    for (const a of [-.2, 0, .2]) h += L('me', x0, Y(a), x1, Y(a)) + T(x0 - 7, Y(a) + 5, String(a).replace('-', '−'), 'end', 'su');
    for (let a = 0; a <= 360; a += 90) h += L('jk', X(a / 22.5), y0, X(a / 22.5), y0 + 5) + T(a === 360 ? x1 + 12 : X(a / 22.5), y0 + 20, a + '°', a === 360 ? 'end' : 'middle', 'su');
    for (let i = 0; i <= 16; i += .25) d += (i ? 'L' : 'M') + f(X(i)) + ' ' + f(Y(.2 * Math.sin(Math.PI * i / 4)));
    return h + `<path class="im" fill="none" d="${d}"/><path class="or" d="${v.map((a, i) => (i ? 'L' : 'M') + f(X(i)) + ' ' + f(Y(a - m))).join('')}"/>` + v.map((a, i) => P('tn', X(i), Y(a - m), 3.4)).join('') + T(X(10) + 14, Y(.2) - 6, '予想', 'start', 'jj') + T(X(5.2), Y(.1) - 2, '測定', 'start', 'fz'); },
  // 変光星 25 個。黒は明るい時、白は暗い時の等級。横は周期の対数
  'leavitt-1912'(W, H) { const x0 = 48, x1 = Math.min(W - 14, 640), y0 = H - 24, X = p => x0 + Math.log10(p) / 2.2 * (x1 - x0), Y = v => 24 + (v - 10.8) / 5.9 * (y0 - 24), R = W < 480 ? 3.2 : 4; let h = T(0, 13, '等級（上ほど明るい）') + L('jk', x0, y0, x1, y0);
    for (const v of [12, 14, 16]) h += L('me', x0, Y(v), x1, Y(v)) + T(x0 - 7, Y(v) + 5, v, 'end', 'su');
    for (const p of [1, 3, 10, 30, 100]) h += L('jk', X(p), y0, X(p), y0 + 5) + T(X(p), y0 + 20, p + (p === 100 ? ' 日' : ''), 'middle', 'su');
    HENKO.forEach(([a, k, p]) => { h += P('tn', X(p), Y(a), R) + P('t0', X(p), Y(k), R - .4); });
    return h + T(x1, y0 - 9, '周期', 'end') + T(X(26), Y(11.6), '明るい時', 'end', 'fz') + T(X(38), Y(14.9), '暗い時', 'start', 'fz'); },
  // 太陽の縁での光の曲がり（秒角）
  'nisshoku-1919'(W, H) { const na = W < 480, x0 = na ? 90 : 178, x1 = W - 14, y0 = H - 22, ue = 24, X = v => x0 + v / 2.5 * (x1 - x0), g = (y0 - ue) / 3; let h = L('jk', x0, y0, x1, y0);
    for (const v of [0, 1, 2]) h += L('jk', X(v), y0, X(v), y0 + 5) + T(X(v), y0 + 19, v + '″', 'middle', 'su');
    h += L('y2', X(.87), ue - 2, X(.87), y0) + L('y1', X(1.75), ue - 2, X(1.75), y0) + T(X(.87) - (W < 320 ? 8 : 0), 14, na ? 'ニュートン' : 'ニュートンの重力', 'middle', 'fz') + T(X(1.75) + (W < 320 ? 6 : 0), 14, W < 320 ? '相対論' : '一般相対論', 'middle', 'fz');
    h += T(X(1.5), y0 + 19, '秒角', 'middle'); KAN.forEach(([n, s, v, e, t], i) => { const y = ue + g * (i + .5); const g2 = na ? s.split('|') : [n]; g2.forEach((w, j) => { h += T(x0 - 12, y + 5 + (j - (g2.length - 1) / 2) * 17, w, 'end', 'fz'); }); if (i) h += L('me', 0, ue + g * i, x1, ue + g * i); if (e) h += L('kg', X(v - e), y, X(v + e), y); const ok = []; [...t].sort((a, b) => a - b).forEach(u => { const q = na ? 3 : 4, x = X(u), c = [0, -1, 1, -2, 2].map(j => y + j * q * 2.2).find(z => ok.every(o => Math.hypot(o[0] - x, o[1] - z) >= q * 2)) ?? y; ok.push([x, c]); h += P('kt', x, c, q); }); h += L('kn', X(v), y - 11, X(v), y + 11); });
    return h; },
  // 24 個の銀河
  'hubble-1929'(W, H) { const x0 = 62, x1 = Math.min(W - 24, 640), y0 = H - 24, X = v => x0 + v / 2.15 * (x1 - x0), Y = v => y0 - (v + 300) / 1450 * (y0 - 6); let h = '';
    for (const v of [0, 500, 1000]) h += L('me', x0, Y(v), x1, Y(v)) + T(x0 - 7, Y(v) + 5, v.toLocaleString('en-US'), 'end', 'su');
    h += L('jk', x0, y0, x1, y0) + L('jk', x0, 6, x0, y0) + T(x0 + 8, 15, '速度（km/s）'); for (const v of [0, 1, 2]) h += L('jk', X(v), y0, X(v), y0 + 5) + T(X(v), y0 + 20, v, 'middle', 'su'); h += T(x1, y0 - 9, '距離（百万パーセク）', 'end');
    GIN.forEach(([r, v]) => { h += P('tn', X(r), Y(v), 4); }); return h; },
  // マウナロアの二酸化炭素濃度。月ごとの値
  'keeling-1958'(W, H) { const x0 = 48, x1 = W - 8, y0 = H - 24, X = t => x0 + (t - 1958) / 69 * (x1 - x0), Y = v => y0 - (v - 300) / 135 * (y0 - 20); let h = T(0, 13, '二酸化炭素（ppm）') + L('jk', x0, y0, x1, y0);
    for (const v of [320, 360, 400]) h += L('me', x0, Y(v), x1, Y(v)) + T(x0 - 7, Y(v) + 5, v, 'end', 'su');
    for (const n of [1960, 1980, 2000, 2020]) h += L('jk', X(n), y0, X(n), y0 + 5) + T(X(n), y0 + 20, n, 'middle', 'su');
    return h + `<path class="or" d="${TAN.map((v, i) => (i ? 'L' : 'M') + f(X(1958 + (i + 2.5) / 12)) + ' ' + f(Y(v))).join('')}"/>`; },
  // 水道会社別の死者数
  'snow-cholera'(W, H) { const m = W - 92, g = H / 3, b = Math.min(24, g - 27), MX = Math.max(...SUI.map(s => s[2])); return `<defs><pattern id="ha1" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" style="fill:var(--bg)"/><rect width="3.5" height="7" style="fill:var(--ao)"/></pattern></defs>` + [...SUI].sort((p, q) => q[2] - p[2]).map(([c, n, d], i) => T(0, i * g + 13, n, 'start', 'fz') + `<rect class="${c}" x="1" y="${f(i * g + 20)}" width="${f(d / MX * m)}" height="${f(b)}"/>` + T(d / MX * m + 9, i * g + 20 + b / 2 + 5, d.toLocaleString('en-US') + (i ? '' : ' 人'), 'start', 'su')).join(''); },
  // 23 回の打ち上げ。0 件の段は点が多いので広い
  'challenger'(W, H) { const x0 = 48, x1 = Math.min(W - 8, 640), y0 = H - 22, X = v => x0 + (v - 25) / 60 * (x1 - x0), g = (y0 - 20) / 5, Y = n => n ? y0 - (n + 1.5) * g : y0 - g, R = W < 480 ? 3.4 : 4.2, ok = [], xj = X(31); let h = L('jk', x0, y0, x1, y0);
    for (let i = 0; i < 4; i++) h += (i ? L('me', x0, y0 - (i + 1) * g, x1, y0 - (i + 1) * g) : '') + T(x0 - 7, Y(i) + 5, i + ' 件', 'end', 'su');
    for (let v = 30; v <= 80; v += 10) h += L('jk', X(v), y0, X(v), y0 + 5) + T(X(v), y0 + 19, v + (v === 80 ? ' °F' : ''), 'middle', 'su');
    h += L('jh', xj, 4, xj, y0) + T(xj + 7, 14, '1986 年 1 月 28 日 31 °F', 'start', 'jj');
    [...UCHI].sort((a, b) => a[0] - b[0]).forEach(([t, n]) => { const x = X(t), s = 2 * R + 1.8, y = [0, -1, 1, -2, 2].map(k => Y(n) + k * s).find(y => ok.every(o => Math.hypot(o[0] - x, o[1] - y) >= s - .1)) ?? Y(n); ok.push([x, y]); h += P(n ? 'tn' : 't0', x, y, n ? R + .4 : R - .3); }); return h; },
};
const SETSU = { 'semmelweis': '第一産科の 98 か月の死亡率の折れ線', 'snow-cholera': '水道会社別のコレラの死者数の横棒。残りのロンドン 1,422、サザーク・アンド・ヴォクソール社 1,263、ランベス社 98', 'nightingale': '24 か月の死者の率。感染症など・負傷・その他を、棒と、面積に取った扇形で描いた', 'darwin-1876': 'トウモロコシ 15 組の草丈の点。同じ鉢の組を線で結ぶ。平均は、他家受粉 20.19 インチ、自家受粉 17.57 インチ', 'michelson-1879': '測定した順に並べた 100 回の光の速さの点と、空気中に換算した現在の値 299,712 km/s の線', 'galton-1886': '両親の平均身長と子の身長の組み合わせごとの人数の丸。928 人。両親と子が同じ身長の点線', 'michelson-morley-1887': '装置を 1 周させる間の干渉縞の移動の折れ線。昼の 3 日の平均、幅 0.247。予想の波は幅 0.4', 'leavitt-1912': '変光星 25 個の、周期の対数と、明るい時・暗い時の等級の散布図', 'nisshoku-1919': '3 つの観測の値。ソブラル 4 インチ 1.98、プリンシペ 1.61、ソブラル天体写真儀 0.93 秒角', 'hubble-1929': '24 個の銀河の距離と速度の散布図', 'keeling-1958': '1958 年 3 月から 2026 年 11 月までの二酸化炭素濃度の、月ごとの値の折れ線。315.71 ppm から 429.09 ppm', 'challenger': '23 回の打ち上げの継ぎ目の温度と、フィールド継ぎ目の O リングの損傷件数' };
const NEN = { 'semmelweis': [1841, 1849.25], 'snow-cholera': [1854.52, 1854.65], 'nightingale': [1854.25, 1856.25], 'darwin-1876': [1876, 1876], 'michelson-1879': [1879.43, 1879.5], 'galton-1886': [1886, 1886], 'michelson-morley-1887': [1887.52, 1887.53], 'leavitt-1912': [1912, 1912], 'nisshoku-1919': [1919.41, 1919.41], 'hubble-1929': [1929, 1929], 'keeling-1958': [1958.2, 2026.9], 'challenger': [1981.3, 1986.05] };
const KASANARU = ['snow-cholera', 'challenger'];   // ほかの枚の年の中に入る枚。印を横に並べる
function kaku() {
  for (const k in ZU) { const e = $('#' + k + ' .zu'), W = e.clientWidth, H = e.clientHeight; e.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${SETSU[k]}">${ZU[k](W, H)}</svg>`; }
  const m = $('#mo'), b = m.getBoundingClientRect(), W = b.width, H = b.height, yoko = H < 100; m.setAttribute('viewBox', `0 0 ${W} ${H}`); let h = '';
  if (yoko) { const X = y => 4 + (y - 1840) / 190 * (W - 8), y = 30; h += L('jk', X(1840), y, X(2030), y); for (let n = 1840; n <= 2030; n += 10) h += L('jk', X(n), y, X(n), y + (n % 50 ? 5 : 9)); for (const [n, a] of W < 340 ? [[1840, 'start'], [1900, 'middle'], [1960, 'middle'], [2030, 'end']] : [[1840, 'start'], [1870, 'middle'], [1900, 'middle'], [1930, 'middle'], [1960, 'middle'], [1990, 'middle'], [2030, 'end']]) h += T(X(n) + (a === 'start' ? -4 : a === 'end' ? 4 : 0), y + 25, n, a, 'su'); Object.entries(NEN).forEach(([n, [a, z]]) => { h += `<rect class="hb" x="${f(X(a) - (a === z ? 2.5 : 0))}" y="${y - (KASANARU.includes(n) || n === 'michelson-morley-1887' ? 30 : 14)}" width="${f(Math.max(5, X(z) - X(a)))}" height="14"/>`; }); }
  else { const Y = y => 8 + (y - 1840) / 190 * (H - 16), x = 50; h += L('jk', x, Y(1840), x, Y(2030)); for (let n = 1840; n <= 2030; n += 10) { h += L('jk', x - 5, Y(n), x, Y(n)); if (n % 20 === 0 || n === 2030) h += T(x - 10, Y(n) + 5, n, 'end', 'su'); }
    Object.entries(NEN).forEach(([n, [a, z]]) => { const u = document.getElementById(n).offsetTop + .75, sn = n === 'snow-cholera', c = Y(n === 'nightingale' ? 1856 : n === 'keeling-1958' ? 1966 : (a + z) / 2), o = KASANARU.includes(n) ? 14 : 0; h += `<rect class="hb" x="${x + o}" y="${f(Y(a) - (a === z ? 2.5 : 0))}" width="12" height="${f(Math.max(5, Y(z) - Y(a)))}"/><path class="hk" d="M${x + 12 + o} ${f(sn ? Y(a) + 2.5 : c)}H${x + 22 + o / 2}L${W - 14} ${f(u)}H${W}"/>`; }); }
  m.innerHTML = h;
}
kaku(); new ResizeObserver(kaku).observe($('#na')); document.fonts.ready.then(kaku);
}
