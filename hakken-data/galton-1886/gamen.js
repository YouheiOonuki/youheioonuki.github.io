{
const $ = i => document.getElementById(i), K = Keisan, svg = $('s'), NS = 'http://www.w3.org/2000/svg';
const KOUKAI_URL = document.querySelector('link[rel=canonical]').href;
const f1 = n => n.toFixed(1), cm = v => (v * K.CM).toFixed(1), fugo = (v, k) => (Math.abs(v) < .5 * 10 ** -k ? '' : v < 0 ? '−' : '+') + Math.abs(v).toFixed(k);
const NA = { o: '両親の平均身長', k: '子の身長' }, MI = { o: '両親', k: '子' }, yoko = d => NA[d], tate = d => NA[K.gyaku(d)];
let S = K.fromHash(location.hash), W = 0, H = 0;

// 図の中の位置は 0〜1。横も縦も同じ目盛りなので、「同じ身長」の点線はいつも左下から右上への対角線
const CHU = 68.2, HABA = 7.4, ZH = 3.15, wariai = (d, v, z) => z ? (K.z(d, v) + ZH) / ZH / 2 : (v - CHU + HABA) / HABA / 2;
const MARU = K.HYO.flatMap((r, i) => r.map((n, j) => ({ i, j, n }))).filter(o => o.n).sort((a, b) => b.n - a.n);
svg.innerHTML = '<g id="ue"></g><g id="shita"></g><g id="ob"></g><g id="hy"></g><g id="te"></g><g id="ak"></g><g class="fo o" id="fo"><rect height="28"/><text x="10" y="20"></text></g><g class="fo" id="fk"><rect height="28"/><text x="10" y="20"></text></g>';
MARU.forEach(o => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'ma'); o.e = c; $('te').append(c); });

