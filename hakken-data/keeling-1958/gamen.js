{
const $ = i => document.getElementById(i), K = Keisan, svg = $('s');
const KOUKAI_URL = document.querySelector('link[rel=canonical]').href;
const f1 = n => n.toFixed(1), tsuki = w => w === 1 ? 'そのまま' : `${w} か月`, hani = a => K.hani(a).map(([p, q]) => p === q ? `${p}` : `${p}〜${q}`).join('・');
const ZEN = K.HYO, LO = 300, HI = 434, T0 = K.NEN0, T1 = K.NEN1 + 1;
let S = K.fromHash(location.hash), M = K.matome(S), W = 0, H = 0;

// 折れ線。下がった部分は別の線にして返す
function ori(N, X, Y) {
  let n = '', s = '', d = 0;
  N.forEach((o, i) => { const p = `${f1(X(o.t))} ${f1(Y(o.v))}`; n += (i ? 'L' : 'M') + p; if (o.sa < 0) { const q = N[i - 1]; s += (d ? '' : `M${f1(X(q.t))} ${f1(Y(q.v))}`) + 'L' + p; d = 1; } else d = 0; });
  return [n, s];
}
function egaku() {
  if (W < 200) return;   // 幅がまだ決まっていない時は描かない（決まると ResizeObserver が描く）
  const na = W < 600, F = na ? 15 : 16, { w, a, b } = S, { F: ko, N, sen: l } = M;
  // 凡例。入りきらない時は 2 行にする
  let s = '', x = na ? 12 : 20, y = 24;
  for (const [c, n] of [['ge', '月ごとの値'], ['he', '移動平均'], ['sa', '下がった部分'], ['ch', '直線']]) { const h = 26 + n.length * F; if (x + h > W - 6) { x = na ? 12 : 20; y += 22; } s += `<line class="${c}" x1="${f1(x)}" x2="${f1(x + 20)}" y1="${y - 5}" y2="${y - 5}"/><text x="${f1(x + 26)}" y="${y}">${n}</text>`; x += h + (na ? 12 : 26); }
  const x0 = na ? 47 : 58, x1 = W - (na ? 12 : 24), y1 = y + (na ? 30 : 32), y0 = H - 36, X = t => x0 + (t - T0) / (T1 - T0) * (x1 - x0), Y = v => y0 - (v - LO) / (HI - LO) * (y0 - y1);
  s += `<text class="u" x="${na ? 12 : 20}" y="${f1(y1 - 6)}">ppm</text>`;
  for (let v = 320; v <= 420; v += 20) s += `<line class="ks" x1="${x0}" x2="${x1}" y1="${f1(Y(v))}" y2="${f1(Y(v))}"/><text class="u" x="${x0 - 8}" y="${f1(Y(v) + 5.5)}" text-anchor="end">${v}</text>`;
  s += `<line class="jk" x1="${x0}" x2="${x1}" y1="${y0}" y2="${y0}"/>`;
  for (let t = 1960; t <= 2020; t += na ? 20 : 10) s += `<line class="jk" x1="${f1(X(t))}" x2="${f1(X(t))}" y1="${y0}" y2="${y0 + 6}"/><text class="u" x="${f1(X(t))}" y="${y0 + 24}" text-anchor="middle">${t}</text>`;
  // 期間の外の値（うすい線）と、期間の両端
  const [zen] = ori(ZEN, X, Y), [ge] = ori(ko, X, Y), [he, sa] = ori(N, X, Y), haji = [ko[0].t, ko.at(-1).t];
  if (ko.length < ZEN.length) s += `<path class="so" d="${zen}"/>` + [a, b + 1].map(t => `<line class="kg" x1="${f1(X(t))}" x2="${f1(X(t))}" y1="${y1}" y2="${y0}"/>`).join('');
  const YL = t => l.my + l.b * (t - l.mx); s += `<line class="ch" x1="${f1(X(haji[0]))}" y1="${f1(Y(YL(haji[0])))}" x2="${f1(X(haji[1]))}" y2="${f1(Y(YL(haji[1])))}"/>`;
  if (w > 1) s += `<path class="ge" d="${ge}"/>`;
  s += `<path class="he" d="${he}"/><path class="sa" d="${sa}"/>`;
  // 左上の拡大図。期間の終わりの数年
  const nen = W < 340 ? 2 : na ? 3 : 5, p = b - nen + 1, r = K.kikan(p, b), hp = r.map(o => o.v), vl = Math.min(...hp) - 1.5, vh = Math.max(...hp) + 1.5;
  const mx0 = x0 + (na ? 12 : 26), mx1 = x0 + (x1 - x0) * (na ? .55 : .52), my0 = y1 + (y0 - y1) * (na ? .5 : .52) - 24, my1 = y1 + (na ? 4 : 6), mX = t => mx0 + (t - p) / nen * (mx1 - mx0), mY = v => my0 - (v - vl) / (vh - vl) * (my0 - my1);
  const [rx0, rx1, ry0, ry1] = [X(p) - 1, X(b + 1) + 1, Y(vl), Y(vh)];
  const rx = (rx0 + rx1) / 2, ry = (ry0 + ry1) / 2, hiki = rx0 > mx1 ? [mx1, Math.max(my1, Math.min(my0, ry)), rx0, ry] : [rx, my0 + 24, rx, ry1];   // 拡大した所と拡大図を結ぶ線
  if (hiki[3] > hiki[1] || rx0 > mx1) s += `<line class="hk1" x1="${f1(hiki[0])}" y1="${f1(hiki[1])}" x2="${f1(hiki[2])}" y2="${f1(hiki[3])}"/>`;
  s += `<rect class="hk1" x="${f1(rx0)}" y="${f1(ry1)}" width="${f1(rx1 - rx0)}" height="${f1(ry0 - ry1)}"/><rect class="mw" x="${f1(mx0)}" y="${f1(my1)}" width="${f1(mx1 - mx0)}" height="${f1(my0 - my1 + 24)}"/><line class="ks" x1="${f1(mx0)}" x2="${f1(mx1)}" y1="${f1(my0)}" y2="${f1(my0)}"/>`;
  for (let i = 0; i < nen; i++) s += (i ? `<line class="ks" x1="${f1(mX(p + i))}" x2="${f1(mX(p + i))}" y1="${f1(my1)}" y2="${f1(my0)}"/>` : '') + `<text class="u" x="${f1(mX(p + i + .5))}" y="${f1(my0 + 18)}" text-anchor="middle">${p + i}</text>`;
  // 拡大図の線は、枠の中に点が在る所だけ
  const [me, ms] = ori(N.filter(o => o.t >= p), mX, mY), [mg] = ori(r, mX, mY);
  if (w > 1) s += `<path class="ge f" d="${mg}"/>`;
  s += r.map(o => `<circle class="te" cx="${f1(mX(o.t))}" cy="${f1(mY(o.v))}" r="${na ? 1.8 : 2.6}"/>`).join('') + `<path class="he f" d="${me}"/><path class="sa f" d="${ms}"/>`;
  if (innerWidth <= 960) s += `<text class="aj" x="${x1 - 4}" y="${f1(y0 - 34)}" text-anchor="end">下がった回数 ${M.kai}</text><text class="oj" x="${x1 - 4}" y="${f1(y0 - 11)}" text-anchor="end">1 年に +${l.b.toFixed(2)} ppm</text>`;   // 狭い画面では、値の欄が図の下に外れる
  svg.innerHTML = s;
  svg.setAttribute('aria-label', `${a} 年から ${b} 年までの二酸化炭素濃度の折れ線。${w === 1 ? '月ごとの値' : `${w} か月の移動平均`}。はじめ ${N[0].v.toFixed(2)} ppm、おわり ${N.at(-1).v.toFixed(2)} ppm。前の月より下がった回数 ${M.kai}。直線の傾き 1 年あたり ${l.b.toFixed(2)} ppm`);
}
function wake() {   // 下がる月を、何か月前の月と比べているかで言う
  const { w } = S, t = M.tsuki, mae = w === 1 ? '前の月' : w % 12 ? `${w} か月前` : `${w / 12} 年前の同じ月`;
  if (!t.length) return `${w} か月の移動平均が下がるのは、加わる月の値が ${mae}より低い時だけ。`;
  return `${hani(t)} 月の値は、${mae}${w === 1 || w % 12 === 0 || K.hani(t).length > 1 ? '' : `（${hani(t.map(m => K.zurasu(m, w)))} 月）`}より低い年が多い。${w === 1 ? '' : 'その月が加わると、平均が下がる。'}`;
}
function hyoji() {
  const o = (i, s) => { $(i).textContent = s; }, { w, a, b } = S; M = K.matome(S);
  $('w').value = w; $('w').setAttribute('aria-valuetext', tsuki(w)); o('wo', tsuki(w)); $('a').value = a; $('b').value = b; o('ko', `${a}〜${b} 年`);
  $('a').parentNode.style.cssText = `--a:${(a - K.NEN0) / (K.NEN1 - K.NEN0)};--b:${(b - K.NEN0) / (K.NEN1 - K.NEN0)}`;
  o('ha', w === 1 ? '前の月より下がった回数' : `${w} か月の移動平均が下がった回数`); o('v1', M.kai); o('v2', `／ ${M.hikaku} 回中`); o('wk', wake()); o('v3', `+${M.sen.b.toFixed(2)}`);
  $('kb').innerHTML = [1, 3, 6, 12, 24].map(k => { const q = K.matome({ ...S, w: k }); return `<tr${k === w ? ' class="im"' : ''}><th scope="row">${tsuki(k)}</th><td>${q.kai}</td><td>${q.tsuki.length ? hani(q.tsuki) + ' 月' : 'なし'}</td></tr>`; }).join('');
  egaku();
}
const gyo = (a, b) => `<tr><th scope="row">${a}〜${b} 年</th><td>+${K.sen(K.kikan(a, b)).b.toFixed(2)}</td></tr>`;
$('h1').innerHTML = [1958, 1970, 1980, 1990, 2000, 2010, 2015].map(a => gyo(a, K.NEN1)).join('');
$('h2').innerHTML = [1960, 1970, 1980, 1990, 2000, 2010].map(a => gyo(a, a + 9)).join('');
$('me').innerHTML = [1, 6, 12, 18, 24].map(k => `<span style="--p:${(k - 1) / 23}">${k}</span>`).join('');
function nokosu() {
  const h = K.toHash(S);
  if (h !== location.hash.replace(/^#/, '')) { $('li').hidden = true; try { history.pushState(null, '', h ? '#' + h : location.pathname + location.search); } catch { location.hash = h; } }
  $('yo').textContent = `${$('ko').textContent}、${$('ha').textContent} ${M.kai} 回、1 年あたり ${$('v3').textContent} ppm`; window.yzUsed?.();
}
const kimeru = o => { S = { ...S, ...o }; hyoji(); };
const modosu = () => { $('li').hidden = true; S = K.fromHash(location.hash); hyoji(); };
addEventListener('popstate', modosu); addEventListener('hashchange', () => { if (location.hash.replace(/^#/, '') !== K.toHash(S)) modosu(); });
$('w').oninput = () => kimeru({ w: +$('w').value });
$('a').oninput = () => kimeru({ a: Math.min(+$('a').value, S.b - K.HABA + 1) });
$('b').oninput = () => kimeru({ b: Math.max(+$('b').value, S.a + K.HABA - 1) });
for (const i of 'wab') $(i).onchange = nokosu;
$('re').onclick = () => { kimeru(K.HAJIME()); nokosu(); };
$('co').onclick = async () => {
  const h = K.toHash(S), u = KOUKAI_URL + (h ? '#' + h : ''), b = $('co');
  b.textContent = 'リンクをコピー'; $('yo').textContent = '';
  try { await navigator.clipboard.writeText(u); b.textContent = $('yo').textContent = 'コピーしました'; setTimeout(() => { b.textContent = 'リンクをコピー'; }, 2000); }
  catch { const i = $('li'); i.hidden = false; i.value = u; i.focus(); i.select(); }
};
const hakaru = () => { const b = $('zu').getBoundingClientRect(); W = b.width; H = b.height; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); };
hakaru(); hyoji(); new ResizeObserver(() => { hakaru(); egaku(); }).observe($('zu')); document.fonts.ready.then(egaku);
}
