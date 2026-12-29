{
const $ = i => document.getElementById(i), K = Keisan, svg = $('s'), NS = 'http://www.w3.org/2000/svg';
const KOUKAI_URL = document.querySelector('link[rel=canonical]').href;
const f1 = n => n.toFixed(1), su = v => Math.round(v).toLocaleString('en-US'), fugo = v => (v < 0 ? '−' : '+') + Math.round(Math.abs(v)), gosa = v => Number.isNaN(v) ? '—' : '±' + Math.round(v);
const sa = q => Math.round(q.m) - Math.round(K.IMA);   // 画面に出る 2 つの数の引き算と合わせる
const hizuke = k => k.replace('-', ' 月 ') + ' 日', JIKU = { a: '測定した順（回目）', o: '測定した順（回目）', h: '測定した日（1879 年の月/日）', t: '時間帯', z: '像の見え方' }, RETSU = { a: '回数', o: '回数', h: '日', t: '時間帯', z: '像の見え方' };
let S = K.fromHash(location.hash), W = 0, H = 0, maeM = '';
svg.innerHTML = '<g id="ue"></g><g id="shita"></g><g id="te"></g><g id="ov"></g><g id="gu"></g>';
const TE = K.KAI.map(() => { const c = document.createElementNS(NS, 'circle'); $('te').append(c); return c; });
const LO = 299600, HI = 300100;
function egaku() {
  if (W < 200) return;   // 幅がまだ決まっていない時は描かない（決まると ResizeObserver が描く）
  const na = W < 600, x0 = !na ? 98 : innerWidth > 960 ? 90 : 84, x1 = W - (na ? 66 : 92), y0 = H - 62, y1 = 48, Y = v => y0 - (v - LO) / (HI - LO) * (y0 - y1), { x: P, w } = K.narabi(S.m), X = p => x0 + p * (x1 - x0), h2 = .5 / w, R = na ? 2.1 : 3.6;
  const Z = K.zentai(S.n, S.m), g = K.kumi(S.m, S.n), kumi = g.length > 0;
  // 凡例
  { const F = na ? 15 : 16, y = 24; let x = na ? 12 : 20, s = ''; const t = (n, h) => { s += `<text x="${f1(x + h)}" y="${y}">${n}</text>`; x += h + n.length * F + (na ? W < 350 ? 5 : 12 : 28); };
    s += `<circle class="t" cx="${x + 4}" cy="${y - 6}" r="${na ? 3 : 3.6}"/>`; t('測定', 12); s += `<line class="he" x1="${f1(x)}" x2="${f1(x + 16)}" y1="${y - 6}" y2="${y - 6}"/>`; t('平均', 21); s += `<rect class="ob" x="${f1(x)}" y="${y - 13}" width="16" height="14"/>`; t('標準誤差', 21); s += `<line class="im" style="stroke-dasharray:7 4" x1="${f1(x)}" x2="${f1(x + 18)}" y1="${y - 6}" y2="${y - 6}"/>`; t('現在の値', 23); $('ue').innerHTML = s; }
  // 目盛り、組の区切り、現在の値の線
  let s = '';
  for (let v = LO; v <= HI; v += 100) { if (Math.abs(v - K.IMA) < 40) continue; s += `<line class="ks" x1="${x0}" x2="${x1}" y1="${f1(Y(v))}" y2="${f1(Y(v))}"/>`; s += `<text class="u" x="${x0 - 8}" y="${f1(Y(v) + 5.5)}" text-anchor="end">${su(v)}</text>`; }
  s += `<line class="jk" x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}"/>`;
  const hashi = o => [X(Math.min(...o.zen.map(i => P[i])) - h2), X(Math.max(...o.zen.map(i => P[i])) + h2)];
  if (!kumi) for (const n of [1, 20, 40, 60, 80, 100]) s += `<line class="jk" x1="${f1(X(P[n - 1]))}" x2="${f1(X(P[n - 1]))}" y1="${y0}" y2="${y0 + 6}"/><text class="u" x="${f1(X(P[n - 1]))}" y="${y0 + 23}" text-anchor="middle">${n}</text>`;
  else { let saki = -99; g.forEach((o, k) => { const [a, b] = hashi(o), c = (a + b) / 2, n = S.m === 'h' ? o.na.replace('-', '/') : o.na, hw = n.length * (S.m === 'h' ? 4.8 : 8) + 5; if (S.m === 'h') { s += `<line class="jk" x1="${f1(a)}" x2="${f1(a)}" y1="${y0}" y2="${y0 + 6}"/>`; if (k) s += `<line class="ks" x1="${f1(a)}" x2="${f1(a)}" y1="${y1}" y2="${y0}"/>`; }
    if (c - hw > saki) { s += `<text class="u" x="${f1(c)}" y="${y0 + 23}" text-anchor="middle">${n}</text>`; saki = c + hw; } }); }
  s += `<text x="${f1((x0 + x1) / 2)}" y="${y0 + 48}" text-anchor="middle">${JIKU[S.m]}</text><text class="ij" x="${x0 - 8}" y="${f1(Y(K.IMA) + 5.5)}" text-anchor="end">${su(K.IMA)}</text>`;
  s += `<line class="im" x1="${x0}" x2="${W - (na ? 8 : 14)}" y1="${f1(Y(K.IMA))}" y2="${f1(Y(K.IMA))}"/>`;
  $('shita').innerHTML = s;
  TE.forEach((c, i) => { c.setAttribute('r', R); c.style.transform = `translate(${f1(X(P[i]))}px,${f1(Y(K.KAI[i].v))}px)`; c.setAttribute('class', 't' + (i >= S.n ? ' mi' : S.m === 'o' && K.HAZURE.includes(i) ? ' no' : '')); });
  // 平均と標準誤差。組が無い時は 1 回目からの移り変わり、組が在る時は組ごと
  let o = '';
  if (!kumi) { const A = []; for (let n = 1; n <= S.n; n++) { const q = K.zentai(n, S.m); A.push([X(P[n - 1]), q.m, q.se]); } const B = A.filter(q => !Number.isNaN(q[2])), p = (q, f) => q.map(r => `${f1(r[0])} ${f1(Y(f(r)))}`).join('L');
    if (B.length) o += `<path class="ob" d="M${p(B, r => r[1] + r[2])}L${p([...B].reverse(), r => r[1] - r[2])}Z"/>`; o += A.length > 1 ? `<path class="he" d="M${p(A, r => r[1])}"/>` : `<line class="he" x1="${f1(A[0][0] - 5)}" x2="${f1(A[0][0] + 5)}" y1="${f1(Y(A[0][1]))}" y2="${f1(Y(A[0][1]))}"/>`; }
  else g.forEach(q => { if (!q.n) return; const [a, b] = hashi(q), k = b - a > 8 ? 1.5 : 0; if (!Number.isNaN(q.se)) o += `<rect class="ob" x="${f1(a + k)}" width="${f1(b - a - k * 2)}" y="${f1(Y(q.m + q.se))}" height="${f1(Y(q.m - q.se) - Y(q.m + q.se))}"/>`; o += `<line class="he" x1="${f1(a + k)}" x2="${f1(b - k)}" y1="${f1(Y(q.m))}" y2="${f1(Y(q.m))}"/>`; });
  if (maeM !== S.m) { maeM = S.m; const n = $('ov').cloneNode(); $('ov').replaceWith(n); }   // まとめ方を替えた時だけ、点が動いた後に出す
  $('ov').innerHTML = o;
  // 右の端: 今の回数の平均と標準誤差、現在の値までの差
  const gx = x1 + (na ? 12 : 20), ym = Y(Z.m), yi = Y(K.IMA), e = Number.isNaN(Z.se) ? 0 : Y(Z.m) - Y(Z.m + Z.se), ku = ym + e + 3;
  let u = e ? `<line class="sr" x1="${gx}" x2="${gx}" y1="${f1(ym - e)}" y2="${f1(ym + e)}"/>` + [-1, 1].map(k => `<line class="sr" x1="${gx - 6}" x2="${gx + 6}" y1="${f1(ym + k * e)}" y2="${f1(ym + k * e)}"/>`).join('') : '';
  u += `<circle class="sb" cx="${gx}" cy="${f1(ym)}" r="3.5"/><text class="sj" x="${gx + 11}" y="${f1(ym + 1)}">${e ? gosa(Z.se) : ''}</text>`;
  if (yi - ku > 14) u += `<line class="ya" x1="${gx}" x2="${gx}" y1="${f1(ku)}" y2="${f1(yi - 9)}"/><path class="yh" d="M${gx} ${f1(yi - 2)}l-5 -9h10Z"/>`;
  u += `<text class="ij" x="${gx + 11}" y="${f1(yi - 9)}">${na ? '' : '差 '}${sa(Z)}</text>`;
  $('gu').innerHTML = u;
  svg.setAttribute('aria-label', `光の速さの測定 100 回の図。縦の軸は空気中の速さ、横の軸は${JIKU[S.m]}。はじめの ${S.n} 回の平均 ${su(Z.m)} km/s、標準誤差 ${gosa(Z.se)}、現在の値 ${su(K.IMA)} との差 ${fugo(sa(Z))}` + (kumi ? '。' + g.filter(q => q.n).map(q => `${S.m === 'h' ? hizuke(q.na) : q.na} ${su(q.m)}`).join('、') : ''));
}
const gyo = (n, q) => `<tr><td>${n}</td>${q.n ? `<td>${su(q.m)}</td><td>${gosa(q.se)}</td><td>${fugo(sa(q))}</td>` : '<td>—</td><td>—</td><td>—</td>'}</tr>`;
function hyoji() {
  const o = (i, s) => { $(i).textContent = s; }, { m, n } = S, Z = K.zentai(n, m), g = K.kumi(m, n).filter(q => m !== 'h' || q.n);
  for (const k of 'ahtzo') $('m' + k).checked = k === m; $('n').value = n; $('n').setAttribute('aria-valuetext', `${n} 回`); o('no', `${n} 回`);
  o('ha', `${n < 100 ? 'はじめの ' : ''}${n} 回${m === 'o' && n > Z.n ? `から ${n - Z.n} 回を除いた` : 'の'}平均`); o('v1', su(Z.m)); o('v2', gosa(Z.se)); o('v3', fugo(sa(Z))); o('k0', RETSU[m]);
  let r;
  if (m === 'h') { const j = [...g].sort((a, b) => a.m - b.m), na = q => `${hizuke(q.na)}（${q.n} 回）`, hi = j.filter(q => q.m < K.IMA).length; r = gyo(na(j[0]), j[0]) + gyo(na(j.at(-1)), j.at(-1)) + `<tr><td colspan="3">平均が現在の値より低い日</td><td>${hi ? hi + ' 日' : 'なし'}</td></tr>`; }
  else r = g.length ? g.map(q => gyo(`${q.na}（${q.n} 回）`, q)).join('') : [10, 50, 100].map(k => { const q = K.zentai(k, m); return gyo(m === 'o' ? `${k} 回中 ${q.n} 回` : `${k} 回`, q); }).join('');
  $('kb').innerHTML = r; egaku();
}
$('hb').innerHTML = [['すべての回', K.zentai(100, 'a')], ['外れ値を除く', K.zentai(100, 'o')], ...K.kumi('t', 100).map(q => [q.na, q]), ...K.kumi('z', 100).map(q => ['像が' + (q.na === '良' ? '良い' : q.na), q]), ...K.kumi('h', 100).map(q => [hizuke(q.na), q])].map(([n, q]) => `<tr><th scope="row">${n}</th><td>${q.n}</td><td>${su(q.m)}</td><td>${gosa(q.se)}</td><td>${fugo(sa(q))}</td></tr>`).join('');
function nokosu() {
  const h = K.toHash(S);
  if (h !== location.hash.replace(/^#/, '')) { $('li').hidden = true; try { history.pushState(null, '', h ? '#' + h : location.pathname + location.search); } catch { location.hash = h; } }
  $('yo').textContent = `${$('ha').textContent} ${$('v1').textContent} km/s、標準誤差 ${$('v2').textContent}、現在の値との差 ${$('v3').textContent}`; window.yzUsed?.();
}
// 1 回目から順に足す
let saisei = 0;
const tomeru = () => { cancelAnimationFrame(saisei); saisei = 0; $('sa').textContent = '1 回目から再生'; };
$('sa').onclick = () => {
  if (saisei) { tomeru(); return nokosu(); } $('sa').textContent = '停止'; let t0;
  const koma = t => { t0 ??= t; const n = Math.min(100, 1 + Math.floor((t - t0) / 70)); if (n !== S.n) { S = { ...S, n }; hyoji(); } if (n === 100) { tomeru(); return nokosu(); } saisei = requestAnimationFrame(koma); };
  saisei = requestAnimationFrame(koma);
};
const kimeru = o => { tomeru(); S = { ...S, ...o }; hyoji(); nokosu(); };
const modosu = () => { tomeru(); $('li').hidden = true; S = K.fromHash(location.hash); hyoji(); };
addEventListener('popstate', modosu); addEventListener('hashchange', () => { if (location.hash.replace(/^#/, '') !== K.toHash(S)) modosu(); });
$('n').oninput = () => { tomeru(); S = { ...S, n: +$('n').value }; hyoji(); }; $('n').onchange = () => kimeru({ n: +$('n').value });
for (const m of 'ahtzo') $('m' + m).onchange = () => kimeru({ m });
$('re').onclick = () => kimeru(K.HAJIME());
$('co').onclick = async () => {
  const h = K.toHash(S), u = KOUKAI_URL + (h ? '#' + h : ''), b = $('co');
  b.textContent = 'リンクをコピー'; $('yo').textContent = '';
  try { await navigator.clipboard.writeText(u); b.textContent = $('yo').textContent = 'コピーしました'; setTimeout(() => { b.textContent = 'リンクをコピー'; }, 2000); }
  catch { const i = $('li'); i.hidden = false; i.value = u; i.focus(); i.select(); }
};
const hakaru = () => { const b = $('zu').getBoundingClientRect(); W = b.width; H = b.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); };
hakaru(); hyoji(); new ResizeObserver(() => { hakaru(); egaku(); }).observe($('zu')); document.fonts.ready.then(egaku);
}
