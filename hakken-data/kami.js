// 授業で配る 1 枚（生徒用）と、答えの在る先生用の 1 枚。表の数は、ページの keisan.js が持つ物だけを使う。中身は各ページの mondai.js
const Kami = (() => {
const f1 = n => n.toFixed(1), f2 = n => n.toFixed(2), mi = s => String(s).replace(/(^|[^\w])-(?=\d)/g, '$1−'), sei = n => mi(Math.round(n).toLocaleString('en'));
const wa = a => a.reduce((s, v) => s + v, 0), heikin = a => wa(a) / a.length;
const chuo = a => { const b = [...a].sort((p, q) => p - q), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };
// 最小二乗の直線 y = a + b x と、縦のずれの二乗平均の平方根
const sen = (x, y) => { const mx = heikin(x), my = heikin(y), b = wa(x.map((v, i) => (v - mx) * (y[i] - my))) / wa(x.map(v => (v - mx) ** 2)), a = my - b * mx; return { a, b, s: Math.sqrt(heikin(x.map((v, i) => (y[i] - a - b * v) ** 2))) }; };
// 目で引く直線の例。x の小さい側の n 個と残りに分け、それぞれの平均の点を通す（最小二乗法を使わない）。n が無ければ半分（表の左の列）
const han = (x, y, n = Math.ceil(x.length / 2)) => { const p = i => [heikin(i ? x.slice(n) : x.slice(0, n)), heikin(i ? y.slice(n) : y.slice(0, n))], [u, v] = [p(0), p(1)], b = (v[1] - u[1]) / (v[0] - u[0]), a = u[1] - b * u[0]; return { a, b, hazure: Math.max(...x.map((q, i) => Math.abs(y[i] - a - b * q))) }; };
const soukan = (x, y) => { const mx = heikin(x), my = heikin(y), s = (p, q) => wa(p.map((_, i) => (p[i] - (p === x ? mx : my)) * (q[i] - (q === x ? mx : my)))); return s(x, y) / Math.sqrt(s(x, x) * s(y, y)); };
const hyo = t => `<table${t.c ? ` class="${t.c}"` : ''}>${t.na ? `<caption>${t.na}</caption>` : ''}<thead>${t.ue || ''}<tr>${t.th.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${t.tr.map(r => `<tr>${r.map(d => `<td>${mi(d)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
// 同じ形の表を 2 つに割って横に並べる
const wari = (t, n = Math.ceil(t.tr.length / 2)) => [{ ...t, tr: t.tr.slice(0, n) }, { ...t, tr: t.tr.slice(n) }];
// 図の枠。mm で描く。軸: { a 左か下の端, b 右か上の端, o 太い線の間, k 細い線の間, na 名前, f 目盛りの字, kumi 目盛りの代わりの組の名 }。f が null なら目盛りの字を書かない。kaku は名前を書く線
const HW = 186, L = 18, W = 165;
function waku(g, kaki) {
  const h = g.h, U = g.y.kaku ? 9 : 3, X = v => L + (v - g.x.a) / (g.x.b - g.x.a) * W, Y = v => U + (g.y.b - v) / (g.y.b - g.y.a) * h, q = n => n.toFixed(2);
  let s = '';
  for (const [z, P, sen] of [[g.x, X, (p, c) => `<path class="${c}" d="M${q(p)} ${U}V${U + h}"/>`], [g.y, Y, (p, c) => `<path class="${c}" d="M${L} ${q(p)}H${L + W}"/>`]]) {
    const lo = Math.min(z.a, z.b), hi = Math.max(z.a, z.b), yoko = z === g.x;
    if (z.kumi) z.kumi.forEach((na, i) => { const p = P(i + .5); s += sen(P(i), 'c') + (yoko ? `<text x="${q(p)}" y="${U + h + 4.9}" text-anchor="middle">${na}</text>` : na.split('\n').map((l, j, a) => `<text x="${L - 1.5}" y="${q(p + 1.2 + (j - (a.length - 1) / 2) * 3.8)}" text-anchor="end">${l}</text>`).join('')); });
    else {
      const n = Math.round((hi - lo) / z.k);
      for (let i = 0; i <= n; i++) { const v = lo + i * z.k, m = Math.round((v - (z.kijun ?? 0)) / z.k), futo = m % Math.round(z.o / z.k) === 0; s += sen(P(v), futo ? 'c' : 'a'); if (futo && z.f !== null) { const t = mi((z.f || String)(+v.toFixed(6))); s += yoko ? `<text x="${q(P(v))}" y="${U + h + 4.9}" text-anchor="middle">${t}</text>` : `<text x="${L - 1.5}" y="${q(P(v) + 1.2)}" text-anchor="end">${t}</text>`; } }
      if (lo < 0 && hi > 0) s += sen(P(0), 'z');
    }
    if (z.kaku) { const y = yoko ? U + h + 10 : 4; s += `<text x="${L}" y="${y}">${yoko ? '横' : '縦'}軸の名前と単位</text><path class="c" d="M${L + 28} ${y + 1}h100"/>`; }
    s += z.na ? yoko ? `<text x="${L + W / 2}" y="${U + h + 9.4}" text-anchor="middle">${z.na}</text>` : `<text transform="translate(3.4 ${U + h / 2})rotate(-90)" text-anchor="middle">${z.na}</text>` : '';
  }
  s += `<path class="z" d="M${L} ${U}V${U + h}H${L + W}"/>`;
  if (kaki) s += kaki(X, Y);
  return `<svg viewBox="0 0 ${HW} ${U + h + 11}" style="--h:${U + h + 11}">${s}</svg>`;
}
const ten = (X, Y, a, c = '') => a.map(([x, y]) => `<circle class="${c}" cx="${X(x).toFixed(2)}" cy="${Y(y).toFixed(2)}" r="1.1"/>`).join('');
const ore = (X, Y, a, c = 'l') => `<path class="${c}" d="M${a.map(([x, y]) => `${X(x).toFixed(2)} ${Y(y).toFixed(2)}`).join('L')}"/>`;
const ji = (X, Y, x, y, t, k = 'start') => `<text class="r" x="${X(x).toFixed(2)}" y="${Y(y).toFixed(2)}" text-anchor="${k}">${mi(t)}</text>`;
const D = { f1, f2, mi, sei, wa, heikin, chuo, sen, han, soukan, wari, ten, ore, ji };
// 生徒用。答えに当たる物（m.kotae・m.hatten・m.chui・図の書き込み）は渡さない
const seito = m => `<section class="kami-s"><header><h1>${m.dai}</h1><p>年　　組　　番　名前　　　　　　　　　　　</p></header>
<p class="mae">${m.mae}</p><div class="hyo n${m.hyo.length}">${m.hyo.map(hyo).join('')}</div>${m.zu.map(g => waku(g)).join('')}
<ol>${m.toi.map((t, i) => `<li><b>問 ${i + 1}</b><span>${t}</span>${'<i></i>'.repeat(m.gyo[i])}</li>`).join('')}</ol><footer>出典: ${m.shutten}</footer></section>`;
const sensei = (m, tan, url) => `<section class="kami-t"><header><h1>${m.dai}</h1><p>先生用（答えの例）</p></header>
${tan ? `<p class="mae">${tan}</p>` : ''}${(m.kotaeZu || m.zu).map((g, i) => waku(g, m.kaki[i])).join('')}
<ol>${m.toi.map((t, i) => `<li><b>問 ${i + 1}</b><span>${t}</span><p>${mi(m.kotae[i])}</p>${m.hatten?.[i] ? `<p class="ha">発展（${m.hatten[i][0]}）: ${mi(m.hatten[i][1])}</p>` : ''}</li>`).join('')}</ol><h2>生徒用の紙に書いていないこと</h2><ul>${m.chui.map(t => `<li>${mi(t)}</li>`).join('')}</ul><footer>出典: ${m.shutten} <span>${url}</span></footer></section>`;
return { D, seito, sensei };
})();
if (typeof module !== 'undefined') module.exports = Kami;
else {
  // ボタンからは 1 枚だけ、ブラウザの印刷からは 2 枚とも出す
  const m = Mondai(Keisan, Kami.D), e = document.createElement('div'), dai = document.title; e.id = 'kami';
  e.innerHTML = Kami.seito(m) + Kami.sensei(m, document.getElementById('kami-tan').textContent, document.querySelector('link[rel=canonical]').href.replace('https://', ''));
  document.body.append(e); document.body.classList.add('kami-ari');
  const suru = k => { e.dataset.k = k; print(); window.yzUsed?.(); };
  document.getElementById('kami-bs').onclick = () => suru('s'); document.getElementById('kami-bt').onclick = () => suru('t');
  addEventListener('beforeprint', () => { document.title = m.dai + (e.dataset.k === 't' ? '（先生用）' : ''); });
  addEventListener('afterprint', () => { document.title = dai; delete e.dataset.k; });
}
