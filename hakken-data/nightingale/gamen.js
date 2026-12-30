{
const $ = i => document.getElementById(i), K = Keisan, svg = $('s');
const KOUKAI_URL = document.querySelector('link[rel=canonical]').href;
const sei = n => Math.round(n).toLocaleString('en'), bai = n => n >= 10 ? sei(n) : n.toFixed(1), sho = n => n.toLocaleString('en', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const slow = matchMedia('(prefers-reduced-motion:reduce)');
let S = K.fromHash(location.hash), kari = null, W = 0, H = 0, p = K.P[S.z], raf = 0, L = null;
const semai = () => W < 600;
const kakudo = i => (270 + (i % 12) * 30) * Math.PI / 180; // 4 月を左に置き、時計回り
const ten = (c, r, a) => [c[0] + r * Math.sin(a), c[1] - r * Math.cos(a)], f1 = n => n.toFixed(1);

// 棒と扇の置き場。扇は、面積に取った時の大きさで場所を決め、切り替えても動かさない
const maxR = K.HYO.map((d, i) => Math.max(...['r', 'n'].flatMap(r => K.IN.map(s => K.hankei(K.atai(i, s, r), r, .5)))));
function okiba(w, h, fuda) {
  const q = fuda ? (w < 600 ? 13 : 16) : 1, cap = fuda ? (w < 600 ? 44 : 30) : 0;
  const kei = R => {
    const c = [[0, 0], [1.02 * R + 2.6 * q, .3 * R]], b = [1e9, 1e9, -1e9, -1e9], rf = i => Math.max(maxR[i], .3) * R + q, ue = [1e9, 1e9];
    maxR.forEach((m, i) => { const k = i < 12 ? 0 : 1, a = kakudo(i); for (const [x, y] of [ten(c[k], m * R, a), ten(c[k], m * R, a + Math.PI / 6), ...(fuda ? [[-q, -q], [q, q]].map(([u, v]) => { const t = ten(c[k], rf(i), a + Math.PI / 12); return [t[0] + u, t[1] + v]; }) : [])]) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); ue[k] = Math.min(ue[k], y); } });
    b[1] = Math.min(ue[0], ue[1]) - cap; return { R, c, b, ue, rf };
  };
  let lo = 1, hi = 900; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, { b } = kei(m); b[2] - b[0] <= w && b[3] - b[1] <= h ? lo = m : hi = m; }
  const o = kei(lo), dx = (w - o.b[0] - o.b[2]) / 2, dy = (h - o.b[1] - o.b[3]) / 2;
  return { ...o, c: o.c.map(([x, y]) => [x + dx, y + dy]), ue: o.ue.map(y => y + dy) };
}
const ougi = (c, r, i) => { if (r < .05) return ''; const a = ten(c, r, kakudo(i)), b = ten(c, r, kakudo(i) + Math.PI / 6); return `M${f1(c[0])} ${f1(c[1])}L${f1(a[0])} ${f1(a[1])}A${f1(r)} ${f1(r)} 0 0 1 ${f1(b[0])} ${f1(b[1])}Z`; };
const jun = (i, r) => [...K.IN].sort((a, b) => K.atai(i, b, r) - K.atai(i, a, r)); // 大きい扇を奥に
function ougiE(o, r, p, sel) {
  let h = '', ue = '';
  K.HYO.forEach((d, i) => { for (const s of jun(i, r)) { const g = ougi(o.c[i < 12 ? 0 : 1], K.hankei(K.atai(i, s, r), r, p) * o.R, i); if (!g) continue; h += `<path class="k ${s}" data-t="${i}" data-s="${s}" d="${g}"/>`; if (sel && sel.t === i && sel.s === s) ue = `<path class="era" d="${g}"/>`; } });
  return h + ue;
}
function bouE(x0, y0, w, h, r, max, sel, su) {
  let g = ''; const m = w / 24, b = Math.max(m * (su ? .3 : .27), 1), a0 = (m - 3 * b) / 2;
  K.HYO.forEach((d, i) => K.IN.forEach((s, j) => { const v = K.atai(i, s, r) / max * h; if (!v) return; const q = `x="${f1(x0 + i * m + a0 + j * b)}" y="${f1(y0 - v)}" width="${f1(b)}" height="${f1(v)}"`; g += `<rect class="k ${s}" data-t="${i}" data-s="${s}" ${q}/>`; if (sel && sel.t === i && sel.s === s) g += `<rect class="era${b < 7 ? ' hoso' : ''}" ${q}/>`; }));
  return g;
}
const fuda = (x, y, t, on, i, na) => `<g class="ts${on ? ' on' : ''}" data-m="${i}">${on ? `<rect x="${f1(x - (na ? 11 + 5 * t.length : 19))}" y="${f1(y - 11)}" width="${na ? 22 + 10 * t.length : 38}" height="22" rx="2"/>` : ''}<text x="${f1(x)}" y="${f1(y + 5.5)}" text-anchor="middle">${t}</text></g>`;

