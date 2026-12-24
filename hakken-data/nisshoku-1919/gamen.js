{
const $ = i => document.getElementById(i), K = Keisan, svg = $('s');
const KOUKAI_URL = document.querySelector('link[rel=canonical]').href;
const kaku = v => v.toFixed(2) + '″', sa = v => (v < -.004 ? '−' : v > .004 ? '+' : '') + Math.abs(v).toFixed(2) + '″', f1 = n => n.toFixed(1);
const slow = matchMedia('(prefers-reduced-motion:reduce)');
let S = K.fromHash(location.hash), W = 0, H = 0, raf = 0, ima = null; // ima: 今描いている値（動きの途中も）
const saki = () => { const o = K.kansoku(S); return { m: K.heikin(S), a: o[2].v, ten: S.y === 'r' ? null : K.ten(S.y), ko: S.k.map(Number) }; };
function wari() { const na = W < 600 || H < 470, ue = na ? 46 : 58, sita = na ? 150 : 150; return { na, x0: na ? 18 : 34, x1: W - (na ? 16 : 34), ue, gyo: (H - ue - sita) / 3, he: H - sita, ji: H - (na ? 100 : 84) }; }
function egaku() {
  const q = wari(), X = v => q.x0 + v / 2.5 * (q.x1 - q.x0), o = K.kansoku(S), na = q.na, r = na ? 4 : 6; let h = '';
  h += `<line class="sen" x1="${q.x0}" x2="${q.x0}" y1="${q.ue}" y2="${q.ji}"/><text class="u ji" x="${na ? 8 : q.x0 - 5}" y="${q.ji + 43}">曲がらない</text><text class="ji" x="${q.x1 + (na ? 8 : 5)}" y="${q.ji + 43}" text-anchor="end">光の曲がり（″）</text>`;
  for (let i = 0; i <= 5; i++) { const x = X(i / 2); h += `<line class="me" x1="${f1(x)}" x2="${f1(x)}" y1="${q.ji}" y2="${q.ji + 6}"/><text class="u" x="${f1(x)}" y="${q.ji + 22}" text-anchor="${i === 5 && na ? 'end' : 'middle'}"${i === 5 && na ? ' dx="8"' : ''}>${i ? (i / 2).toFixed(1) : '0'}</text>`; }
  h += `<line class="jk" x1="${q.x0}" x2="${q.x1}" y1="${q.ji}" y2="${q.ji}"/><line class="sen" x1="${q.x0}" x2="${q.x1}" y1="${f1(q.he)}" y2="${f1(q.he)}"/>`;
  for (const [v, c, a] of [[K.NEWTON, 'nw', 'ニュートンの重力'], [K.GR, 'gr', '一般相対論']]) { const x = X(v); h += `<line class="${c}" x1="${f1(x)}" x2="${f1(x)}" y1="${q.ue}" y2="${q.ji}"/><text x="${f1(x - (W < 350 && v < 1 ? 8 : 0))}" y="${q.ue - (na ? 25 : 31)}" text-anchor="middle">${a}</text><text class="ou" x="${f1(x)}" y="${q.ue - 7}" text-anchor="middle">${kaku(v)}</text>`; }
  o.forEach((k, i) => {
    const y0 = q.ue + i * q.gyo, y = y0 + (na ? 44 + (q.gyo - 44) / 2 : 40 + (q.gyo - 40) / 2), on = ima.ko[i], v = i === 2 ? ima.a : k.v, t = i === 2 ? ima.ten || [] : k.ten;
    let g = i ? `<line class="sen" x1="${q.x0}" x2="${q.x1}" y1="${f1(y0)}" y2="${f1(y0)}"/>` : '';
    g += `<g class="ks${S.k[i] ? '' : ' na'}" data-i="${i}">`;
    if (k.g) g += `<path class="go${i === 2 ? ' ha' : ''}" d="M${f1(X(v - k.g))} ${f1(y)}H${f1(X(v + k.g))}"/><path class="go" d="M${f1(X(v - k.g))} ${f1(y - 5)}v10M${f1(X(v + k.g))} ${f1(y - 5)}v10"/>`;
    const oki = []; [...t].map((a, j) => [a, j]).sort((a, b) => a[0] - b[0]).forEach(([a]) => { const x = X(a); let d = 0; for (const c of [0, -1, 1, -2, 2]) { d = c; if (!oki.some(([u, w]) => w === c && Math.abs(u - x) < 2 * r)) break; } oki.push([x, d]); g += `<circle class="tn" cx="${f1(x)}" cy="${f1(y + d * r * (na ? 1.25 : 1.9))}" r="${r}"/>`; });
    g += `<path class="ne" d="M${f1(X(v))} ${f1(y - (na ? 12 : 19))}v${na ? 24 : 38}"/></g>`; h += g;
  });
  if (ima.m != null) { const x = X(ima.m), y = q.he, na2 = S.k.filter(Boolean).length > 1 ? '平均' : '値', aku = (a, b) => ![K.GR, K.NEWTON].some(v => X(v) > a && X(v) < b), migi = w => aku(x + 6, x + 12 + w), hid = w => aku(x - 12 - w, x - 6), hiro = !na && (migi(126) || hid(126)), w = hiro ? 126 : 48, t = hiro ? na2 + ' ' + kaku(K.maru(ima.m)) : na2, hidari = !migi(w) && hid(w); h += `<path class="hk" d="M${f1(x)} ${f1(y + 5)}V${q.ji}"/><path class="hs" d="M${f1(x)} ${f1(y + 3)}l7 9h-14z"/><text class="hm" x="${f1(x + (hidari ? -12 : 12))}" y="${f1(y + (na ? 34 : 45))}" text-anchor="${hidari ? 'end' : 'start'}">${t}</text>`; }
  svg.innerHTML = h;
  o.forEach((k, i) => { const e = $('l' + i); e.style.top = f1(q.ue + i * q.gyo + 1) + 'px'; e.style.left = (q.x0 + (na ? 6 : 16)) + 'px'; });
}
function hyoji(ugoku) {
  const o = K.kansoku(S), m0 = K.heikin(S), m = m0 == null ? null : K.maru(m0), n = S.k.filter(Boolean).length;
  o.forEach((k, i) => { $('k' + i).checked = S.k[i]; $('v' + i).textContent = kaku(k.v) + (k.g ? ` ±${k.g.toFixed(2)}` : ''); $('u' + i).innerHTML = `<span class="mai">${k.mai}</span>${k.su}`; });
  for (const y of 'sbr') $('y' + y).checked = S.y === y;
  $('hm').textContent = m == null ? '—' : kaku(m); $('hg').textContent = m == null ? '—' : sa(m - K.GR); $('hn').textContent = m == null ? '—' : sa(m - K.NEWTON);
  $('ha').textContent = n === 3 ? '3 つの観測の平均' : n === 2 ? '2 つの観測の平均' : n === 1 ? '1 つの観測の値' : '観測が選ばれていません';
  $('h9').style.visibility = S.y === 'r' ? '' : 'hidden'; $('hd').textContent = n > 1 && S.k[2] && S.y === 'r' ? '1920 年の値と 1979 年の値の平均' : '';
  $('hc').textContent = n > 1 ? '同じ重みの平均。論文の計算ではない' : n === 0 ? '\u00a0' : S.k[2] && S.y === 'r' ? '1979 年の測り直しの値' : '1920 年の論文の値';
  svg.setAttribute('aria-label', `太陽の縁での曲がり。一般相対論 1.75 秒角、ニュートンの重力 0.87 秒角、選んだ観測の平均 ${m == null ? 'なし' : m.toFixed(2) + ' 秒角'}`);
  cancelAnimationFrame(raf); const b = saki(), a = ima;
  if (!ugoku || slow.matches || !a) { ima = b; egaku(); return; }
  let t0 = null; const f = t => { t0 ??= t; const u = Math.min(1, (t - t0) / 420), w = 1 - (1 - u) ** 3, z = (p, q) => p + (q - p) * w; ima = { ...b, m: b.m == null || a.m == null ? b.m : z(a.m, b.m), a: z(a.a, b.a), ten: b.ten && a.ten ? b.ten.map((v, i) => z(a.ten[i], v)) : b.ten }; egaku(); if (u < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
}
function kimeru(o) {
  S = { ...S, ...o }; const h = K.toHash(S);
  if (h !== location.hash.replace(/^#/, '')) { $('li').hidden = true; try { history.pushState(null, '', h ? '#' + h : location.pathname + location.search); } catch { location.hash = h; } }
  hyoji(true);
  window.yzUsed?.();
}
const modosu = () => { $('li').hidden = true; S = K.fromHash(location.hash); hyoji(true); };
addEventListener('popstate', modosu); addEventListener('hashchange', () => { if (location.hash.replace(/^#/, '') !== K.toHash(S)) modosu(); });
for (const i of [0, 1, 2]) $('k' + i).onchange = e => kimeru({ k: S.k.map((v, j) => j === i ? e.target.checked : v) });
for (const y of 'sbr') $('y' + y).onchange = () => kimeru({ y });
$('re').onclick = () => kimeru(K.HAJIME());
$('co').onclick = async () => {
  const h = K.toHash(S), u = KOUKAI_URL + (h ? '#' + h : ''), b = $('co');
  b.textContent = 'リンクをコピー'; $('yo').textContent = '';
  try { await navigator.clipboard.writeText(u); b.textContent = $('yo').textContent = 'コピーしました'; setTimeout(() => { b.textContent = 'リンクをコピー'; $('yo').textContent = ''; }, 2000); }
  catch { const i = $('li'); i.hidden = false; i.value = u; i.focus(); i.select(); }
};
const hakaru = () => { const b = $('zu').getBoundingClientRect(); W = b.width; H = b.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); };
hakaru(); hyoji(false); new ResizeObserver(() => { hakaru(); egaku(); }).observe($('zu'));
}
