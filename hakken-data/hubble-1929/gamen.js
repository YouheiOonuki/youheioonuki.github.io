{
const $ = i => document.getElementById(i), K = Keisan, svg = $('s'), NS = 'http://www.w3.org/2000/svg';
// 公開した後のページの URL。artifact の中では自分の外側の URL が読めないので、ここに入れる
const KOUKAI_URL = document.querySelector('link[rel=canonical]').href;
const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
const at = (e, a) => { for (const k in a) e.setAttribute(k, a[k]); };
const kaku = n => Number.isFinite(n) ? (Math.abs(n) >= 99.95 ? Math.round(n).toLocaleString('en') : n.toFixed(1)).replace('-', '−') : '—';
const sei = n => Math.round(n).toLocaleString('en').replace('-', '−');
const YOGO = {
  r: '1 パーセクは約 3.26 光年。百万パーセクの記号は Mpc。',
  v: '太陽から見た速度。遠ざかる向きがプラス。',
  k: '当時の距離は、実際より短く見積もられていた。24 個すべてに同じ数を掛ける。',
  l: '直線は原点（距離 0、速度 0）を通る。',
  c: '太陽の運動による分を、銀河の方向ごとに速度から引く。',
  f: '縦のずれの 2 乗の合計が最小になる、原点を通る直線。',
  g: '近い銀河を 9 つにまとめ、距離と速度を平均する。',
};
const slow = matchMedia('(prefers-reduced-motion:reduce)');
let S = K.fromHash(location.hash), karita = !!S.l, iro = null, W = 0, H = 0, F, semai = false;

// ---- 図の部品（1 回だけ作る）
const defs = el('defs', {}, svg), cp = el('clipPath', { id: 'cp' }, defs), cr = el('rect', {}, cp);
const waku = el('rect', { class: 'waku' }, svg), me = el('g', {}, svg);
const naka = el('g', { 'clip-path': 'url(#cp)' }, svg);
const gz = el('path', { class: 'gz' }, naka), gl1 = el('line', { class: 'gl' }, naka), gl2 = el('line', { class: 'gl' }, naka);
const r1 = el('line', { class: 'r1' }, naka), r2 = el('line', { class: 'r2' }, naka), ls = el('line', { class: 'ls' }, naka), je = el('line', { class: 'je' }, naka);
const ato = K.GINGA.map(() => el('line', { class: 'at' }, naka)), ast = K.GINGA.map(() => el('line', { class: 'at' }, naka)), yok = K.GINGA.map(() => el('line', { class: 'at' }, naka));
const fr = el('rect', { class: 'fr' }, svg);
const hit = el('rect', { id: 'hit', fill: 'transparent' }, svg);
const tg = el('g', { tabindex: 0, role: 'group', 'aria-label': '銀河' }, svg); tg.style.pointerEvents = 'none';
const ten = K.GINGA.map(() => { const g = el('g', {}, tg); return { g, c: el('circle', { class: 'tn' }, g), x: el('path', { class: 'bt1' }, g) }; });
const gt = [...Array(K.GN)].map(() => { const g = el('g', {}, tg); return { g, c: el('circle', { class: 'gc' }, g), x: el('path', { class: 'bt1' }, g) }; });
const hi = el('circle', { class: 'hi', r: 13 }, tg);
const jl = el('line', { class: 'jl' }, svg); jl.style.pointerEvents = 'none';
const te = el('g', { class: 'te', tabindex: 0, role: 'slider', 'aria-label': '直線の右の端', 'aria-valuemin': K.YMIN, 'aria-valuemax': K.YMAX }, svg); el('circle', { r: 24, fill: 'transparent' }, te); el('circle', { class: 'hd', r: 7.5 }, te);
const tags = el('g', {}, svg), kt = el('text', { id: 'kt' }, svg); tags.style.pointerEvents = kt.style.pointerEvents = 'none';

// ---- 動く値。cur が tgt を追う
let cur = null, tgt = null, raf = 0, t0 = 0, hiki = null;
function mokuhyo() {
  const p = K.ten(S.c, S.g), q = K.groupTen(S.c, S.x), b = K.ten(false, false), a = [S.k, 0, 0, S.g ? 1 : 0, S.c ? 1 : 0, K.saisho({ ...S, k: 1 }).K || 0];
  p.forEach(o => a.push(o.v)); q.forEach(o => a.push(o.r, o.v)); b.forEach(o => a.push(o.v)); return a;
}
const haba = () => K.yoko(cur[0]), X = r => F.x + r / haba() * F.w, Y = v => F.y + (K.YMAX - v) / (K.YMAX - K.YMIN) * F.h;
const iX = x => (x - F.x) / F.w * haba(), iY = y => K.YMAX - (y - F.y) / F.h * (K.YMAX - K.YMIN);
function susumu(t) {
  const d = Math.max(0, Math.min(50, t - t0)); t0 = t; const e = 1 - Math.exp(-d / 85); let nokori = 0;
  cur = cur.map((c, i) => { const n = tgt[i] - c; if (Math.abs(n) > 1e-3 * (1 + Math.abs(tgt[i]))) { nokori = 1; return c + n * e; } return tgt[i]; });
  egaku(); raf = nokori ? requestAnimationFrame(susumu) : 0;
}
function ugokasu() { tgt = mokuhyo(); if (!cur || slow.matches || document.hidden) { cur = tgt.slice(); egaku(); return; } if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(susumu); } }

