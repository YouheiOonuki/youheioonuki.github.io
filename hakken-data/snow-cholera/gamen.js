{
const $ = i => document.getElementById(i), K = Keisan, svg = $('s');
const KOUKAI_URL = document.querySelector('link[rel=canonical]').href;
const f1 = n => n.toFixed(1), su = n => n.toLocaleString('en-US');
let S = K.fromHash(location.hash), W = 0, H = 0, ima = '';
const TANI = { nk: '死者数（人）', rk: '家 1 万軒あたりの死者数（人）', nc: '死者数（人）', rc: '人口 1 万人あたりの死者数（人）' };
const nagasa = o => K.atai(o, S) / Math.max(...K.hyo(S).map(p => K.atai(p, S)));
function egaku() {
  if (W < 200) return;   // 幅がまだ決まっていない時は描かない（決まると ResizeObserver が描く）
  const na = W < 600, x0 = na ? 14 : 28, T = K.narabi(S), ue = 48, g = (H - ue - 12) / 3, ya = na ? 20 : 24, bh = Math.max(24, Math.min(110, g - ya - (na ? 40 : 54))), wm = W - x0 - (na ? 88 : 124), wi = W - x0 - (na ? 152 : 172), hm = Math.max(...T.map(o => o.h)), ie = S.m === 'k';
  if (ima !== S.m) { // 行を作り直すのは、まとめ方を替えた時だけ。ほかは同じ行が動く
    ima = S.m; const p = (i, w) => `<pattern id="${i}" width="${w}" height="${w}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${w}" height="${w}" style="fill:var(--zu)"/><rect width="${w / 2}" height="${w}" style="fill:var(--ao)"/></pattern>`;
    svg.innerHTML = `<defs>${p('ha1', 7)}${p('ha2', 22)}</defs><text id="ta"></text>` + K.hyo(S).map(o => `<g class="gy" id="g-${o.i}"><text class="na">${o.na}</text><rect class="bo ${o.i}"/><g class="at"><text></text></g><rect class="ie"/><text class="ht">${ie ? '家' : '人口'} ${su(o.h)} ${ie ? '軒' : '人'}</text></g>`).join('');
  }
  $('ta').textContent = TANI[S.v + S.m]; const A = (e, o) => { for (const k in o) e.setAttribute(k, o[k]); }; A($('ta'), { x: x0, y: 28, class: 'ht' });
  T.forEach((o, i) => {
    const e = $('g-' + o.i), w = nagasa(o) * wm, u = ya + bh + 10, wh = o.h / hm * wi; e.style.transform = `translate(0,${f1(ue + i * g)}px)`;
    A(e.querySelector('.na'), { x: x0, y: 14 }); { const n = e.querySelector('.na'), mx = W - x0 - 4; n.removeAttribute('textLength'); if (n.getComputedTextLength() > mx) A(n, { textLength: mx, lengthAdjust: 'spacingAndGlyphs' }); }; const b = e.querySelector('.bo'); A(b, { x: x0, y: ya, height: f1(bh), width: f1(w) }); b.style.width = f1(w) + 'px';
    const t = e.querySelector('.at'); t.style.transform = `translate(${f1(x0 + w + 9)}px,${f1(ya + bh / 2 + 8)}px)`; t.firstChild.textContent = S.v === 'n' ? su(o.d) : f1(o.r);
    A(e.querySelector('.ie'), { x: x0 + .75, y: f1(u), height: 9, width: f1(wh) }); A(e.querySelector('.ht'), { x: f1(x0 + wh + 9), y: f1(u + 10) });
  });
  svg.setAttribute('aria-label', `${TANI[S.v + S.m]}の横棒。多い順に、` + T.map(o => `${o.na} ${S.v === 'n' ? su(o.d) : f1(o.r)}`).join('、'));
}
function hyoji() {
  const o = (i, s) => { $(i).textContent = s; }, k = S.m === 'k', R = K.hi(S), mi = s => s.replace('の水', '');
  $('vn').checked = S.v === 'n'; $('vr').checked = S.v === 'r'; $('mk').checked = k; $('mc').checked = !k; o('vt', k ? '1 万軒あたり' : '人口 1 万人あたり');
  o('dm', k ? '水道会社別' : '地区別'); document.title = $('dm').parentNode.textContent + '｜yorozu-craft';
  o('ha', (S.v === 'n' ? '死者数' : k ? '1 万軒あたりの死者数' : '人口 1 万人あたりの死者数') + 'の比');
  R.forEach((r, i) => { $('l' + (i + 1)).innerHTML = `${mi(r.a)}<br>÷ ${mi(r.b)}`; o('p' + (i + 1), r.x.toFixed(1) + ' 倍'); });
  egaku();
}
for (const [i, m] of [['h1', 'k'], ['h2', 'c']]) $(i).innerHTML = K.hyo({ m }).map(o => `<tr><th>${o.na}</th><td>${su(o.d)}</td><td>${su(o.h)}</td><td>${f1(o.r)}</td></tr>`).join('');
function kimeru(o) {
  S = { ...S, ...o }; const h = K.toHash(S);
  if (h !== location.hash.replace(/^#/, '')) { $('li').hidden = true; try { history.pushState(null, '', h ? '#' + h : location.pathname + location.search); } catch { location.hash = h; } }
  hyoji(); $('yo').textContent = svg.getAttribute('aria-label');
  window.yzUsed?.();
}
const modosu = () => { $('li').hidden = true; S = K.fromHash(location.hash); hyoji(); };
addEventListener('popstate', modosu); addEventListener('hashchange', () => { if (location.hash.replace(/^#/, '') !== K.toHash(S)) modosu(); });
$('vn').onchange = () => kimeru({ v: 'n' }); $('vr').onchange = () => kimeru({ v: 'r' }); $('mk').onchange = () => kimeru({ m: 'k' }); $('mc').onchange = () => kimeru({ m: 'c' });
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