function egaku() {
  if (W < 100 || H < 100) return;   // 幅が決まる前
  const A = kari || S, na = semai(); let h = '';
  if (S.z === 'b') {
    const x0 = na ? 62 : 66, y1 = 12, y0 = H - (na ? 50 : 56), w = W - x0 - (na ? 8 : 16), max = S.r === 'r' ? 1050 : 2850, m = w / 24;
    L = { x0, y0, w, m };
    h += `<rect class="obi" x="${f1(x0 + A.t * m)}" y="${y1}" width="${f1(m)}" height="${y0 - y1}"/>`;
    for (const v of S.r === 'r' ? [0, 250, 500, 750, 1000] : [0, 1000, 2000]) { const y = y0 - v / max * (y0 - y1); h += `<line class="${v ? 'me' : 'jk'}" x1="${x0}" x2="${x0 + w}" y1="${f1(y)}" y2="${f1(y)}"/><text class="u" x="${x0 - 8}" y="${f1(y + 5.5)}" text-anchor="end">${sei(v)}</text>`; }
    h += bouE(x0, y0, w, y0 - y1, S.r, max, A);
    K.HYO.forEach((d, i) => { const on = i === A.t; if ((!na && (m >= 26 || Math.abs(i - A.t) !== 1)) || on || (na &&  (i % 3 === 0 && Math.abs(i - A.t) > 1))) h += fuda(Math.min(x0 + (i + .5) * m, W - 16), y0 + 15, na || !on ? String(d.m) : d.m + '月', on, i, na); });
    [[0, 9], [9, 21], [21, 24]].forEach(([a, b], k) => { h += `<line class="jk" x1="${f1(x0 + a * m + 2)}" x2="${f1(x0 + b * m - 2)}" y1="${y0 + 28}" y2="${y0 + 28}"/><text class="u" x="${f1(k === 2 ? x0 + w : x0 + (a + b) / 2 * m)}" y="${y0 + 45}" text-anchor="${k === 2 ? 'end' : 'middle'}">${1854 + k}${W < 350 ? '' : ' 年'}</text>`; });
  } else {
    const o = L = okiba(W - (na ? 12 : 30), H - 12, true); o.c = o.c.map(([x, y]) => [x + (na ? 6 : 15), y + 6]); o.ue = o.ue.map(y => y + 6);
    const me = S.r === 'r' ? 250 : 750, rr = K.hankei(me, S.r, p) * o.R;
    o.c.forEach(c => { h += `<circle class="me" cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(rr)}"/>`; });
    h += ougiE(o, S.r, p, A);
    K.HYO.forEach((d, i) => { const c = o.c[i < 12 ? 0 : 1], a = kakudo(i) + Math.PI / 12, r0 = Math.max(...K.IN.map(s => K.hankei(K.atai(i, s, S.r), S.r, p))) * o.R + 3, r1 = o.rf(i) - (na ? 10 : 12); if (S.z === 'h' && r1 - r0 > 5) { const u = ten(c, r0, a), v = ten(c, r1, a); h += `<line class="tsu" x1="${f1(u[0])}" y1="${f1(u[1])}" x2="${f1(v[0])}" y2="${f1(v[1])}"/>`; } });
    o.c.forEach((c, k) => { const y = o.ue[k] - 8, a = `${1854 + k} 年 4 月〜`, b = `${1855 + k} 年 3 月`; h += na ? `<text x="${f1(c[0])}" y="${f1(y - 19)}" text-anchor="middle">${a}</text><text x="${f1(c[0])}" y="${f1(y)}" text-anchor="middle">${b}</text>` : `<text x="${f1(c[0])}" y="${f1(y - 4)}" text-anchor="middle">${a}${b}</text>`; });
    { const c = o.c[1], e = [c[0], c[1] + .6 * o.R + 18]; h += `<path class="hiki" d="M${f1(c[0])} ${f1(c[1] + rr)}V${f1(e[1] - 16)}"/><text class="u" id="wa" x="${f1(e[0])}" y="${f1(e[1])}" text-anchor="middle">${me} 人</text>${S.r === 'r' ? `<text class="u" x="${f1(e[0])}" y="${f1(e[1] + 19)}" text-anchor="middle">兵 1,000 人あたり</text>` : ''}`; }
    K.HYO.forEach((d, i) => { const t = ten(o.c[i < 12 ? 0 : 1], o.rf(i), kakudo(i) + Math.PI / 12), on = i === A.t; h += fuda(t[0], t[1], na || !on ? String(d.m) : d.m + '月', on, i, na); });
  }
  svg.innerHTML = h;
  // 面積の合計を正方形 2 つで
  const g = 96, q = g / Math.sqrt(K.hiMen(S.r, p)); $('sq').innerHTML = `<rect class="z" width="${g}" height="${g}"/><rect class="w" x="0" y="${f1(g - q)}" width="${f1(q)}" height="${f1(q)}"/>`;
}
function ji() {
  const A = kari || S, d = K.HYO[A.t], t = `${d.y} 年 ${d.m} 月`;
  $('iu').innerHTML = `<span>${t}</span> <span>${K.NA[A.s]} ${sei(d[A.s])} 人</span>`;
  $('jk').textContent = { b: '棒の高さ', m: '扇の面積', h: '扇の半径' }[S.z] + '：' + (S.r === 'r' ? '兵 1,000 人あたりの死者（年あたり）' : '死者数（人）');
  $('ck').style.visibility = S.z === 'b' ? 'hidden' : 'visible';
  $('tm').textContent = t; $('he').textContent = `兵力 ${sei(d.hei)} 人`;
  $('tb').innerHTML = K.IN.map(s => `<tr${s === A.s ? ' class="on"' : ''}><th scope="row"><svg class="mi" aria-hidden="true"><rect class="${s}" width="100%" height="100%"/></svg>${K.NA[s]}</th><td>${sei(d[s])}</td><td>${sho(K.ritsu(d, s))}</td></tr>`).join('');
}
function hyoji(ugoku) {
  for (const i of ['b', 'm', 'h']) $('z' + i).checked = S.z === i; for (const i of ['r', 'n']) $('r' + i).checked = S.r === i;
  $('hd').textContent = bai(K.hiData(S.r)) + ' 倍'; $('hm').textContent = bai(K.hiMen(S.r, K.P[S.z])) + ' 倍';
  $('hl').textContent = S.r === 'r' ? '死者の率の比' : '死者数の比'; $('mt').textContent = S.r === 'r' ? '月ごとの率を 24 か月分足して比べた値' : '24 か月の死者数の合計で比べた値';
  $('se').textContent = S.z === 'h' ? 'データは同じ。値が 3 倍の扇は、半径を 3 倍にすると面積が 9 倍になる' : '面積はデータと同じ比';
  $('sq').setAttribute('aria-label', `「感染症など」の面積は「負傷」の ${bai(K.hiMen(S.r, K.P[S.z]))} 倍`);
  const d = K.HYO[S.t]; svg.setAttribute('aria-valuenow', S.t); svg.setAttribute('aria-valuetext', `${d.y} 年 ${d.m} 月、${K.NA[S.s]} ${sei(d[S.s])} 人`);
  ji(); mini(); cancelAnimationFrame(raf); const a = p, b = K.P[S.z];
  if (!ugoku || slow.matches || a === b) { p = b; egaku(); return; }
  let t0 = null; const f = t => { t0 ??= t; const u = Math.min(1, (t - t0) / 450); p = a + (b - a) * (1 - (1 - u) ** 3); egaku(); if (u < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
}
let miniR = '';
function mini() { if (miniR === S.r) return; miniR = S.r; $('mb').innerHTML = bouE(2, 58, 100, 56, S.r, K.MAX[S.r], null, true); const o = okiba(104, 60, false); $('mm').innerHTML = ougiE(o, S.r, .5); $('mh').innerHTML = ougiE(o, S.r, 1); }
function kimeru(o) {
  S = { ...S, ...o }; kari = null; const h = K.toHash(S);
  if (h !== location.hash.replace(/^#/, '')) { $('li').hidden = true; try { history.pushState(null, '', h ? '#' + h : location.pathname + location.search); } catch { location.hash = h; } }
  hyoji(true);
  window.yzUsed?.();
}
const modosu = () => { $('li').hidden = true; S = K.fromHash(location.hash); kari = null; hyoji(true); };
addEventListener('popstate', modosu); addEventListener('hashchange', () => { if (location.hash.replace(/^#/, '') !== K.toHash(S)) modosu(); });
for (const i of ['b', 'm', 'h']) $('z' + i).onchange = () => kimeru({ z: i });
for (const i of ['r', 'n']) $('r' + i).onchange = () => kimeru({ r: i });
// 図の上の位置 → 月と死因
function doko(e) {
  const b = svg.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
  if (S.z === 'b') { const u = (x - L.x0) / L.m, t = Math.floor(u); if (t < 0 || t > 23) return null; return { t, s: L.m < 24 ? S.s : K.IN[Math.max(0, Math.min(2, Math.floor((u - t - .095) / .27)))] }; }
  const di = L.c.map(c => Math.hypot(x - c[0], y - c[1])), k = di[1] < .62 * L.R + 20 && di[1] < di[0] * 1.2 ? 1 : 0; if (di[k] > 1.1 * L.R + 26) return null;
  const c = L.c[k], a = (Math.atan2(x - c[0], c[1] - y) * 180 / Math.PI + 450) % 360, t = k * 12 + Math.floor(a / 30) % 12, ato = jun(t, S.r).reverse().find(s => K.hankei(K.atai(t, s, S.r), S.r, p) * L.R >= di[k]);
  return { t, s: ato || S.s };
}
svg.addEventListener('click', e => { const o = doko(e); if (o) kimeru(o); });
svg.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const o = doko(e); if (o?.t === kari?.t && o?.s === kari?.s) return; kari = o; ji(); egaku(); });
svg.addEventListener('pointerleave', () => { if (kari) { kari = null; ji(); egaku(); } });
svg.addEventListener('keydown', e => { const i = K.IN.indexOf(S.s), o = { ArrowRight: { t: Math.min(23, S.t + 1) }, ArrowLeft: { t: Math.max(0, S.t - 1) }, Home: { t: 0 }, End: { t: 23 }, ArrowDown: { s: K.IN[(i + 1) % 3] }, ArrowUp: { s: K.IN[(i + 2) % 3] } }[e.key]; if (o) { e.preventDefault(); kimeru(o); } });
const toji = () => { $('rt').hidden = true; $('rq').setAttribute('aria-expanded', 'false'); };
$('rq').onclick = e => { const a = $('rt').hidden; toji(); if (a) { $('rt').hidden = false; $('rq').setAttribute('aria-expanded', 'true'); } };
addEventListener('keydown', e => { if (e.key === 'Escape') toji(); }); addEventListener('pointerdown', e => { if (!e.target.closest('#rq,#rt')) toji(); }); $('rt').onclick = toji; addEventListener('focusin', e => { if (e.target !== $('rq')) toji(); });
$('re').onclick = () => kimeru(K.HAJIME());
$('co').onclick = async () => {
  const h = K.toHash(S), u = KOUKAI_URL + (h ? '#' + h : ''), b = $('co');
  b.textContent = 'リンクをコピー'; $('yo').textContent = '';
  try { await navigator.clipboard.writeText(u); b.textContent = $('yo').textContent = 'コピーしました'; setTimeout(() => { b.textContent = 'リンクをコピー'; $('yo').textContent = ''; }, 2000); }
  catch { const i = $('li'); i.hidden = false; i.value = u; i.focus(); i.select(); }
};
$('hy').innerHTML = K.HYO.map(d => `<tr><td>${d.y} 年 ${d.m} 月</td><td>${sei(d.hei)}</td>${K.IN.map(s => `<td>${sei(d[s])}</td>`).join('')}${K.IN.map(s => `<td>${sho(K.ritsu(d, s))}</td>`).join('')}</tr>`).join('');
$('hc').onclick = async () => {
  const b = $('hc'); b.textContent = '表をコピー'; $('yo').textContent = '';
  try { await navigator.clipboard.writeText(K.hyoTsv()); b.textContent = $('yo').textContent = 'コピーしました'; setTimeout(() => { b.textContent = '表をコピー'; $('yo').textContent = ''; }, 2000); }
  catch { getSelection().selectAllChildren($('hb')); }   // 写せない端末では、表を選んだ状態にする
};
new ResizeObserver(() => { const b = $('zu').getBoundingClientRect(); W = b.width; H = b.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); egaku(); }).observe($('zu'));
{ const b = $('zu').getBoundingClientRect(); W = b.width; H = b.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); } hyoji(false);
}
