{
const $ = i => document.getElementById(i), K = Keisan, svg = $('s');
const KOUKAI_URL = document.querySelector('link[rel=canonical]').href;
const f1 = n => n.toFixed(1), pc = v => v.toFixed(2) + '%', su = n => n.toLocaleString('en-US'), fu = v => (v < -.004 ? '−' : v > .004 ? '+' : '') + Math.abs(v).toFixed(2);
const ymj = c => `${K.nen(c)} 年 ${K.tsuki(c)} 月`;
let S = K.fromHash(location.hash), W = 0, H = 0, hiki = null; // hiki: 線を引いている間の、始める前の状態
function wari() { const na = W < 600; return { na, x0: na ? 49 : 56, x1: W - (na ? 22 : 30), ue: S.v === 'm' ? 78 : 62, ji: H - 34, max: S.v === 'm' ? 35 : 20, dan: S.v === 'm' ? 10 : 5, n: S.v === 'm' ? K.N : K.NEN.length }; }
const Xof = q => i => q.x0 + i / q.n * (q.x1 - q.x0);
function egaku() {
  const q = wari(), X = Xof(q), Y = v => q.ji - v / q.max * (q.ji - q.ue), na = q.na; let h = '';
  for (let v = 0; v <= q.max; v += q.dan) h += `<line class="${v ? 'sen' : 'jk'}" x1="${q.x0}" x2="${q.x1}" y1="${f1(Y(v))}" y2="${f1(Y(v))}"/><text class="u" x="${q.x0 - 7}" y="${f1(Y(v) + 5)}" text-anchor="end">${v}${v + q.dan > q.max ? '%' : ''}</text>`;
  const nenji = (i, t) => { h += `<text class="u" x="${f1(X(i))}" y="${q.ji + 24}" text-anchor="middle">${t}</text>`; };
  let fuda = ''; const te = (x, y, a, t, an, sumi = '') => { h += `<line class="te${sumi}" x1="${f1(x)}" x2="${f1(x)}" y1="${f1(y)}" y2="${q.ji}"/>`; fuda += t.map((s, i) => `<text class="tj fu${sumi}" x="${f1(x + a)}" y="${f1(y + 14 + 19 * i)}" text-anchor="${an}">${s}</text>`).join(''); };
  if (S.v === 'm') {
    for (let y = 0; y <= 8; y++) { h += `<line class="me" x1="${f1(X(y * 12))}" x2="${f1(X(y * 12))}" y1="${q.ji}" y2="${q.ji + 6}"/>`; if (y < 8) nenji(y * 12 + (y || W > 350 ? 6 : 4), na ? (y ? String(41 + y) : '1841') : 1841 + y); }
    const r = K.kugiru(S), P = i => 100 * K.TSUKI[i][1] / K.TSUKI[i][0], naka = r && S.w !== 'a' ? new Set([...r.m.ix, ...r.u.ix]) : null;
    if (naka) { const a = r.m.ix[0], b = r.u.ix.at(-1) + 1; h += `<rect class="ob" x="${f1(X(a))}" y="${q.ue}" width="${f1(X(b) - X(a))}" height="${f1(q.ji - q.ue)}"/>`; }
    const sen = (a, b, c) => { let d = '', t = 'M'; for (let i = a; i <= b; i++) { if (i === K.KAKE) { t = 'M'; continue; } d += `${t}${f1(X(i + .5))} ${f1(Y(P(i)))}`; t = 'L'; } return `<path class="or ${c}" d="${d}"/>`; };
    h += sen(0, K.N - 1, naka ? 'us' : ''); if (naka) h += sen(r.m.ix[0], r.u.ix.at(-1), '');
    K.TSUKI.forEach((t, i) => { if (t) h += `<circle class="tn${naka && !naka.has(i) ? ' us' : ''}" cx="${f1(X(i + .5))}" cy="${f1(Y(P(i)))}" r="${na ? 1.9 : 3}"/>`; });
    { const migi = S.c <= 76; te(X(76.5), q.ue + 3, migi ? 6 : -6, W < 430 ? ['手洗い', 'の開始', '1847 年', '5 月'] : na ? ['手洗いの', '開始', '1847 年 5 月'] : ['手洗いの開始', '1847 年 5 月半ば'], migi ? 'start' : 'end'); }
    if (r) {
      const x = X(S.c), a = X(r.m.ix[0]), b = X(r.u.ix.at(-1) + 1), ym = Y(r.m.p), yu = Y(r.u.p);
      h += `<line class="ku1" x1="${f1(x)}" x2="${f1(x)}" y1="50" y2="${q.ji}"/><line class="he" x1="${f1(a)}" x2="${f1(x)}" y1="${f1(ym)}" y2="${f1(ym)}"/><line class="he" x1="${f1(x)}" x2="${f1(b)}" y1="${f1(yu)}" y2="${f1(yu)}"/>`;
      // 前と後の字は札のすぐ下。値が入らない幅では字だけ
      const f = (k, p, e, w) => { fuda += `<text class="hn" x="${f1(x + (e ? -7 : 7))}" y="70" text-anchor="${e ? 'end' : 'start'}">${k}${!na && w > 112 ? ' ' + pc(p) : ''}</text>`; }; f('前', r.m.p, 1, x); f('後', r.u.p, 0, W - x);
    }
    svg.setAttribute('aria-label', `第一産科の月ごとの死亡率の折れ線。1841 年 1 月から 1849 年 3 月。いちばん高い月は 1842 年 12 月の 31.4%。1841 年 12 月は数が無い。${r ? `${ymj(S.c)}で区切ると、前 ${pc(r.m.p)}、後 ${pc(r.u.p)}` : '区切りは無い'}`);
  } else {
    const [a, z] = K.KIKAN[S.k], r = K.nenbetsu(S.k), i0 = a - 1833, i1 = z - 1832, x = na ? 49 : 56;
    h += `<rect class="ob" x="${f1(X(i0))}" y="${q.ue}" width="${f1(X(i1) - X(i0))}" height="${f1(q.ji - q.ue)}"/>`;
    for (let i = 0; i <= 26; i++) { const y = 1833 + i; h += `<line class="me" x1="${f1(X(i))}" x2="${f1(X(i))}" y1="${q.ji}" y2="${q.ji + 5}"/>`; if (i < 26 && y % 5 === 0) nenji(i + .5, y); }
    const p = (r, j) => 100 * r[2 + 2 * j] / r[1 + 2 * j], R = na ? 3.2 : 4.5;
    for (const j of [1, 0]) h += `<path class="or${j ? ' o2' : ''}" d="${K.NEN.map((r, i) => `${i ? 'L' : 'M'}${f1(X(i + .5))} ${f1(Y(p(r, j)))}`).join('')}"/>` + K.NEN.map((r, i) => `<circle class="${j ? 't2' : 'tn'}" cx="${f1(X(i + .5))}" cy="${f1(Y(p(r, j)))}" r="${R}"/>`).join('');
    te(X(7.78), Y(19.6), -7, na ? ['医学生は', '第一産科だけに'] : ['医学生は第一産科だけに', '1840 年 10 月'], 'end', ' sm'); te(X(14.37), Y(19.6), 7, na ? ['手洗いの開始', '1847 年 5 月'] : ['手洗いの開始', '1847 年 5 月半ば'], 'start');
    h += `<line class="he" x1="${f1(X(i0))}" x2="${f1(X(i1))}" y1="${f1(Y(r.p))}" y2="${f1(Y(r.p))}"/><line class="he h2" x1="${f1(X(i0))}" x2="${f1(X(i1))}" y1="${f1(Y(r.q))}" y2="${f1(Y(r.q))}"/>`;
    const g = na ? 132 : 190; [['第一産科', 0], ['第二産科', 1]].forEach(([t, j]) => { const u = x + j * g; h += `<line class="or${j ? ' o2' : ''}" x1="${u}" x2="${u + 32}" y1="30" y2="30"/><circle class="${j ? 't2' : 'tn'}" cx="${u + 16}" cy="30" r="${R}"/><text x="${u + 40}" y="35">${t}</text>`; });
    if (!na) h += `<text class="u nt" x="${q.x1}" y="35" text-anchor="end">年別（1833〜1858 年）</text>`;
    svg.setAttribute('aria-label', `2 つの産科の年ごとの死亡率の折れ線。1833 年から 1858 年。${a === z ? a : a + '〜' + z} 年は、第一産科 ${pc(r.p)}、第二産科 ${pc(r.q)}`);
  }
  svg.innerHTML = h + fuda;
  const t = $('tu'); t.hidden = S.v !== 'm';
  if (!t.hidden) { const w = t.offsetWidth, x = X(S.c); t.style.left = f1(S.c ? Math.max(0, Math.min(W - w, x - w / 2)) : q.x0) + 'px'; }
}
function hyoji() {
  const m = S.v === 'm', r = m ? K.kugiru(S) : K.nenbetsu(S.k), o = (i, s) => { $(i).textContent = s; };
  $('vm').checked = m; $('vy').checked = !m; for (const w of 'acr') $('wk' + w).checked = S.w === w; for (let i = 0; i < 5; i++) $('pk' + i).checked = S.k === i;
  $('km').style.display = m ? 'flex' : 'none'; $('ky').hidden = m; $('zu').className = m ? 'm' : '';
  $('mo').disabled = !S.c; $('tg').disabled = S.c === K.N - 1;
  o('tj', S.c ? ymj(S.c) + 'から' : '区切りの線'); const t = $('tu'); t.setAttribute('aria-valuemax', K.N - 1); t.setAttribute('aria-valuenow', S.c); t.setAttribute('aria-valuetext', S.c ? ymj(S.c) + 'から後' : '区切りなし');
  const oh = (i, s) => { $(i).innerHTML = s; }, nin = (d, b) => `<span class="ku">${su(b)} 人のうち</span> <span class="ku">${su(d)} 人</span>`;
  if (m) {
    o('ha', r ? `${ymj(S.c)}で区切る` : '区切りの線を左右に動かすと、前と後を比べられます'); $('ha').className = r ? '' : 'an'; o('l1', r ? `前の ${r.m.n} か月` : '前'); o('l2', r ? `後の ${r.u.n} か月` : '後');
    o('p1', r ? pc(r.m.p) : '—'); o('p2', r ? pc(r.u.p) : '—'); oh('n1', r ? nin(r.m.d, r.m.b) : '\u00a0'); oh('n2', r ? nin(r.u.d, r.u.b) : '\u00a0');
    o('d1', '前から後への差'); o('e1', r ? fu(r.sa) + ' ポイント' : '—'); o('d2', `全期間（${K.zen.n} か月）`); o('e2', pc(K.zen.p));
  } else {
    const [a, z] = K.KIKAN[S.k]; o('ha', `${a === z ? a : a + '〜' + z} 年`); o('l1', '第一産科'); o('l2', '第二産科'); o('p1', pc(r.p)); o('p2', pc(r.q)); oh('n1', nin(r.d1, r.b1)); oh('n2', nin(r.d2, r.b2));
    o('d1', '第一産科 ÷ 第二産科'); o('e1', r.hi.toFixed(2) + ' 倍'); o('d2', '第一産科 − 第二産科'); o('e2', fu(r.sa) + ' ポイント');
  }
  const [dm, dn] = m ? ['月別', '（1841〜1849 年）'] : ['年別', '（1833〜1858 年）']; o('dm', dm); o('dn', dn); document.title = `ウィーン産科病院の${dm}死亡率${dn}` + '｜yorozu-craft'; if (!m) $('ha').className = '';
  egaku();
}
function yomu() { $('yo').textContent = S.v === 'm' && !S.c ? '区切りなし' : `${$('ha').textContent}、${$('l1').textContent} ${$('p1').textContent}、${$('l2').textContent} ${$('p2').textContent}`; }
function kimeru(o) {
  S = { ...S, ...o }; const h = K.toHash(S);
  if (h !== location.hash.replace(/^#/, '')) { $('li').hidden = true; try { history.pushState(null, '', h ? '#' + h : location.pathname + location.search); } catch { location.hash = h; } }
  hyoji(); yomu();
  window.yzUsed?.();
}
const modosu = () => { hiki = null; $('li').hidden = true; S = K.fromHash(location.hash); hyoji(); };
addEventListener('popstate', modosu); addEventListener('hashchange', () => { if (location.hash.replace(/^#/, '') !== K.toHash(S)) modosu(); });
$('vm').onchange = () => kimeru({ v: 'm' }); $('vy').onchange = () => kimeru({ v: 'y' });
for (const w of 'acr') $('wk' + w).onchange = () => kimeru({ w }); for (let i = 0; i < 5; i++) $('pk' + i).onchange = () => kimeru({ k: i });
const ugoku = d => kimeru({ c: K.awase(S.c + d, d) });
$('mo').onclick = () => ugoku(-1); $('tg').onclick = () => ugoku(1);
$('tu').onkeydown = e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -12, PageUp: 12, Home: -999, End: 999 }[e.key]; if (d) { e.preventDefault(); ugoku(d); } };
// 図のどこでも、押すか引くと線が来る。札をつかんだ時は、つかんだ所と線のずれを保つ
const zu = $('zu'), ichi = e => { const q = wari(), x = e.clientX - zu.getBoundingClientRect().left - hiki.zure; return K.awase((x - q.x0) / (q.x1 - q.x0) * K.N); };
zu.onpointerdown = e => {
  if (S.v !== 'm' || e.button) return; const q = wari(), fuda = e.target.closest('#tu');
  hiki = { id: e.pointerId, c: S.c, fuda: !!fuda, x: e.clientX, ugoita: false, zure: fuda ? e.clientX - zu.getBoundingClientRect().left - Xof(q)(S.c) : 0 };
  if (fuda) fuda.focus({ preventScroll: true }); if (fuda || e.pointerType === 'mouse') { zu.setPointerCapture(e.pointerId); if (!fuda) e.preventDefault(); }
};
zu.onpointermove = e => { if (!hiki || e.pointerId !== hiki.id) return; if (!hiki.ugoita && Math.abs(e.clientX - hiki.x) < 4) return; if (!hiki.ugoita) { hiki.ugoita = true; zu.setPointerCapture(e.pointerId); } const c = ichi(e); if (c !== S.c) { S = { ...S, c }; hyoji(); } };
zu.onpointerup = e => { if (!hiki || e.pointerId !== hiki.id) return; const c = hiki.ugoita || !hiki.fuda ? ichi(e) : S.c; hiki = null; kimeru({ c }); };
zu.onpointercancel = () => { if (hiki) { S = { ...S, c: hiki.c }; hiki = null; hyoji(); } };
$('re').onclick = () => kimeru(K.HAJIME());
$('co').onclick = async () => {
  const h = K.toHash(S), u = KOUKAI_URL + (h ? '#' + h : ''), b = $('co');
  b.textContent = 'リンクをコピー'; $('yo').textContent = '';
  try { await navigator.clipboard.writeText(u); b.textContent = $('yo').textContent = 'コピーしました'; setTimeout(() => { b.textContent = 'リンクをコピー'; }, 2000); }
  catch { const i = $('li'); i.hidden = false; i.value = u; i.focus(); i.select(); }
};
const hakaru = () => { const b = zu.getBoundingClientRect(); W = b.width; H = b.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); };
hakaru(); hyoji(); new ResizeObserver(() => { hakaru(); egaku(); }).observe(zu); document.fonts.ready.then(egaku);
}
