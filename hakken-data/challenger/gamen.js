{
const $ = i => document.getElementById(i), K = Keisan, svg = $('s'), NS = 'http://www.w3.org/2000/svg';
const KOUKAI_URL = document.querySelector('link[rel=canonical]').href;
const f1 = n => n.toFixed(1), hizuke = s => { const [y, m, d] = s.split('-').map(Number); return `${y} 年 ${m} 月 ${d} 日`; };
let S = K.fromHash(location.hash), W = 0, H = 0, BA = [];
svg.innerHTML = '<g id="ji"></g><g id="te"></g><circle id="wk" class="wk"/>';
K.KAI.forEach(() => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 't'); $('te').append(c); });
const TE = [...$('te').children];
function egaku() {
  const na = W < 600, f = S.j === 'f', x0 = na ? 52 : 72, x1 = W - (na ? 16 : 28), ue = 84, ji = H - 84, X = t => x0 + (t - 25) / 60 * (x1 - x0), dan = f ? 4 : 2, g = (ji - ue) / (dan + .8), Y = n => n ? ji - (n + 1.3) * g : ji - .9 * g, R = W < 350 ? 4.3 : na ? 5 : 7.5;
  let h = `<text x="${na ? 12 : 20}" y="27">${f ? 'フィールド継ぎ目の O リングの損傷件数' : 'すべての継ぎ目の O リングの損傷の有無'}</text>`;
  for (let i = 0; i < dan; i++) h += (i ? `<line class="sen" x1="${x0}" x2="${x1}" y1="${f1(ji - (i + .8) * g)}" y2="${f1(ji - (i + .8) * g)}"/>` : '') + `<text class="u" x="${x0 - 10}" y="${f1(Y(i) + 5)}" text-anchor="end">${f ? i + ' 件' : i ? 'あり' : 'なし'}</text>`;
  h += `<line class="sk" x1="${f1(X(65.5))}" x2="${f1(X(65.5))}" y1="64" y2="${ji}"/><line class="jk" x1="${x0}" x2="${x1}" y1="${ji}" y2="${ji}"/>`;
  for (let t = 30; t <= 80; t += 10) h += `<line class="jk" x1="${f1(X(t))}" x2="${f1(X(t))}" y1="${ji}" y2="${ji + 6}"/><text class="u" x="${f1(X(t))}" y="${ji + 23}" text-anchor="middle">${t}</text>`;
  for (let c = 0; c <= 25; c += 5) if (c % 10 === 0) h += `<text class="u" x="${f1(X(c * 1.8 + 32))}" y="${ji + 47}" text-anchor="middle">${c}</text>`;
  h += `<text class="u" x="${x0 - 10}" y="${ji + 23}" text-anchor="end">°F</text><text class="u" x="${x0 - 10}" y="${ji + 47}" text-anchor="end">°C</text>`;
  h += `<text class="ku2" x="${f1(X(65.5) - 7)}" y="77" text-anchor="end">65 °F 以下</text><text class="ku2" x="${f1(X(65.5) + 7)}" y="77">66 °F 以上</text>`; h += `<text x="${f1((x0 + x1) / 2)}" y="${ji + 71}" text-anchor="middle">継ぎ目の温度</text>`; const xj = X(K.JIKO); h += `<line class="ji" x1="${f1(xj)}" x2="${f1(xj)}" y1="44" y2="${ji}"/><text class="jj" x="${f1(xj + 8)}" y="57">1986 年 1 月 28 日</text><text class="jj" x="${f1(xj + 8)}" y="77">31 °F</text>`;
  $('ji').innerHTML = h;
  // 同じ段で近い点は、縦にずらす。23 回の全部で場所を決めるので、「損傷があった回のみ」でも同じ場所
  const ok = []; BA = [];
  K.KAI.map((d, i) => i).sort((a, b) => K.KAI[a].t - K.KAI[b].t || a - b).forEach(i => { const d = K.KAI[i], n = K.atai(d, S.j), x = X(d.t), s = R * 2 + 4, y = [0, -1, 1, -2, 2, -3, 3].map(k => Y(n) + k * s / 1).find(y => ok.every(o => Math.hypot(o[0] - x, o[1] - y) >= s - .1)) ?? Y(n); ok.push([x, y]); BA[i] = [x, y]; });
  const m = new Set(K.mieru(S));
  TE.forEach((c, i) => { c.setAttribute('r', R); c.style.transform = `translate(${f1(BA[i][0])}px,${f1(BA[i][1])}px)`; c.setAttribute('class', `t${K.atai(K.KAI[i], S.j) ? ' ar' : ''}${m.has(i) ? '' : ' ki'}`); });
  const w = $('wk'); w.style.display = S.p < 0 ? 'none' : ''; if (S.p >= 0) { w.setAttribute('cx', f1(BA[S.p][0])); w.setAttribute('cy', f1(BA[S.p][1])); w.setAttribute('r', R + 5); }
  const k = K.kazu(S.j);
  svg.setAttribute('aria-label', `${f ? 'フィールド継ぎ目の O リングの損傷件数' : 'すべての継ぎ目の O リングの損傷の有無'}と、継ぎ目の温度の図。${S.v === 's' ? `損傷があった ${m.size} 回。` : '23 回。'}65 °F 以下は ${k.hiku[1]} 回中 ${k.hiku[0]} 回、66 °F 以上は ${k.taka[1]} 回中 ${k.taka[0]} 回に損傷。事故の日の温度は 31 °F`);
}
function hyoji() {
  const o = (i, s) => { $(i).textContent = s; }, a = S.v === 'a', k = K.kazu(S.j), t = ([n, m]) => a ? `${m} 回中 ${n} 回` : `${n} 回`, m = K.mieru(S), d = K.KAI[S.p];
  $('vs').checked = !a; $('va').checked = a; $('jf').checked = S.j === 'f'; $('jz').checked = S.j === 'z';
  o('hs', S.j === 'f' ? 'フィールド継ぎ目に損傷があった回数' : 'どこかの継ぎ目に損傷があった回数');
  o('ha', a ? 'すべての回（23 回）' : `損傷があった回のみ（${m.length} 回）`); o('p1', t(k.hiku)); o('p2', t(k.taka));
  o('kn', d ? d.na : '点を押すと記録が出ます'); $('kn').className = d ? 'su' : 'su an'; const at = m.indexOf(S.p); $('mo').disabled = at <= 0; $('tg').disabled = at === m.length - 1;
  o('r1', d ? hizuke(d.hi) : '—'); o('r2', d ? `${d.t} °F（${K.cel(d.t).toFixed(1)} °C）` : '—'); o('r3', d ? (d.na === K.NA ? '記録なし' : d.n ? `損傷 ${d.n} 件` : '損傷なし') : '—');
  o('r4', d ? ([d.e && '浸食', d.b && 'ガスの吹き抜け', d.h && (d.e || d.b ? '熱の跡' : '熱の跡だけ')].filter(Boolean).join('、') || (d.na === K.NA ? '記録なし' : '損傷なし')) : '—');
  egaku();
}
const ichi = K.r; [['q1', 's', 'f'], ['q2', 'a', 'f'], ['q3', 'a', 'z']].forEach(([i, v, j]) => { $(i).textContent = ichi({ v, j }).toFixed(2).replace('-', '−'); });
{ const [p, lo, hi] = K.mikomi(K.field(), K.JIKO).map(v => v * 100); $('mk').textContent = f1(p); $('mh').textContent = `${lo.toFixed(0)}〜${hi.toFixed(0)}`; }
const yomu = t => { $('yo').textContent = t; };
function kimeru(o) {
  S = { ...S, ...o }; if (S.p >= 0 && !K.mieru(S).includes(S.p)) S.p = -1; const h = K.toHash(S);
  if (h !== location.hash.replace(/^#/, '')) { $('li').hidden = true; try { history.pushState(null, '', h ? '#' + h : location.pathname + location.search); } catch { location.hash = h; } }
  hyoji(); yomu('p' in o && S.p >= 0 ? ['kn', 'r1', 'r2', 'r3', 'r4'].map(i => $(i).textContent).join('、') : `${$('ha').textContent}。65 °F 以下 ${$('p1').textContent}、66 °F 以上 ${$('p2').textContent}`);
  window.yzUsed?.();
}
const modosu = () => { $('li').hidden = true; S = K.fromHash(location.hash); hyoji(); };
addEventListener('popstate', modosu); addEventListener('hashchange', () => { if (location.hash.replace(/^#/, '') !== K.toHash(S)) modosu(); });
$('vs').onchange = () => kimeru({ v: 's' }); $('va').onchange = () => kimeru({ v: 'a' }); $('jf').onchange = () => kimeru({ j: 'f' }); $('jz').onchange = () => kimeru({ j: 'z' });
const okuru = d => { const m = K.mieru(S), at = m.indexOf(S.p); kimeru({ p: m[at < 0 ? 0 : Math.max(0, Math.min(m.length - 1, at + d))] }); };
$('mo').onclick = () => okuru(-1); $('tg').onclick = () => okuru(1);
svg.onclick = e => { const b = svg.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, a = K.mieru(S).map(i => [Math.hypot(BA[i][0] - x, BA[i][1] - y), i]).sort((p, q) => p[0] - q[0])[0]; kimeru({ p: a[0] < 28 ? a[1] : -1 }); };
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
