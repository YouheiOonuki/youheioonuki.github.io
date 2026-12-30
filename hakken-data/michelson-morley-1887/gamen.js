{
const $ = i => document.getElementById(i), K = Keisan, svg = $('s');
const KOUKAI_URL = document.querySelector('link[rel=canonical]').href;
const f1 = n => n.toFixed(1), f3 = n => n.toFixed(3), fu = n => (n < -4e-4 ? '−' : n > 4e-4 ? '+' : '') + Math.abs(n).toFixed(3), OSOI = matchMedia('(prefers-reduced-motion:reduce)');
const HANI = .52, kagi = (a, lo, hi) => Math.max(0, Math.min(1, (a - lo) / (hi - lo))), mix = (a, b, t) => a + (b - a) * t;
const hi = d => d === 'a' ? '3 日平均' : `${K.HYO[S.j][d][0].replace('/', ' 月 ')} 日`;
let S = K.fromHash(location.hash), W = 0, H = 0, C = null, raf = 0, F = null, hiki = null;

// 動く値: 17 個の測定、傾き、半周で折る（0〜1）
const mokuhyo = () => ({ v: K.kekka(S).v, s: S.s, f: S.f ? 1 : 0 });
// 半周で折る動き: 後の半周が左へ動き、重なって平均になり、横に広がる
function hanbun(v, f) {
  const a = kagi(f, 0, .45), b = kagi(f, .45, .72), o = K.oru(v);
  return [v.slice(0, 9).map((y, i) => [i, mix(y, o[i], b)]), v.slice(8).map((y, i) => [i + 8 - 8 * a, mix(y, o[i], b)])];
}
function egaku() {
  if (W < 200 || !C) return;   // 幅がまだ決まっていない時は描かない（決まると ResizeObserver が描く）
  const na = W < 600, Z = na ? 15 : 16, { v, s, f } = C, x0 = na ? 56 : 70, x1 = W - (na ? 62 : 84), y1 = na ? 60 : 62, y0 = H - 56, za = kagi(f, .72, 1), X = i => x0 + i / (16 - 8 * za) * (x1 - x0), Y = y => (y0 + y1) / 2 - y / HANI * (y0 - y1) / 2;
  const sen = v.map((_, i) => s * (i - 8) / 16), G = hanbun(v, f), L = hanbun(sen, f), R = hanbun(v.map((y, i) => y - sen[i]), f), michi = p => 'M' + p.map(([i, y]) => `${f1(X(i))} ${f1(Y(y))}`).join('L'), hiita = Math.abs(s) > 4e-4;
  let h = '', x = na ? 12 : 20; const t = (n, w) => { h += `<text x="${f1(x + w)}" y="24">${n}</text>`; x += w + n.length * Z + (na ? W < 350 ? 6 : 12 : 28); };
  if (hiita) { h += `<circle class="g" cx="${x + 5}" cy="18.5" r="3.5"/>`; t('測定', 14); } h += `<circle class="t" cx="${x + 5}" cy="18.5" r="4"/>`; t(hiita ? '残り' : '測定', 14); h += `<line class="ch" x1="${x}" x2="${x + 20}" y1="18.5" y2="18.5"/>`; t('直線', 25); h += `<line class="yo2" x1="${x}" x2="${x + 20}" y1="18.5" y2="18.5"/>`; t('予想', 25);
  h += `<text class="u" x="${na ? 12 : 20}" y="${y1 - 12}">縞の移動（縞の間隔 = 1）</text>`;
  for (const y of [-.4, -.2, 0, .2, .4]) h += `<line class="ks" x1="${x0}" x2="${x1}" y1="${f1(Y(y))}" y2="${f1(Y(y))}"/><text class="u" x="${x0 - 10}" y="${f1(Y(y) + 5.5)}" text-anchor="end">${String(y).replace('-', '−')}</text>`;
  h += `<line class="jk" x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}"/>`;
  const haji = 16 - 8 * kagi(f, 0, .45); for (let d = 0; d <= 360; d += za > .5 ? 45 : 90) { const i = d / 22.5; if (i > 16 - 8 * za + 1e-6) continue; h += `<line class="jk" x1="${f1(X(i))}" x2="${f1(X(i))}" y1="${y0}" y2="${y0 + 6}"/><text class="u" x="${f1(X(i))}" y="${y0 + 23}" text-anchor="middle">${d}°</text>`; }
  h += `<text x="${f1((x0 + x1) / 2)}" y="${y0 + 46}" text-anchor="middle">装置の回転</text>`;
  { const p = []; for (let i = 0; i <= haji + 1e-6; i += .25) p.push([i, K.nami(i)]); h += `<path class="yo2" d="${michi(p)}"/>`; }
  if (hiita) for (const g of G) h += `<path class="gs" d="${michi(g)}"/>` + g.map(([i, y]) => `<circle class="g" cx="${f1(X(i))}" cy="${f1(Y(y))}" r="${na ? 2.4 : 3.2}"/>`).join('');
  for (const l of L) h += `<path class="ch" d="${michi([l[0], l[8]])}"/>`;
  for (const r of R) h += `<path class="ts" d="${michi(r)}"/>` + r.map(([i, y]) => `<circle class="t" cx="${f1(X(i))}" cy="${f1(Y(y))}" r="${na ? 3.2 : 4.4}"/>`).join('');
  // 右の端: つまみ、予想の幅、残りの幅
  const [ei, ey] = L[1][8], ex = X(ei), yy = Y(ey), all = R.flat().map(r => r[1]), hb = K.haba(all), mx = Math.max(...all), mn = Math.min(...all), a = x1 + (na ? 26 : 32), c = x1 + (na ? 40 : 50);
  const bou = (k, x, u, d) => `<path class="${k}" d="M${x - 5} ${f1(Y(u))}h10M${x} ${f1(Y(u))}V${f1(Y(d))}M${x - 5} ${f1(Y(d))}h10"/>`;
  h += bou('b yb', a, .2, -.2) + bou('b tb', c, mx, mn) + `<text class="oj" x="${c + (na ? 16 : 22)}" y="${f1(Math.min(Y(.2), Y(mx)) - 9)}" text-anchor="end">予想 0.4</text><text class="tj" x="${c + (na ? 16 : 22)}" y="${f1(mn < -.2 ? y0 - 6 : Y(-.2) + 21)}" text-anchor="end">${hiita ? '残り' : '測定'} ${f3(hb)}</text>`;
  h += `<g id="te"${hiki ? ' class="on"' : ''}><circle cx="${f1(ex)}" cy="${f1(yy)}" r="26" fill="transparent"/><path class="ya" d="M${f1(ex)} ${f1(yy - 22)}l6 8h-12ZM${f1(ex)} ${f1(yy + 22)}l6 -8h-12Z"/><circle class="tm" cx="${f1(ex)}" cy="${f1(yy)}" r="9"/></g>`;
  F = { Y, y0, y1, bai: 1 / mix(.5, .25, kagi(f, .45, .72)) }; svg.innerHTML = h; $('v1').textContent = f3(hb);
}
function ugokasu(ms) {
  cancelAnimationFrame(raf); const a = C, b = mokuhyo(); if (!a || !ms || OSOI.matches || document.hidden) { C = b; return egaku(); }
  let t0; const n = a.f === b.f ? ms : 1500, koma = t => { t0 ??= t; const q = Math.min(1, (t - t0) / n), z = 1 - (1 - q) ** 3; C = { v: b.v.map((y, i) => mix(a.v[i], y, z)), s: mix(a.s, b.s, z), f: mix(a.f, b.f, q) }; egaku(); if (q < 1) raf = requestAnimationFrame(koma); }; raf = requestAnimationFrame(koma);
}
function hyoji(ms) {
  const q = K.kekka(S), o = (i, s) => { $(i).textContent = s; }; for (const j of 'np') $('j' + j).checked = S.j === j; ['a', 0, 1, 2].forEach(d => { $('d' + d).checked = S.d === d; }); K.HYO[S.j].forEach((r, i) => o('n' + i, r[0]));
  $('f').checked = S.f; $('w').checked = S.w; $('k').value = Math.round(S.s * 1e4); $('k').setAttribute('aria-valuetext', `1 周で ${fu(S.s)}`); o('ko', `1 周で ${fu(S.s)}`);
  o('ha', `${K.JI[S.j]}、${hi(S.d)}${S.w ? '（予想の波を加えた）' : ''}`); o('q0', f3(q.mama)); o('q1', f3(q.hiita)); o('q2', f3(q.otta)); const i = S.f ? 2 : S.s ? 1 : 0; [0, 1, 2].forEach(k => $('q' + k).parentNode.classList.toggle('im', k === i)); o('hn', S.s ? S.f ? '直線を差し引き、半周で折った残りの幅' : '直線を差し引いた残りの幅' : S.f ? '半周で折った幅' : '縞の移動の幅');
  svg.setAttribute('aria-label', `干渉縞の移動の図。${$('ha').textContent}。縦の軸は縞の移動、横の軸は装置の回転。1 周で ${fu(S.s)} の直線を差し引く。${$('hn').textContent} ${f3(q.haba)}、予想の幅 0.4`); ugokasu(ms);
}
function nokosu() {
  const h = K.toHash(S);
  if (h !== location.hash.replace(/^#/, '')) { $('li').hidden = true; try { history.pushState(null, '', h ? '#' + h : location.pathname + location.search); } catch { location.hash = h; } }
  $('yo').textContent = `${$('ha').textContent}、${$('hn').textContent} ${f3(K.kekka(S).haba)}`; window.yzUsed?.();
}
const kaeru = (o, ms = 0) => { S = { ...S, ...o }; hyoji(ms); }, kimeru = (o, ms = 500) => { kaeru(o, ms); nokosu(); };
$('k').oninput = () => kaeru({ s: $('k').value / 1e4 }); $('k').onchange = nokosu;
$('ry').onclick = () => kimeru({ s: K.ryohashi(K.kekka(S).v) });
for (const j of 'np') $('j' + j).onchange = () => kimeru({ j, s: 0 });   // 流れは組ごとに違うので、直線は水平に戻す
for (const d of ['a', 0, 1, 2]) $('d' + d).onchange = () => kimeru({ d, s: 0 });
$('f').onchange = () => kimeru({ f: $('f').checked }); $('w').onchange = () => kimeru({ w: $('w').checked });
// 図の直線の右の端をつかんで、傾きを替える
const y = e => e.clientY - svg.getBoundingClientRect().top;
svg.onpointerdown = e => { if (e.button || !e.target.closest('#te')) return; if (raf) { cancelAnimationFrame(raf); C = mokuhyo(); egaku(); } hiki = { id: e.pointerId, zu: y(e) - F.Y(S.s / F.bai) }; svg.setPointerCapture(e.pointerId); e.preventDefault(); };
svg.onpointermove = e => { if (!hiki || e.pointerId !== hiki.id) return; const v = ((F.y0 + F.y1) / 2 - (y(e) - hiki.zu)) / (F.y0 - F.y1) * 2 * HANI * F.bai; kaeru({ s: Math.round(Math.max(-K.SMAX, Math.min(K.SMAX, v)) * 1e3) / 1e3 }); };
svg.onpointerup = svg.onpointercancel = () => { if (!hiki) return; hiki = null; egaku(); nokosu(); };
svg.addEventListener('touchstart', e => { if (e.target.closest('#te')) e.preventDefault(); }, { passive: false });
{ const g = (j, d) => { const s = K.ryohashi(K.atai(j, d)), a = K.kekka({ j, d, s: 0 }), b = K.kekka({ j, d, s }); return `<tr><th scope="row">${K.JI[j]} ${d === 'a' ? '3 日平均' : K.HYO[j][d][0]}</th><td>${fu(s)}</td><td>${f3(a.mama)}</td><td>${f3(b.hiita)}</td><td>${f3(b.otta)}</td></tr>`; }; $('hb').innerHTML = [...'np'].flatMap(j => ['a', 0, 1, 2].map(d => g(j, d))).join('');
  const r = [...K.HYO.n, ...K.HYO.p]; $('hs').innerHTML = r[0][1].map((_, i) => `<tr><th scope="row">${i % 16 || 16}</th>${r.map(q => `<td>${f1(q[1][i])}</td>`).join('')}</tr>`).join(''); }
const modosu = () => { $('li').hidden = true; S = K.fromHash(location.hash); hyoji(500); };
addEventListener('popstate', modosu); addEventListener('hashchange', () => { if (location.hash.replace(/^#/, '') !== K.toHash(S)) modosu(); });
$('re').onclick = () => kimeru(K.HAJIME());
$('co').onclick = async () => {
  const h = K.toHash(S), u = KOUKAI_URL + (h ? '#' + h : ''), b = $('co');
  b.textContent = 'リンクをコピー'; $('yo').textContent = '';
  try { await navigator.clipboard.writeText(u); b.textContent = $('yo').textContent = 'コピーしました'; setTimeout(() => { b.textContent = 'リンクをコピー'; }, 2000); }
  catch { const i = $('li'); i.hidden = false; i.value = u; i.focus(); i.select(); }
};
const hakaru = () => { const b = $('zu').getBoundingClientRect(); W = b.width; H = b.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); };
hakaru(); hyoji(0); new ResizeObserver(() => { hakaru(); egaku(); }).observe($('zu')); document.fonts.ready.then(egaku);
}