const waku = () => { const na = W < 600; return { na, x0: na ? 46 : 60, x1: W - (na ? 14 : 24), y0: H - 68, y1: 78 }; };
// 1 コマを描く。u: 向き（0 = 親から子、1 = 子から親。間は、点線を軸に裏返る途中）、z: 標準偏差のそろえ（0〜1）、a: 点線から回帰直線までの開き（0〜1）
function kaku(u, z, a, T) {
  const { na, x0, x1, y0, y1 } = waku(), w = x1 - x0, h = y0 - y1, X = p => x0 + p * w, Y = p => y0 - p * h, L = (c, ax, ay, bx, by) => `<line class="${c}" x1="${f1(X(ax))}" y1="${f1(Y(ay))}" x2="${f1(X(bx))}" y2="${f1(Y(by))}"/>`;
  const maze = (d, v) => wariai(d, v, 0) * (1 - z) + wariai(d, v, 1) * z, r48 = Math.min(w, h) / HABA / 2 * .47, RR = n => Math.max(1.3, r48 * Math.sqrt(n / 48));
  const g = K.kumi(T.d, T.h), de = g.filter(o => o.deru), t = K.gyaku(T.d), e = T.p < 0 ? null : de[T.p], l = K.sen(T.d, T.h);
  // 目盛り
  let s = '';
  const me = z < .5 ? [160, 170, 180, 190].map(v => [wariai('o', v / K.CM, 0), v]) : [-3, -2, -1, 0, 1, 2, 3].map(v => [(v + ZH) / ZH / 2, v ? fugo(v, 0) : '平均']), usu = z > 0 && z < 1 ? ` opacity="${Math.abs(z - .5) * 2}"` : '';
  s += `<g${usu}>` + me.map(([p, n]) => `<line class="jk" x1="${f1(X(p))}" x2="${f1(X(p))}" y1="${y0}" y2="${y0 + 6}"/><text class="u" x="${f1(X(p))}" y="${y0 + 23}" text-anchor="middle">${n}</text><line class="jk" x1="${x0 - 6}" x2="${x0}" y1="${f1(Y(p))}" y2="${f1(Y(p))}"/><text class="u" x="${x0 - 10}" y="${f1(Y(p) + 5.5)}" text-anchor="end">${n}</text>`).join('') + '</g>';
  $('shita').innerHTML = s + `<path class="jk" fill="none" d="M${x0} ${y1}V${y0}H${x1}"/>`;
  // 階級の区切りと、選んだ組の帯
  const op = a < 1 ? ` opacity="${a.toFixed(2)}"` : '';
  $('ob').innerHTML = `<g${op}>` + (e ? `<rect class="ob" x="${f1(X(maze(T.d, e.a)))}" width="${f1(X(maze(T.d, e.b)) - X(maze(T.d, e.a)))}" y="${y1}" height="${h}"/>` : '') + g.slice(1).map(o => { const p = maze(T.d, o.a); return L('ks', p, 0, p, 1); }).join('') + '</g>';
  // 縦の軸の人の平均
  const mt = maze(t, K.TOKEI[t].m);
  $('hy').innerHTML = `<g${op}>${L('hk2', 0, mt, 1, mt)}<text x="${x1 - 2}" y="${f1(Y(mt) + 19)}" text-anchor="end">${z > .5 ? '' : na ? '平均' : `平均 ${cm(K.TOKEI[t].m)} cm`}</text></g>`;
  // 人数の丸。u が 0→1 の間、点線を軸に板のように裏返る
  for (const o of MARU) { const p = maze('o', K.OYA[o.i]), q = maze('k', K.KO[o.j]), x = p + (q - p) * u, y = q + (p - q) * u; o.e.setAttribute('cx', f1(X(x))); o.e.setAttribute('cy', f1(Y(y))); o.e.setAttribute('r', RR(o.n).toFixed(2)); o.e.setAttribute('class', e && a > .5 && e.ix.includes(T.d === 'o' ? o.i : o.j) ? 'ma er' : 'ma'); }
  // 点線（同じ身長）、回帰直線、組の中央値
  const A = maze(T.d, g[0].x), B = maze(T.d, g.at(-1).x), se = v => maze(t, l.my + l.b * (v - l.mx)), hi = (p, q) => p + a * (q - p), ya = hi(A, se(g[0].x)), yb = hi(B, se(g.at(-1).x)), ko = (A * (yb - B) - B * (ya - A)) / ((yb - B) - (ya - A));   // ko は、点線と交わる所
  let k = a > .02 ? `<path class="ku2" d="M${f1(X(A))} ${f1(Y(A))}L${f1(X(ko))} ${f1(Y(ko))}L${f1(X(A))} ${f1(Y(ya))}ZM${f1(X(B))} ${f1(Y(B))}L${f1(X(ko))} ${f1(Y(ko))}L${f1(X(B))} ${f1(Y(yb))}Z"/>` : '';
  k += L('on', 0, 0, 1, 1) + L('ch', A, ya, B, yb);
  const R = na ? 4.5 : 6.5;
  de.forEach(o => { const p = maze(T.d, o.x), q = hi(p, maze(t, o.med)), x = X(p), ys = Y(p), ye = Y(q), n = Math.sign(ye - ys), nn = Math.abs(ye - ys), b = na ? 4 : 5.5;
    if (nn > R) k += `<line class="ya" x1="${f1(x)}" x2="${f1(x)}" y1="${f1(ys)}" y2="${f1(ye - n * R)}"/>`; if (nn > R + b * 2.2) k += `<path class="yh" d="M${f1(x)} ${f1(ye - n * R)}l${-b} ${f1(-n * b * 1.7)}h${b * 2}Z"/>`;
    k += `<circle class="md" cx="${f1(x)}" cy="${f1(ye)}" r="${R}"/>`; });
  $('ak').innerHTML = k;
  // 軸の名前。横の軸の名前（右下）と縦の軸の名前（左上）も入れ替わる。真ん中で重ならないように、左右に分かれてすれ違う
  const fuda = (i, d, u) => { const e = $(i), tx = e.lastChild; tx.textContent = `${NA[d]}（${z < .5 ? 'cm' : '標準偏差'}）`; const n = tx.getComputedTextLength() + 20; e.firstChild.setAttribute('width', f1(n)); const xs = x1 - n, so = Math.sin(Math.PI * u) * (d === 'o' ? 1 : -1), ys = y0 + 34, xt = na ? 12 : 20, yt = 40; e.setAttribute('transform', `translate(${f1(xs + (xt - xs) * u + so * w * .14)},${f1(ys + (yt - ys) * u - so * h * .14)})`); };
  fuda('fo', 'o', u); fuda('fk', 'k', 1 - u);
}
function hanrei() {   // 図のいちばん上の 1 行。線と丸の見本
  const { na } = waku(), F = na ? 15 : 16, y = 24; let x = na ? 12 : 20, s = '';
  const t = (n, h) => { s += `<text x="${f1(x + h)}" y="${y}">${n}</text>`; x += h + n.length * F + (W < 350 ? 7 : na ? 11 : 26); };
  if (na) { if (W >= 350) { s += `<circle class="ma" cx="${x + 5}" cy="${y - 5}" r="5"/>`; t('人数', 14); } }
  else { const { x0, x1, y0, y1 } = waku(), r = Math.min(x1 - x0, y0 - y1) / HABA / 2 * .47; for (const n of [1, 10, 40]) { const q = r * Math.sqrt(n / 48); s += `<circle class="ma" cx="${f1(x + q)}" cy="${y - 6}" r="${f1(q)}"/><text x="${f1(x + 2 * q + 5)}" y="${y}">${n}${n === 40 ? ' 人' : ''}</text>`; x += 2 * q + 5 + (n === 40 ? 44 : n === 1 ? 20 : 30); } x += 20; }
  s += `<circle class="md" cx="${f1(x + 6)}" cy="${y - 6}" r="${na ? 4.5 : 6.5}"/>`; t('組の中央値', 15);
  s += `<line class="ch" x1="${f1(x + 2)}" x2="${f1(x + 20)}" y1="${y - 6}" y2="${y - 6}"/>`; t('回帰直線', 26);
  s += `<line class="on" x1="${f1(x)}" x2="${f1(x + 21)}" y1="${y - 6}" y2="${y - 6}"/>`; t(S.z ? '傾き 1' : '同じ身長', 25);
  $('ue').innerHTML = s;
}
// 向きを替える: 直線が点線に戻る → 丸と軸の名前が点線を軸に裏返る → 直線が開く。幅だけなら戻って開く。標準偏差は、そのまま滑る
let ugoki = 0, ima = null;
const yuru = x => x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2, seishi = T => ({ u: T.d === 'o' ? 0 : 1, z: T.z });
function egaku(mae) {
  cancelAnimationFrame(ugoki); ugoki = 0; if (W < 200) return;   // 幅がまだ決まっていない時は描かない（決まると ResizeObserver が描く）
  hanrei(); const T = { ...S }, b = seishi(T); ima = T;
  const ku = mae && (mae.d !== T.d || mae.h !== T.h), su = mae && mae.z !== T.z;
  if (!(ku || su) || matchMedia('(prefers-reduced-motion:reduce)').matches) return kaku(b.u, b.z, 1, T);
  const a = seishi(mae), D = mae.d !== T.d ? [350, 1000, 700] : ku ? [250, 0, 450] : [0, 800, 0], [t1, t2, t3] = D; let t0;
  const koma = t => { t0 ??= t; t -= t0; if (t >= t1 + t2 + t3) { ugoki = 0; return kaku(b.u, b.z, 1, T); }
    if (t < t1) kaku(a.u, a.z, 1 - yuru(t / t1), mae); else if (t < t1 + t2) { const k = (1 - Math.cos((t - t1) / t2 * Math.PI)) / 2; kaku(a.u + (b.u - a.u) * k, a.z + (b.z - a.z) * k, su && !ku ? 1 : 0, T); } else kaku(b.u, b.z, yuru((t - t1 - t2) / t3), T);
    ugoki = requestAnimationFrame(koma); };
  ugoki = requestAnimationFrame(koma);
}
function hyoji(mae) {
  const o = (i, s) => { $(i).textContent = s; }, { d, z, h } = S, t = K.gyaku(d), g = K.erabu(S), e = g[S.p], b = K.katamuki(d, h, z);
  $('do').checked = d === 'o'; $('dk').checked = d === 'k'; $('sd').checked = !!z; for (const n of [1, 2, 3]) $('h' + n).checked = h === n;
  for (const m of 'ok') { o('v' + m, K.katamuki(m, h, z).toFixed(z ? 2 : 3)); $('g' + m).className = m === d ? 'im' : ''; } o('wo', z ? '—' : '2/3'); o('wk', z ? '—' : '1/3');
  o('yn', z ? `${MI[d]}が 1 標準偏差高い組は、\n${MI[t]}が平均 ${b.toFixed(2)} 標準偏差高い` : `${MI[d]}が 10 cm 高い組は、\n${MI[t]}が平均 ${(b * 10).toFixed(1)} cm 高い`);
  $('kn').className = e ? 'su' : 'su an'; const inch = v => `${cm(v)} cm（${f1(v)} インチ）`;
  o('kn', e ? `${MI[d]} ${cm(e.x)} cm の組` : '図の列を押すと組の値が出ます'); $('mo').disabled = S.p === 0; $('tg').disabled = S.p === g.length - 1;
  o('k1', NA[d]); o('k2', `${MI[t]}の中央値`); o('k3', `${MI[d]}との差`);
  const s = e && (z ? [K.z(d, e.x), K.z(t, e.med)].map(v => +v.toFixed(2)) : [+cm(e.x), +cm(e.med)]);
  o('r1', e ? z ? `平均 ${fugo(s[0], 2)} 標準偏差` : inch(e.x) : '—'); o('r2', e ? z ? `平均 ${fugo(s[1], 2)} 標準偏差` : inch(e.med) : '—'); o('r3', e ? z ? `${fugo(s[1] - s[0], 2)} 標準偏差` : `${fugo(s[1] - s[0], 1)} cm` : '—'); $('r3').className = e ? '' : 'an'; o('r4', e ? `${e.n} 人` : '—');
  svg.setAttribute('aria-label', `横の軸が${yoko(d)}、縦の軸が${tate(d)}の散布図。928 人。直線の傾き ${b.toFixed(z ? 2 : 3)}。組の中央値は、` + g.map(o => z ? `${yoko(d)} ${fugo(K.z(d, o.x), 2)} で ${fugo(K.z(t, o.med), 2)}` : `${yoko(d)} ${cm(o.x)} cm で ${cm(o.med)} cm`).join('、'));
  egaku(mae);
}
$('hh').innerHTML = [1, 2, 3].map(h => `<tr><th scope="row">${h} インチ</th><td>${K.katamuki('o', h, 0).toFixed(3)}</td><td>${K.katamuki('k', h, 0).toFixed(3)}</td></tr>`).join('');
const yomu = t => { $('yo').textContent = t; };
function kimeru(o) {
  const mae = S; S = { ...S, ...o }; if (!('p' in o) && (S.d !== mae.d || S.h !== mae.h)) S.p = K.utsusu(mae, S); const h = K.toHash(S);
  if (h !== location.hash.replace(/^#/, '')) { $('li').hidden = true; try { history.pushState(null, '', h ? '#' + h : location.pathname + location.search); } catch { location.hash = h; } }
  hyoji(ima); yomu('p' in o && S.p >= 0 ? ['kn', 'k2', 'r2', 'k3', 'r3', 'r4'].map(i => $(i).textContent).join('、') : `傾き ${$('v' + S.d).textContent}。${$('yn').textContent}`);
  window.yzUsed?.();
}
const modosu = () => { $('li').hidden = true; S = K.fromHash(location.hash); hyoji(ima); };
addEventListener('popstate', modosu); addEventListener('hashchange', () => { if (location.hash.replace(/^#/, '') !== K.toHash(S)) modosu(); });
$('do').onchange = () => kimeru({ d: 'o' }); $('dk').onchange = () => kimeru({ d: 'k' }); $('sd').onchange = () => kimeru({ z: +$('sd').checked }); for (const n of [1, 2, 3]) $('h' + n).onchange = () => kimeru({ h: n });
const okuru = n => { const m = K.erabu(S).length; kimeru({ p: S.p < 0 ? (n > 0 ? 0 : m - 1) : Math.max(0, Math.min(m - 1, S.p + n)) }); };
$('mo').onclick = () => okuru(-1); $('tg').onclick = () => okuru(1);
svg.onclick = e => { const { x0, x1 } = waku(), q = (e.clientX - svg.getBoundingClientRect().left - x0) / (x1 - x0), p = K.erabu(S).findIndex(g => q >= wariai(S.d, g.a, S.z) && q < wariai(S.d, g.b, S.z)); kimeru({ p: p === S.p ? -1 : p }); };
$('re').onclick = () => kimeru(K.HAJIME());
$('co').onclick = async () => {
  const h = K.toHash(S), u = KOUKAI_URL + (h ? '#' + h : ''), b = $('co');
  b.textContent = 'リンクをコピー'; $('yo').textContent = '';
  try { await navigator.clipboard.writeText(u); b.textContent = $('yo').textContent = 'コピーしました'; setTimeout(() => { b.textContent = 'リンクをコピー'; }, 2000); }
  catch { const i = $('li'); i.hidden = false; i.value = u; i.focus(); i.select(); }
};
const hakaru = () => { const b = $('zu').getBoundingClientRect(); W = b.width; H = b.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); };
hakaru(); hyoji(); let W0 = W, H0 = H; new ResizeObserver(() => { hakaru(); if (W !== W0 || H !== H0) { W0 = W; H0 = H; egaku(); } }).observe($('zu')); document.fonts.ready.then(() => { if (!ugoki) egaku(); });
}