const batu = (x, y, r) => `M${x - r} ${y - r}L${x + r} ${y + r}M${x - r} ${y + r}L${x + r} ${y - r}`;
const pos = i => ({ x: X(K.GINGA[i].r * cur[0]), y: Y(cur[6 + i]) }), gpos = g => ({ x: X(cur[30 + 2 * g] * cur[0]), y: Y(cur[31 + 2 * g]) });
const sen = (e, k) => at(e, { x1: X(0), y1: Y(0), x2: X(haba()), y2: Y(k * haba()) });
// 引き終わるまで、図に論文・現在・最小二乗法の線は出さない
const jib = () => !!S.l && (!hiki || !!hiki.mae), sai = () => K.deru(jib() ? S : { ...S, l: null });
function egaku() {
  if (!F) return;
  // 目盛り
  let h = ''; const T = 7, m1 = haba(), xs = m1 > 12 ? 5 : m1 > 6 ? 2 : m1 > 3 ? 1 : .5, ys = 500;
  for (let i = 0; i * xs <= m1 + 1e-6; i++) { const x = X(i * xs); if (x > F.x + F.w - 4 && i) continue; h += `<path class="fr" d="M${x} ${F.y + F.h}v-${T}M${x} ${F.y}v${T}"/><text class="me" x="${x}" y="${F.y + F.h + 20}" text-anchor="${i ? 'middle' : 'start'}">${+(i * xs).toFixed(1)}</text>`; }
  for (let v = 0; v <= K.YMAX; v += ys) { const y = Y(v); h += `<path class="fr" d="M${F.x} ${y}h${T}M${F.x + F.w} ${y}h-${T}"/><text class="me" x="${F.x - 8}" y="${y + 6}" text-anchor="end">${sei(v)}</text>`; }
  h += `<path class="fr" style="stroke-width:1" d="M${F.x} ${Y(0)}H${F.x + F.w}"/>`; me.innerHTML = h;
  // 論文・現在・最小二乗
  const m = jib(); for (const e of [gz, gl1, gl2, r1, r2]) e.style.display = m ? '' : 'none';
  if (m) { const a = K.GENZAI.cmb, b = K.GENZAI.sn; sen(gl1, a); sen(gl2, b); at(gz, { d: `M${X(0)} ${Y(0)}L${X(m1)} ${Y(a * m1)}V${Y(b * m1)}Z` }); sen(r1, K.RONBUN.kobetsu); sen(r2, K.RONBUN.group); }
  ls.style.display = sai() && Number.isFinite(K.saisho(S).K) ? '' : 'none'; sen(ls, cur[5] / cur[0]);
  // 点
  const g = cur[3];
  ten.forEach((o, i) => {
    const p = pos(i), x = S.x.has(i), r = 5.6 - 2.6 * g; at(o.c, { cx: p.x, cy: p.y, r }); o.c.style.display = x ? 'none' : ''; at(o.x, { d: batu(p.x, p.y, r - .6) }); o.x.style.display = x ? '' : 'none'; o.g.style.opacity = (x ? .6 : 1) * (1 - .5 * g);
    const q = gpos(K.GINGA[i].g); at(ast[i], { x1: p.x, y1: p.y, x2: q.x, y2: q.y }); ast[i].style.opacity = x ? 0 : .55 * g;
    at(ato[i], { x1: p.x, x2: p.x, y1: Y(K.GINGA[i].v), y2: p.y }); ato[i].style.opacity = x ? 0 : .6 * cur[4] * (1 - g);
    at(yok[i], { x1: X(K.GINGA[i].r), x2: p.x, y1: p.y, y2: p.y }); yok[i].style.opacity = x || cur[0] < 1.001 ? 0 : .42 * (1 - g);
  });
  gt.forEach((o, i) => { const p = gpos(i), z = K.naka(i).every(j => S.x.has(j)); at(o.c, { cx: p.x, cy: p.y, r: 9.5 * g }); at(o.x, { d: batu(p.x, p.y, 5) }); o.c.style.display = z ? 'none' : ''; o.x.style.display = z ? '' : 'none'; o.g.style.opacity = g; });
  const n = iro; hi.style.display = n == null ? 'none' : ''; if (n != null) { const p = S.g ? gpos(n) : pos(n); at(hi, { cx: p.x, cy: p.y, r: S.g ? 15 : 12 }); }
  // 自分の直線
  const l = S.l; for (const e of [jl, je, te]) e.style.display = l ? '' : 'none';
  kt.textContent = '';
  if (l) {
    const a = { x: X(0), y: Y(0) }, b = { x: X(l[0] * cur[0]), y: Y(l[1]) }, d = (b.y - a.y) / (b.x - a.x);
    at(jl, { x1: a.x, y1: a.y, x2: b.x, y2: b.y }); at(je, { x1: a.x, y1: a.y, x2: F.x + F.w, y2: a.y + d * F.w });
    at(te, { transform: `translate(${b.x} ${b.y})`, 'aria-valuenow': l[1], 'aria-valuetext': `距離 ${(l[0] * S.k).toFixed(2)}、速度 ${sei(l[1])}、傾き ${kaku(K.jibun(S))}` });
    if (hiki) {
      const s = `傾き ${kaku(K.jibun(S))} km/s/Mpc`; kt.textContent = s; const w = kt.getComputedTextLength() || 200, up = hiki.yubi ? 46 : 20;
      const x = Math.max(F.x + 8, Math.min(F.x + F.w - w - 8, b.x - w - 14)); at(kt, { x, y: Math.max(F.y + 26, Math.min(F.y + F.h - 10, b.y - up)) });
    }
  }
  fuda();
}
// 線の出口の札（広い画面だけ）。右へ抜ける線は枠の外、上へ抜ける線は枠の中
function fuda() {
  let t = '';
  if (jib() && !semai) for (const [k, s, c, hid] of [[K.RONBUN.group, K.RONBUN.group, 'sumi', 1], [K.RONBUN.kobetsu, K.RONBUN.kobetsu, 'sumi', 0], [(K.GENZAI.cmb + K.GENZAI.sn) / 2, '現在', 'ao', 0]]) {
    // 上へ抜ける線の札は、字の下の端の高さで線から離す。枠に入らない時は枠の外
    const m = haba(), y = Y(k * m), x1 = X(K.YMAX / k) + 9, ue = y < F.y && (hid || x1 + 32 < F.x + F.w), x = !ue ? F.x + F.w + 7 : hid ? X(iY(F.y + 30) / k) - 8 : x1;
    t += `<text class="tg${ue ? '' : ' so'}" style="fill:var(--${c})" x="${x}" y="${ue ? F.y + 24 : Math.max(F.y + 6, y + 6)}" text-anchor="${ue && hid ? 'end' : 'start'}">${s}</text>`;
  }
  tags.innerHTML = t;
}
// ---- 余白の値（順は固定: 自分、最小二乗法、論文、現在）
const li = i => document.querySelector(`#ne [data-i=${i}]`), JO = ['補正なし', '補正あり', 'グループ平均、補正なし', 'グループ平均、補正あり'];
function atai() {
  const l = jib(), f = sai(), s = K.saisho(S), bai = S.k > 1 ? `距離\u00a0${S.k}\u00a0倍` : '', put = (i, on, b, sm) => { const e = li(i); e.hidden = !on; if (b != null) { e.querySelector('b').textContent = b; const a = sm.filter(Boolean); e.querySelector('small').innerHTML = a.map((t, i) => `<span class="ku">${t}${i < a.length - 1 ? '、' : ''}</span>`).join(''); } };
  put('jib', l, kaku(K.jibun(S)), [l && S.l[2] !== K.jotai(S) ? JO[S.l[2]] + 'で引いた線' : '', bai]); li('jib').querySelector('.na').textContent = karita ? '共有された直線' : '自分の直線';
  put('sai', f, s.n ? kaku(s.K) : '—', s.n ? [`${s.n} ${S.g ? 'グループ' : '個'}`, S.c ? '補正あり' : '補正なし', bai] : ['銀河が残っていません']);
  const chu = li('chu'); chu.hidden = !(f && s.n && S.c && S.x.size); chu.textContent = `補正の量は ${S.g ? '9 グループ' : '24 個'}で計算`;
  // 論文と現在の値はいつも出す。線の見本は、図に線が在る時だけ
  for (const e of document.querySelectorAll('#ne .ron .hon')) e.toggleAttribute('hidden', !l);
}
{ const n = { ...K.RONBUN, ...K.GENZAI }; for (const e of document.querySelectorAll('#ne [data-n]')) e.textContent = kaku(n[e.dataset.n]); }
// ---- 反映
function hyoji() {
  $('c').checked = S.c; $('g0').checked = !S.g; $('g1').checked = S.g; $('k').value = Math.round(S.k * 10); $('ko').textContent = S.k + ' 倍'; $('k').setAttribute('aria-valuetext', S.k + ' 倍');
  $('jy').textContent = S.c ? '速度（km/s、太陽の運動を補正）' : '速度（km/s）';
  $('hi').textContent = S.l ? '直線を削除' : '直線を引く'; $('f').checked = sai(); tgt = mokuhyo(); if (!cur) cur = tgt.slice();
  for (const o of [...ten.filter((_, i) => S.x.has(i)), ...gt.filter((_, i) => K.naka(i).every(j => S.x.has(j)))]) tg.insertBefore(o.g, hi);
  atai(); anai(); hyo(); ugokasu();
}
function kimeru(n, rireki = true) {
  Object.assign(S, n); if (n.l) karita = false; hyoji();
  if (rireki) { const h = K.toHash(S), now = location.hash.replace(/^#/, ''); if (h !== now) { $('li').hidden = true; try { history.pushState(null, '', h ? '#' + h : location.pathname + location.search); } catch { location.hash = h; } } }
  window.yzUsed?.();
}
const modosu = () => { $('li').hidden = true; const h = location.hash; S = K.fromHash(h); karita = false; iro = null; hiki = null; hyoji(); };
addEventListener('popstate', modosu); addEventListener('hashchange', () => { if (location.hash.replace(/^#/, '') !== K.toHash(S)) modosu(); });
function hyo() { const p = K.ten(true, false); $('hy').innerHTML = K.GINGA.map((o, i) => `<tr${S.x.has(i) ? ' class="x"' : ''}><td>${o.na}${o.tsusho ? `（${o.tsusho}）` : ''}</td><td>${o.r}</td><td>${sei(o.v)}</td><td>${sei(p[i].v)}</td><td>${o.g + 1}</td></tr>`).join(''); }
// 図の左上の 1 行
let yogo = null;
function anai() {
  const e = $('iu'); let t = '', b = false;
  if (yogo) { t = YOGO[yogo]; b = true; } else if (iro != null) { b = true; const n = iro, q = K.groupTen(S.c, S.x)[n];
    if (S.g) { const na = K.naka(n); t = `${na.map(i => K.GINGA[i].tsusho || K.GINGA[i].na).join('、')}。距離 ${+(q.r * S.k).toFixed(2)}、速度 ${sei(q.v)}${na.every(i => S.x.has(i)) ? '。除外中' : ''}`; }
    else { const o = K.GINGA[n]; t = `${o.na}${o.tsusho ? `（${o.tsusho}）` : ''}。距離 ${+(o.r * S.k).toFixed(3)}、速度 ${sei(K.ten(S.c, false)[n].v)}${S.x.has(n) ? '。除外中' : ''}`; }
  } else if (S.k > 1 || hiki || S.g) t = ''; else if (!S.l) t = 'ドラッグで直線を引く'; else if (!S.x.size) t = '点を押すと除外';
  if (e.textContent !== t) e.textContent = t; e.classList.toggle('t', b);
}
const setYogo = y => { yogo = y; anai(); };
document.querySelectorAll('.yo').forEach(b => { b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && setYogo(b.dataset.y)); b.addEventListener('pointerleave', e => e.pointerType === 'mouse' && setYogo(null)); b.addEventListener('blur', () => setYogo(null)); b.addEventListener('focus', () => setYogo(b.dataset.y)); b.addEventListener('click', () => setYogo(b.dataset.y)); });
let yt = 0; const chotto = y => { setYogo(y); clearTimeout(yt); yt = setTimeout(() => setYogo(null), 5000); };

// ---- 除外
function jogai(n) { const x = new Set(S.x), I = S.g ? K.naka(n) : [n], z = I.every(i => x.has(i)); I.forEach(i => z ? x.delete(i) : x.add(i)); kimeru({ x }); }
const chikai = (p, d) => { let b = null; (S.g ? gt : ten).forEach((_, i) => { const q = S.g ? gpos(i) : pos(i), e = Math.hypot(q.x - p.x, q.y - p.y); if (e < d) { d = e; b = i; } }); return b; };
// ---- ドラッグ
const pt = e => { const r = svg.getBoundingClientRect(); return { x: Math.max(F.x, Math.min(F.x + F.w, e.clientX - r.left)), y: Math.max(F.y, Math.min(F.y + F.h, e.clientY - r.top)) }; };
// 指の位置を右の端にする。受けない位置なら、引く前の線に戻る
function owari(p) { const x = Math.round(iX(p.x) / S.k * 1000) / 1000, y = Math.round(iY(p.y)); return K.yoi(x, y) ? [x, y, K.jotai(S)] : null; }
let mada = false, yubi0 = [0, 0]; // mada: 引き終えたまま、端の丸の上に居る
function hajime(e) { if (e.button || hiki) return; if (raf) { cancelAnimationFrame(raf); raf = 0; cur = tgt.slice(); } hiki = { id: e.pointerId, s: pt(e), yubi: e.pointerType === 'touch', ugoki: false, hiita: false, mae: S.l, kar: karita }; e.currentTarget.setPointerCapture(e.pointerId); }
// 指の向き。線がもう在って、縦に近い（65 度以上）時だけ、ページ送りに渡す。初めの動きで 1 回だけ決める
function muki(x, y) { if (hiki.tate == null && (x || y)) hiki.tate = !!hiki.mae && Math.abs(y) >= Math.abs(x) * Math.tan(64.5 * Math.PI / 180); return hiki.tate; }
hit.addEventListener('touchstart', e => { const t = e.touches[0]; yubi0 = [t.clientX, t.clientY]; }, { passive: true });
hit.addEventListener('touchmove', e => { const t = e.touches[0]; if (e.touches.length === 1 && hiki && !muki(t.clientX - yubi0[0], t.clientY - yubi0[1]) && e.cancelable) e.preventDefault(); }, { passive: false });
function ugoki(e) {
  if (!hiki) { if (e.pointerType === 'mouse' && e.currentTarget === hit) { const n = chikai(pt(e), 14); hit.classList.toggle('p', n != null); if (n !== iro) { iro = n; anai(); egaku(); } } return; }
  if (e.pointerId !== hiki.id) return; const p = pt(e); if (!hiki.ugoki && Math.hypot(p.x - hiki.s.x, p.y - hiki.s.y) < 7) return;
  if (hiki.yubi && e.currentTarget === hit && muki(p.x - hiki.s.x, p.y - hiki.s.y)) return;
  hiki.ugoki = true; iro = null; const l = owari(p); hiki.hiita = !!l; S.l = l || hiki.mae; karita = l ? false : hiki.kar; atai(); anai(); egaku();
}
function hanasu(e) {
  if (!hiki || e.pointerId !== hiki.id) return; const h = hiki; hiki = null; if (h.tate) return hyoji();
  if (h.ugoki) mada = true;
  if (h.ugoki) h.hiita ? kimeru({ l: S.l }) : hyoji(); else { const n = chikai(h.s, h.yubi ? 26 : 14); iro = n; if (n != null) jogai(n); else hyoji(); if (h.yubi) { clearTimeout(it); it = setTimeout(() => { iro = null; anai(); egaku(); }, 4000); } }
}
let it = 0;
function yameru() { if (!hiki) return; S.l = hiki.mae; karita = hiki.kar; hiki = null; hyoji(); }
hit.addEventListener('pointerleave', () => { if (!hiki && iro != null) { iro = null; anai(); egaku(); } });
for (const g of [hit, te]) { g.addEventListener('pointerdown', hajime); g.addEventListener('pointermove', ugoki); g.addEventListener('pointerup', hanasu); g.addEventListener('pointercancel', yameru); }
te.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); // 線の端をつかんだ指は、縦でもページを送らない
te.addEventListener('pointerenter', e => e.pointerType === 'mouse' && !hiki && !mada && setYogo('l')); te.addEventListener('pointerleave', () => { if (!hiki) mada = false; }); te.addEventListener('pointerleave', () => yogo === 'l' && setYogo(null)); te.addEventListener('focus', () => chotto('l')); te.addEventListener('blur', () => setYogo(null));
// ---- キーボード
te.addEventListener('keydown', e => {
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return; e.preventDefault();
  const b = e.shiftKey ? 5 : 1, xm = K.yoko(S.k) / S.k, x = Math.round(Math.min(xm, S.l[0] + d[0] * b * xm / 115) * 1000) / 1000, y = Math.max(K.YMIN, Math.min(K.YMAX, S.l[1] + d[1] * b * 10));
  if (K.yoi(x, y)) kimeru({ l: [x, y, K.jotai(S)] }, false);
});
te.addEventListener('keyup', e => e.key.startsWith('Arrow') && kimeru({ l: S.l }));
tg.addEventListener('keydown', e => {
  const n = S.g ? K.GN : K.N, d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
  if (d) { e.preventDefault(); iro = iro == null ? 0 : (iro + d + n) % n; anai(); egaku(); } else if ((e.key === ' ' || e.key === 'Enter') && iro != null) { e.preventDefault(); jogai(iro); }
});
tg.addEventListener('focus', () => { if (tg.matches(':focus-visible')) { iro ??= 0; anai(); egaku(); } }); tg.addEventListener('blur', () => { iro = null; anai(); egaku(); });
// ---- 操作
$('c').onchange = e => { kimeru({ c: e.target.checked }); chotto('c'); };
$('f').onchange = e => { const on = e.target.checked, z = K.deru({ ...S, f: 0 }); kimeru({ f: on === z ? 0 : on ? 1 : 2 }); if (on) chotto('f'); };
$('g0').onchange = $('g1').onchange = () => { iro = null; kimeru({ g: $('g1').checked }); if (S.g) chotto('g'); };
$('k').oninput = e => { kimeru({ k: e.target.value / 10 }, false); chotto('k'); }; $('k').onchange = () => kimeru({});
$('hi').onclick = () => { if (S.l) kimeru({ l: null }); else { kimeru({ l: [Math.round(K.yoko(S.k) / S.k * 800) / 1000, 500, K.jotai(S)] }); egaku(); te.focus({ preventScroll: true }); } };
$('re').onclick = () => { iro = null; karita = false; kimeru(K.HAJIME()); };
$('co').onclick = async () => {
  const h = K.toHash(S), u = KOUKAI_URL + (h ? '#' + h : ''), b = $('co');
  b.textContent = 'リンクをコピー'; $('yo').textContent = '';
  try { await navigator.clipboard.writeText(u); b.textContent = 'コピーしました'; $('yo').textContent = 'コピーしました'; setTimeout(() => { b.textContent = 'リンクをコピー'; $('yo').textContent = ''; }, 2000); }
  catch { const i = $('li'); i.hidden = false; i.value = u; i.focus(); i.select(); }
};
// ---- 大きさ
function hakaru() {
  const r = $('zu').getBoundingClientRect(); W = r.width; H = r.height; semai = matchMedia('(max-width:960px)').matches; if (!W || !H) return;
  F = semai ? { x: 60, y: 32, w: W - 72, h: H - 32 - 26 } : { x: 64, y: 32, w: W - 64 - 300, h: H - 32 - 30 };
  if (F.w <= 0 || F.h <= 0) return;   // 幅が決まる前
  at(svg, { viewBox: `0 0 ${W} ${H}` }); const q = { x: F.x, y: F.y, width: F.w, height: F.h }; for (const e of [cr, waku, fr, hit]) at(e, q); hyoji();
}
const ro = new ResizeObserver(hakaru); ro.observe($('zu')); hakaru();
document.fonts?.ready.then(() => F && egaku());
}
