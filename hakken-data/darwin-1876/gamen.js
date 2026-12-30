{
const $ = i => document.getElementById(i), K = Keisan, svg = $('s');
const KOUKAI_URL = document.querySelector('link[rel=canonical]').href;
const f1 = n => n.toFixed(1), f2 = n => n.toFixed(2), fugo = v => (v < 0 ? '−' : '+') + Math.abs(v);
const NA = { a: '組にしない', k: '同じ鉢の組', t: '高い順の組' };
const SETSU = {
  a: '他家 15 本の平均と、自家 15 本の平均を比べる。',
  k: '同じ時に芽が出た 2 本を、鉢の両側に植えた組。',
  t: '他家と自家を、それぞれ高い順に並べた組。植えた時の組ではないので、信頼区間としては使えない。' };
let S = K.fromHash(location.hash), W = 0, H = 0;
svg.innerHTML = '<g id="ue"></g><g id="shita"></g><g id="ku"></g><g id="te"></g><g id="sk"></g>';

// 縦の目盛り 1 つで、草丈と差の両方を読む。差の 0 は、自家の平均の高さ
const LO = 8.4, HI = 27.6;
const waku = () => {
  const na = W < 600, y0 = H - (na ? 40 : 44), y1 = na ? 66 : 70, w = W;
  return na ? { na, y0, y1, x0: 34, xt: w * .2, xj: w * .425, xd: w * .56, xa: w * .575, xb: w - 78, xg: w - 67, xr: w - 52, R: 3.6 }
    : { na, y0, y1, x0: 56, xt: w * .165, xj: w * .4, xd: w * .52, xa: w * .535, xb: Math.min(w * .81, w - 122), xg: Math.min(w * .85, w - 94), xr: Math.min(w * .885, w - 66), R: 5.5 };
};
// 高さの近い点が重ならないように、左右へずらす
const chirasu = (v, Y, R) => { const o = [], x = v.map(() => 0); v.map((_, i) => i).sort((a, b) => v[a] - v[b]).forEach(i => {
  for (let k = 0; ; k++) { const q = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * R * .55; if (o.every(j => Math.hypot(x[j] - q, Y(v[i]) - Y(v[j])) > R * 2.1)) { x[i] = q; break; } } o.push(i); }); return x; };
// 1 コマ。A から B へ k（0〜1）だけ進んだ所。組の線は、他家の側を留めて自家の側をつなぎ替える
function kaku(A, B, k) {
  const { na, y0, y1, xt, xj, xa, xb, xg, xr, R } = waku(), Y = v => y0 - (v - LO) / (HI - LO) * (y0 - y1), D = d => Y(K.HJ + d);
  const tx = chirasu(K.TA, Y, R), jx = chirasu(K.JI, Y, R), a = K.kekka(A), b = K.kekka(B), maze = (p, q) => p + (q - p) * k;
  const ka = A === 'a' ? 0 : 1, kb = B === 'a' ? 0 : 1, op = maze(ka, kb), ia = K.aite(A === 'a' ? B : A), ib = K.aite(B === 'a' ? A : B), ba = xb - xa, haba = ba / K.N;
  // 組の線と、組ごとの差
  let s = '', t = '';
  if (op > 0) K.JT.forEach((i, n) => {
    const p = ia[i], q = ib[i], sx = xt + tx[i], sy = Y(K.TA[i]), ex = maze(xj + jx[p], xj + jx[q]), ey = maze(Y(K.JI[p]), Y(K.JI[q])), e = ka === kb ? 1 : op;
    const d = maze(K.TA[i] - K.JI[p], K.TA[i] - K.JI[q]), c = d < 0 ? ' gy' : '', x = xa + haba * (n + .5);
    s += `<line class="ks${c}" x1="${f1(sx)}" y1="${f1(sy)}" x2="${f1(sx + (ex - sx) * e)}" y2="${f1(sy + (ey - sy) * e)}"/>`;
    t += `<line class="kd${c}" x1="${f1(x)}" x2="${f1(x)}" y1="${f1(D(0))}" y2="${f1(D(d * e))}"/><circle class="ds${c}" cx="${f1(x)}" cy="${f1(D(d * e))}" r="${na ? 3 : 4.5}"/>`;
  });
  $('ku').innerHTML = s + (op ? `<g opacity="${op.toFixed(2)}">${t}</g>` : '');
  $('te').innerHTML = K.TA.map((v, i) => `<circle class="ta" cx="${f1(xt + tx[i])}" cy="${f1(Y(v))}" r="${R}"/>`).join('') + K.JI.map((v, i) => `<circle class="ji" cx="${f1(xj + jx[i])}" cy="${f1(Y(v))}" r="${R - .75}"/>`).join('');
  // 差の平均と 95% 信頼区間。組にした時は、組にしない区間を灰色で左に残す
  const lo = maze(a.lo, b.lo), hi = maze(a.hi, b.hi), z = K.kekka('a'), c = na ? 5 : 8;
  const I = (cl, x, l, h) => `<path class="${cl}" d="M${f1(x - c)} ${f1(D(h))}h${c * 2}M${f1(x)} ${f1(D(h))}V${f1(D(l))}M${f1(x - c)} ${f1(D(l))}h${c * 2}"/>`;
  $('sk').innerHTML = (op ? `<g opacity="${op.toFixed(2)}">${I('ig', xg, z.lo, z.hi)}</g>` : '') + I('ir', xr, lo, hi) + `<circle class="sb" cx="${f1(xr)}" cy="${f1(D(K.SA))}" r="${na ? 5 : 7}"/>`
    + [[hi, -1], [K.SA, 0], [lo, 1]].map(([v, n]) => `<text class="sj" x="${f1(xr + c + (na ? 3 : 6))}" y="${f1(D(v) + 5.5)}">${f2(v)}</text>`).join('');
}
function daiza() {   // 目盛り・平均の線・凡例
  const { na, x0, y0, y1, xt, xj, xd, xa, xb, xg, xr } = waku(), Y = v => y0 - (v - LO) / (HI - LO) * (y0 - y1), D = d => Y(K.HJ + d), h = na ? 30 : 62;
  let s = '';
  for (const v of [10, 15, 20, 25]) s += `<line class="jk" x1="${x0 - 5}" x2="${x0}" y1="${f1(Y(v))}" y2="${f1(Y(v))}"/><text class="u" x="${x0 - 8}" y="${f1(Y(v) + 5.5)}" text-anchor="end">${v}</text>`;
  for (const v of [-8, -4, 0, 4, 8]) s += `<line class="jk" x1="${f1(xd - 5)}" x2="${f1(xd)}" y1="${f1(D(v))}" y2="${f1(D(v))}"/><text class="u" x="${f1(xd - 8)}" y="${f1(D(v) + (v ? 5.5 : -5))}" text-anchor="end">${v ? fugo(v) : 0}</text>`;
  s += `<path class="jk" fill="none" d="M${x0} ${y1}V${y0}M${f1(xd)} ${y1}V${y0}"/>`;
  s += `<line class="nb" x1="${f1(xt)}" x2="${f1(xr)}" y1="${f1(Y(K.HT))}" y2="${f1(Y(K.HT))}"/><line class="nb" x1="${f1(xj)}" x2="${f1(xr)}" y1="${f1(D(0))}" y2="${f1(D(0))}"/>`;
  s += `<line class="he" x1="${f1(xt - h)}" x2="${f1(xt + h)}" y1="${f1(Y(K.HT))}" y2="${f1(Y(K.HT))}"/><line class="he" x1="${f1(xj - h)}" x2="${f1(xj + h)}" y1="${f1(Y(K.HJ))}" y2="${f1(Y(K.HJ))}"/>`;
  s += `<text x="${na ? 8 : 16}" y="${y1 - 14}">草丈（インチ）</text><text x="${f1(xd - (na ? 26 : 34))}" y="${y1 - 14}">差（他家 − 自家）</text>`;
  const F = (x, n) => `<text x="${f1(x)}" y="${y0 + 26}" text-anchor="middle">${n}</text>`;
  s += F(xt, '他家受粉') + F(xj, '自家受粉') + (S.m === 'a' ? '' : F((xa + xb) / 2, na ? '組の差' : '組ごとの差')) + F(na ? W - 32 : xr, na ? '平均' : '差の平均');
  $('shita').innerHTML = s;
  let x = na ? 8 : 16, u = ''; const y = 24, t = (n, w) => { const e = `<text x="${f1(x + w)}" y="${y}">${n}</text>`; u += e; $('ue').innerHTML = e; x += w + $('ue').firstChild.getComputedTextLength() + (W < 350 ? 9 : na ? 14 : 26); };
  u += `<line class="he" x1="${x}" x2="${x + 20}" y1="${y - 6}" y2="${y - 6}"/>`; t('平均', 25);
  u += `<path class="ir" d="M${x + 1} ${y - 13}h8M${x + 5} ${y - 13}v14M${x + 1} ${y + 1}h8"/>`; t('95% 信頼区間', 14);
  if (S.m !== 'a') { u += `<path class="ig" d="M${x + 1} ${y - 13}h8M${x + 5} ${y - 13}v14M${x + 1} ${y + 1}h8"/>`; t('組にしない時', 14); }
  $('ue').innerHTML = u;
}
let ugoki = 0, ima = S.m;
function egaku(ugokasu) {
  cancelAnimationFrame(ugoki); ugoki = 0; if (W < 200) return;   // 幅がまだ決まっていない時は描かない（決まると ResizeObserver が描く）
  daiza(); const A = ima, B = S.m; ima = B;
  if (!ugokasu || A === B || matchMedia('(prefers-reduced-motion:reduce)').matches) return kaku(B, B, 1);
  let t0; const koma = t => { t0 ??= t; const q = Math.min(1, (t - t0) / 700); if (q === 1) { ugoki = 0; return kaku(B, B, 1); } kaku(A, B, q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2); ugoki = requestAnimationFrame(koma); };
  kaku(A, B, 0); ugoki = requestAnimationFrame(koma);
}
function hyoji(ugokasu) {
  const o = (i, s) => { $(i).textContent = s; }, q = K.kekka(S.m), z = K.kekka('a');
  for (const m of 'akt') $('m' + m).checked = m === S.m;
  o('v1', f2(q.m)); o('v2', `${f2(q.lo)} 〜 ${f2(q.hi)}`); o('v3', f2(q.haba));
  o('ci', S.m === 't' ? '95% 信頼区間（参考値）' : '95% 信頼区間');
  o('n1', q.d ? `${q.ue} 組` : '—'); o('n2', q.d ? `${K.N - q.ue} 組` : '—'); o('n3', q.d ? f2(q.sd) : '—');
  o('st', NA[S.m]); o('sd', SETSU[S.m]);
  svg.setAttribute('aria-label', `トウモロコシの草丈の図。他家受粉 15 本の平均 ${f2(K.HT)} インチ、自家受粉 15 本の平均 ${f2(K.HJ)} インチ。${NA[S.m]}時の、差の平均 ${f2(q.m)}、95% 信頼区間 ${f2(q.lo)}〜${f2(q.hi)}` + (q.d ? `。組ごとの差は、他家の高い順に ${K.JT.map(i => fugo(q.d[i])).join('、')}` : ''));
  egaku(ugokasu);
}
$('hh').innerHTML = [['差の平均', q => f2(q.m)], ['95% 区間の上端', q => f2(q.hi)], ['95% 区間の下端', q => f2(q.lo)], ['差の標準偏差', q => q.sd ? f2(q.sd) : '—'], ['t', q => f2(q.t)], ['自由度', q => q.v], ['p', (q, m) => m === 't' ? '—' : q.p.toFixed(3)]].map(([n, f]) => `<tr><th scope="row">${n}</th>${[...'akt'].map(m => `<td>${f(K.kekka(m), m)}</td>`).join('')}</tr>`).join('');
const bun = v => { const n = Math.floor(v), e = Math.round((v - n) * 8); return e ? `${n} ${e}/8` : `${n}`; };
$('hs').innerHTML = K.HYO.map(([p, t, j]) => `<tr><th scope="row">${p}</th><td>${bun(t)}</td><td>${bun(j)}</td><td>${t < j ? '−' : '+'}${bun(Math.abs(t - j)).replace(/^0 /, '')}</td></tr>`).join('');
function kimeru(o) {
  S = { ...S, ...o }; const h = K.toHash(S);
  if (h !== location.hash.replace(/^#/, '')) { $('li').hidden = true; try { history.pushState(null, '', h ? '#' + h : location.pathname + location.search); } catch { location.hash = h; } }
  hyoji(true); $('yo').textContent = `${NA[S.m]}。差の平均 ${$('v1').textContent} インチ、${$('ci').textContent} ${$('v2').textContent}`; window.yzUsed?.();
}
const modosu = () => { $('li').hidden = true; S = K.fromHash(location.hash); hyoji(true); };
addEventListener('popstate', modosu); addEventListener('hashchange', () => { if (location.hash.replace(/^#/, '') !== K.toHash(S)) modosu(); });
for (const m of 'akt') $('m' + m).onchange = () => kimeru({ m });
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
