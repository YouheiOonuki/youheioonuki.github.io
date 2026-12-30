{
const $ = i => document.getElementById(i), K = Keisan, svg = $('s');
const KOUKAI_URL = document.querySelector('link[rel=canonical]').href;
const f1 = n => n.toFixed(1), f2 = n => n.toFixed(2), fu = n => n.toFixed(2).replace('-', '−');
// 周期の字は、論文の表に印字された桁のまま
const shuki = o => ({ 1446: '1.7620', 1400: '6.650', 821: '127.0' })[o.hv] || String(o.p);
const JIKU = { p: '周期', l: '周期の対数' }, OSOI = matchMedia('(prefers-reduced-motion:reduce)');
let S = K.fromHash(location.hash), W = 0, H = 0, e = S.m === 'l' ? 1 : 0, raf = 0, ue = null, F = null;

// 図。e は横軸の位置（0 = 周期、1 = 周期の対数）
function egaku() {
  if (W < 200) return;   // 幅がまだ決まっていない時は描かない（決まると ResizeObserver が描く）
  const na = W < 600, Z = na ? 15 : 16, HI = 10.6, LO = 16.7, x0 = na ? 40 : 58, x1 = W - (na ? 14 : 26), y1 = na ? 60 : 62, y0 = H - 56, X = p => x0 + K.yoko(p, e) * (x1 - x0), Y = m => y1 + (m - HI) / (LO - HI) * (y0 - y1);
  F = { X, Y };
  let s = `<clipPath id="cp"><rect x="${x0}" y="${y1}" width="${f1(x1 - x0)}" height="${f1(y0 - y1)}"/></clipPath>`, x = na ? 12 : 20;
  const t = (n, h) => { s += `<text x="${f1(x + h)}" y="24">${n}</text>`; x += h + n.length * Z + (na ? W < 350 ? 6 : 12 : 28); };
  s += `<circle class="a" cx="${x + 5}" cy="18.5" r="4.5"/>`; t('明るい時', 14); s += `<circle class="k" cx="${x + 5}" cy="18.5" r="4"/>`; t('暗い時', 14); s += `<line class="hb" x1="${x}" x2="${x + 12}" y1="18.5" y2="18.5"/>`; t('平均', 17); s += `<line class="ch" x1="${x}" x2="${x + 20}" y1="18.5" y2="18.5"/>`; t('直線', 25);
  s += `<text class="u" x="${na ? 12 : 20}" y="${y1 - 12}">等級（上ほど明るい）</text>`;
  for (let m = 11; m <= 16; m++) s += `<line class="ks" x1="${x0}" x2="${x1}" y1="${f1(Y(m))}" y2="${f1(Y(m))}"/><text class="u" x="${x0 - 10}" y="${f1(Y(m) + 5.5)}" text-anchor="end">${m}</text>`;
  // 横の目盛りは、どちらの軸でも同じ日数。字は、右から入る所だけ
  let migi = 1e9; for (const d of [100, 50, 20, 10, 5, 2, 1]) { const p = X(d), hw = String(d).length * 5; s += `<line class="ks" x1="${f1(p)}" x2="${f1(p)}" y1="${y1}" y2="${y0}"/><line class="jk" x1="${f1(p)}" x2="${f1(p)}" y1="${y0}" y2="${y0 + 6}"/>`; if (p + hw + 8 < migi) { s += `<text class="u" x="${f1(p)}" y="${y0 + 23}" text-anchor="middle">${d}</text>`; migi = p - hw; } }
  s += `<line class="jk" x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}"/><text x="${f1((x0 + x1) / 2)}" y="${y0 + 46}" text-anchor="middle">${JIKU[S.m]}（${S.m === 'l' ? '目盛りの数字は日' : '日'}）</text>`;
  // 今の横の位置で引き直した直線と、平均の点からの縦の差
  const r = K.nokori(S.x), l = K.sen(r.map(o => K.yoko(o.p, e)), r.map(o => o.h)), YL = o => l.a + l.b * K.yoko(o.p, e);
  for (const o of K.HYO) { const c = S.x.has(o.hv) ? ' x' : '', p = f1(X(o.p)); s += `<g class="st${c}${ue === o.hv ? ' ue' : ''}"><line class="mu" x1="${p}" x2="${p}" y1="${f1(Y(o.a))}" y2="${f1(Y(o.k))}"/>${c ? '' : `<line class="zu" x1="${p}" x2="${p}" y1="${f1(Y(o.h))}" y2="${f1(Y(YL(o)))}"/>`}<circle class="a" cx="${p}" cy="${f1(Y(o.a))}" r="${na ? 3.6 : 4.8}"/><circle class="k" cx="${p}" cy="${f1(Y(o.k))}" r="${na ? 3.1 : 4.2}"/><line class="hb" x1="${f1(X(o.p) - (na ? 4 : 6))}" x2="${f1(X(o.p) + (na ? 4 : 6))}" y1="${f1(Y(o.h))}" y2="${f1(Y(o.h))}"/></g>`; }
  s += `<line class="ch" clip-path="url(#cp)" x1="${x0}" x2="${x1}" y1="${f1(Y(l.a))}" y2="${f1(Y(l.a + l.b))}"/>`;
  if (innerWidth <= 960) s += `<text class="aj" x="${x1 - 4}" y="${f1(y0 - 12)}" text-anchor="end">${W < 350 ? 'ずれ' : '直線からのずれ'} ${f2(l.s)} 等級</text>`;   // 狭い画面では、値の欄が図の下に外れる
  if (ue) { const o = K.HYO.find(q => q.hv === ue), g = X(o.p) > (x0 + x1) / 2; s += `<text class="fd" x="${f1(X(o.p) + (g ? -12 : 12))}" y="${f1(Y(o.a) - 10)}" text-anchor="${g ? 'end' : 'start'}">${shuki(o)} 日${S.x.has(ue) ? '、除外中' : ''}</text>`; }
  svg.innerHTML = s; $('v1').textContent = f2(l.s);
}
// 横軸を替えると、星が今の位置から次の位置へ横に動く
function ugokasu() {
  cancelAnimationFrame(raf); const a = e, b = S.m === 'l' ? 1 : 0; if (a === b || OSOI.matches || document.hidden) { e = b; return egaku(); }
  let t0; const koma = t => { t0 ??= t; const q = Math.min(1, (t - t0) / 1300), z = q < .5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2; e = a + (b - a) * z; egaku(); if (q < 1) raf = requestAnimationFrame(koma); }; raf = requestAnimationFrame(koma);
}
const hyo = S => [['p', '周期'], ['l', '周期の対数']].map(([j, n]) => `<tr${j === S.m ? ' class="im"' : ''}><th scope="row">${n}</th>${['a', 'k', 'h'].map(q => `<td>${f2(K.ate(S.x, j, q).s)}</td>`).join('')}</tr>`).join('');
function hyoji() {
  const q = K.ate(S.x, S.m), n = q.n; $('mp').checked = S.m === 'p'; $('ml').checked = S.m === 'l'; $('na').checked = K.NAGAI.every(v => S.x.has(v)); $('mo').style.visibility = S.x.size ? '' : 'hidden';
  $('hn').textContent = S.x.size ? `${K.N} 個から ${S.x.size} 個を除いた ${n} 個` : `${n} 個`; $('kb').innerHTML = hyo(S); $('k1').textContent = fu(K.ate(S.x, 'l').b); $('kn').textContent = `この図の ${n} 個`;
  document.querySelectorAll('#hb input').forEach(i => { i.checked = S.x.has(+i.value); });
  svg.setAttribute('aria-label', `変光星 ${K.N} 個の散布図。縦の軸は等級、横の軸は${JIKU[S.m]}。${$('hn').textContent}に引いた直線からのずれ ${f2(q.s)} 等級`);
  ugokasu();
}
function kimeru(o) {
  S = { ...S, ...o }; hyoji(); const h = K.toHash(S);
  if (h !== location.hash.replace(/^#/, '')) { $('li').hidden = true; try { history.pushState(null, '', h ? '#' + h : location.pathname + location.search); } catch { location.hash = h; } }
  $('yo').textContent = `横軸は${JIKU[S.m]}、${$('hn').textContent}、直線からのずれ ${f2(K.ate(S.x, S.m).s)} 等級`; window.yzUsed?.();
}
const kaeru = v => { const x = new Set(S.x); x.has(v) ? x.delete(v) : x.add(v); if (K.N - x.size >= K.NOKOSU) kimeru({ x }); else hyoji(); };
// 図の星を押す。縦の線（明るい時から暗い時まで）にいちばん近い星
const chikai = ev => { if (!F) return null; const b = svg.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top; let d = 22, v = null; for (const o of K.HYO) { const c = Math.hypot(F.X(o.p) - x, Math.max(F.Y(o.a) - y, y - F.Y(o.k), 0)); if (c < d) { d = c; v = o.hv; } } return v; };
svg.onclick = ev => { const v = chikai(ev); if (v) { ue = v; kaeru(v); } };
svg.onpointermove = ev => { if (ev.pointerType !== 'mouse') return; const v = chikai(ev); svg.style.cursor = v ? 'pointer' : ''; if (v !== ue) { ue = v; egaku(); } };
svg.onpointerleave = ev => { if (ev.pointerType === 'mouse' && ue) { ue = null; egaku(); } };
$('hb').innerHTML = K.HYO.map(o => `<tr><th scope="row">HV ${o.hv}</th><td>${shuki(o)}</td><td>${f1(o.a)}</td><td>${f1(o.k)}</td><td><label><input type="checkbox" value="${o.hv}" aria-label="HV ${o.hv} を除外"></label></td></tr>`).join('');
$('hb').onchange = ev => kaeru(+ev.target.value);
$('jb').innerHTML = [['25 個すべて', () => 1], ['周期の長い 3 個を除外', o => o.p < 20], ['周期の短い 4 個を除外', o => o.p > 2], ['10 日未満だけ', o => o.p < 10], ['10 日以上だけ', o => o.p >= 10]].map(([n, f]) => { const x = new Set(K.HYO.filter(o => !f(o)).map(o => o.hv)), l = K.ate(x, 'l'); return `<tr><th scope="row">${n}</th><td>${l.n}</td><td>${f2(K.ate(x, 'p').s)}</td><td>${f2(l.s)}</td><td>${fu(l.b)}</td></tr>`; }).join('');
for (const m of 'pl') $('m' + m).onchange = () => { ue = null; kimeru({ m }); };
$('na').onchange = () => { ue = null; const x = new Set(S.x); for (const v of K.NAGAI) $('na').checked ? x.add(v) : x.delete(v); if (K.N - x.size >= K.NOKOSU) kimeru({ x }); else hyoji(); };
$('mo').onclick = () => { ue = null; kimeru({ x: new Set() }); $('na').focus(); };
const modosu = () => { $('li').hidden = true; ue = null; S = K.fromHash(location.hash); hyoji(); };
addEventListener('popstate', modosu); addEventListener('hashchange', () => { if (location.hash.replace(/^#/, '') !== K.toHash(S)) modosu(); });
$('re').onclick = () => { ue = null; kimeru(K.HAJIME()); };
$('co').onclick = async () => {
  const h = K.toHash(S), u = KOUKAI_URL + (h ? '#' + h : ''), b = $('co');
  b.textContent = 'リンクをコピー'; $('yo').textContent = '';
  try { await navigator.clipboard.writeText(u); b.textContent = $('yo').textContent = 'コピーしました'; setTimeout(() => { b.textContent = 'リンクをコピー'; }, 2000); }
  catch { const i = $('li'); i.hidden = false; i.value = u; i.focus(); i.select(); }
};
const hakaru = () => { const b = $('zu').getBoundingClientRect(); W = b.width; H = b.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); };
hakaru(); hyoji(); new ResizeObserver(() => { hakaru(); egaku(); }).observe($('zu')); document.fonts.ready.then(egaku);
}
