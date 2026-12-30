// 発見の元データの、授業で配る 1 枚（hakken-data/kami.js と、1 枚ずつの mondai.js）
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ne = path.join(__dirname, '..'), R = f => fs.readFileSync(path.join(ne, f), 'utf8'), Kami = require('../hakken-data/kami.js');
const tsv = f => R('tools/hakken-data/' + f).split(/\r?\n/).filter(l => l && !l.startsWith('#')).slice(1).map(l => l.split('\t'));
const NA = ['semmelweis', 'snow-cholera', 'nightingale', 'darwin-1876', 'michelson-1879', 'galton-1886', 'michelson-morley-1887', 'leavitt-1912', 'nisshoku-1919', 'hubble-1929', 'challenger'];
const M = n => require(`../hakken-data/${n}/mondai.js`)(require(`../hakken-data/${n}/keisan.js`), Kami.D);
// 生徒用の紙の HTML から表を読む（表ごとに、行ごとに、字）
const hyo = n => [...Kami.seito(M(n)).matchAll(/<tbody>(.*?)<\/tbody>/gs)].map(t => [...t[1].matchAll(/<tr>(.*?)<\/tr>/gs)].map(r => [...r[1].matchAll(/<td>(.*?)<\/td>/gs)].map(d => d[1].replaceAll('−', '-'))));
const su = s => +String(s).replaceAll(',', ''), tate = n => hyo(n).flat();

test('紙の表が、元の表から写した tsv と同じ', () => {
  assert.deepEqual(tate('hubble-1929').map(r => [su(r[1]), su(r[2])]), tsv('hubble-1929.tsv').map(r => [+r[3], +r[4]]));
  assert.deepEqual(tate('leavitt-1912').map(r => r.map(Number)), tsv('leavitt-1912.tsv').map(r => [+r[0], +r[5], +r[2], +r[3]]));
  assert.deepEqual(tate('challenger').map(r => [r[0].replace(' ※', '').replace('-', ''), +r[1], +r[2]]), tsv('challenger.tsv').filter(r => r[9] === '1').map(r => [r[0].replace('-', ''), +r[2], +r[3]]));
  assert.deepEqual(tate('galton-1886').map(r => r.slice(1).map(Number)), tsv('galton.tsv').filter(r => /^(Above|Below|[\d.]+)$/.test(r[0])).map(r => r.slice(1, 16).map(Number)));
  assert.deepEqual(tate('darwin-1876').map(r => r.map(Number)), tsv('darwin-zea.tsv').map((r, i) => [i + 1, ...r.map(Number)]));
  assert.deepEqual(tate('michelson-morley-1887').map(r => r.slice(1).map(Number)), tsv('michelson-morley-1887.tsv').map(r => r.slice(2).map(Number)));
  assert.deepEqual(tate('michelson-1879').flatMap(r => r[1].split(' ').map(v => `${r[0]} ${+v + 299000}`)), tsv('michelson-1879.tsv').map(r => `${+r[0].slice(5, 7)}/${+r[0].slice(8)} ${r[12]}`));
  assert.deepEqual(tate('nightingale').map(r => [r[0], ...r.slice(1).map(su)]), tsv('nightingale.tsv').map(r => [`${r[0].slice(0, 4)} 年 ${+r[0].slice(5)} 月`, ...r.slice(1, 5).map(Number)]));
  assert.deepEqual(tate('semmelweis').map(r => [0, 1, 2, 4, 5].map(i => su(r[i]))), tsv('semmelweis-yearly.tsv').map(r => r.slice(0, 5).map(Number)));
  for (const r of tate('semmelweis')) for (const i of [1, 4]) assert.equal(r[i + 2], (100 * su(r[i + 1]) / su(r[i])).toFixed(1));
  const [k, c] = hyo('snow-cholera'), t9 = tsv('snow-table9.tsv').filter(r => /7 weeks/.test(r[1])), S = tsv('snow-1855.tsv'), h = R('tools/hakken-data/snow-1855.tsv').split(/\r?\n/).find(l => l.startsWith('sub_district')).split('\t'), d = h.indexOf('7w_deaths');
  assert.deepEqual(k.map(r => [su(r[2]), su(r[1])]), t9.slice(0, 3).map(r => [+r[3], +r[4]]));
  assert.deepEqual(c.map(r => [su(r[1]), su(r[2])]), ['sv_only', 'both', 'lambeth_only'].map(s => { const g = S.filter(r => r[1] === s); assert.ok(g.length, s); return [g.reduce((a, r) => a + +r[d], 0), g.reduce((a, r) => a + +r[2], 0)]; }));
  // 日食の C は論文の式から計算した値（keisan.js の計算は tests/hakken-nisshoku-1919.test.js が見る）
  const N = require('../hakken-data/nisshoku-1919/keisan.js'), [, r] = hyo('nisshoku-1919'), p = r.flatMap(x => [x.slice(0, 3), x.slice(3)]).sort((a, b) => a[0] - b[0]);
  assert.deepEqual(p.map(x => x[0]), [...new Set(tsv('eddington-1919.tsv').filter(x => x[0] === 'Sobral astrographic').map(x => x[1]))]);
  assert.deepEqual([1, 2].map(i => p.map(x => x[i])), ['s', 'b'].map(y => N.ten(y).map(v => v.toFixed(2))));
});

test('生徒用の紙に、答えと先に知らせる語が無い', () => {
  const DAME = { 'hubble-1929': /後退|ハッブル定数|ハッブルの法則|465|513|膨張/, challenger: /チャレンジャー|Challenger|事故|亡くな|割合|確率/, 'galton-1886': /回帰|近い側|0\.65|0\.46|Regression.*直線/, 'leavitt-1912': /距離を測る|光度|長いほど/, 'darwin-1876': /有意|フィッシャー|2\.6/, 'nisshoku-1919': /1\.98|1\.61|0\.93|1\.52|支持/, 'michelson-morley-1887': /エーテル|40 分の 1/, 'snow-cholera': /万軒|万人|315|軒あたり/, nightingale: /人あたり|衛生|ナイチンゲール/, 'michelson-1879': /299,7|299,79|852/, semmelweis: /産褥熱|ゼンメルワイス|死体/ };
  for (const n of NA) { const s = Kami.seito(M(n)); assert.doesNotMatch(s.replace(/<path[^>]*>|<footer>.*/gs, '').replace(/(x|y)="[^"]*"/g, ''), DAME[n], n); assert.doesNotMatch(s, /yorozu-craft|<circle|class="[lmr]"|<rect|NaN|undefined/, n); }
});

test('問いは 3 つ、答えも 3 つ。先生用に全部の答えと出典が載る', () => {
  for (const n of NA) { const m = M(n), t = Kami.sensei(m, '', 'u'); assert.deepEqual([m.toi.length, m.kotae.length, m.kaki.length], [3, 3, m.zu.length], n); assert.match(m.toi[2], /か。|書く。/, n); assert.match(t, /<circle|<rect/, n); assert.doesNotMatch(t, /NaN|undefined|Infinity|赤の|青の|赤が|青が|（赤|（青/, n); assert.equal(m.gyo.length, 3, n); }
});

test('ボタンと部品が、紙のあるページにだけある', () => {
  for (const n of NA) { const h = R(`hakken-data/${n}/index.html`); assert.match(h, /<button class="li" id="kami-bs">配る 1 枚を印刷<\/button>/, n); assert.match(h, /id="kami-bt"/, n); assert.match(h, /<p id="kami-tan">(中学|高校)[^<]+<\/p>/, n); assert.match(h, /\.\.\/kami\.css.*keisan\.js.*gamen\.js.*mondai\.js.*\.\.\/kami\.js/s, n); }
  assert.doesNotMatch(R('hakken-data/keeling-1958/index.html'), /kami/);
});

// 生徒用の紙に印刷された値だけから、答えの数を計算し直す。mondai.js・keisan.js・kami.js の計算は使わない
const wa = a => a.reduce((s, v) => s + v, 0), av = a => wa(a) / a.length, naka = a => { const b = [...a].sort((p, q) => p - q), n = b.length; return (b[Math.floor((n - 1) / 2)] + b[Math.floor(n / 2)]) / 2; };
const F = (v, k = 1) => (Math.round((v + Math.sign(v) * 1e-9) * 10 ** k) / 10 ** k).toFixed(k), I = v => Math.round(v).toLocaleString('en');
const futatsu = (x, y, n) => { const p = [av(x.slice(0, n)), av(y.slice(0, n))], q = [av(x.slice(n)), av(y.slice(n))], b = (q[1] - p[1]) / (q[0] - p[0]); return x => p[1] + b * (x - p[0]); };
const saisho = (x, y) => { const X = av(x), Y = av(y), b = wa(x.map((v, i) => (v - X) * (y[i] - Y))) / wa(x.map(v => (v - X) ** 2)); return x => Y + b * (x - X); };
const zure = (f, x, y) => x.map((v, i) => Math.abs(y[i] - f(v))), soukan = (x, y) => { const X = av(x), Y = av(y); return wa(x.map((v, i) => (v - X) * (y[i] - Y))) / Math.sqrt(wa(x.map(v => (v - X) ** 2)) * wa(y.map(v => (v - Y) ** 2))); };
const KEISAN = {
  'hubble-1929': t => { const r = t.flat(), x = r.map(a => su(a[1])), y = r.map(a => su(a[2])), c = x.filter(v => v < .9).length, f = futatsu(x, y, c), g = av(y) / av(x), h = y.filter((_, i) => x[i] === 2); assert.ok(x.every((v, i) => y[i] >= 0 || v <= .9));
    return [[y.filter(v => v < 0).length], [c, x.length - c, I(f(1) - f(0)), I(g)], [I(f(1.5)), I(1.5 * g), h.length, I(Math.min(...h)), I(Math.max(...h)), I(Math.max(...zure(f, x, y)))]]; },
  'leavitt-1912': t => { const r = t.flat(), p = r.map(a => +a[1]), l = p.map(Math.log10), y = r.map(a => +a[2]), f = futatsu(l, y, 13), n = p.map((v, i) => i).filter(i => p[i] < 30); assert.equal(n.length, 22); assert.ok(soukan(l, y) < 0 && soukan(n.map(i => l[i]), n.map(i => y[i])) < 0); assert.deepEqual([...p].sort((a, b) => a - b), p);
    return [[], [t[0].length, t[1].length, F(f(1) - f(0))], [F(f(Math.log10(50))), F(Math.max(...zure(f, l, y)))]]; },
  challenger: t => { const r = t.flat().map(a => [+a[1], +a[2]]), a = r.filter(v => v[1]), s = r.filter(v => v[0] <= 65), k = r.filter(v => v[0] > 65), c = v => F(soukan(v.map(q => q[0]), v.map(q => q[1])), 2), m = Math.min(...r.map(v => v[0]));
    return [[r.length, r.length - a.length, a.length], [s.length, s.filter(v => v[1]).length, k.length, k.filter(v => v[1]).length, c(r), c(a)], [s.length, m, m - 31]]; },
  'galton-1886': t => { const KO = Array.from({ length: 14 }, (_, i) => 61.2 + i), g = Object.fromEntries(t[0].map(r => [r[0], r.slice(1, 15).map(Number)])), X = ['64.5', '66.5', '68.5', '70.5', '72.5'], me = X.map(x => naka(g[x].flatMap((n, i) => Array(n).fill(KO[i])))), f = futatsu([64.5, 66.5, 70.5, 72.5], [me[0], me[1], me[3], me[4]], 2), s = g['71.5'], lo = KO[s.findIndex(Boolean)];
    return [me.map(v => F(v)), [...X.filter(x => g[x].filter(v => v === Math.max(...g[x])).length > 1), F(f(1) - f(0), 2)], [F(f(71.5)), wa(s), F(lo), Math.floor(f(71.5) - lo)]]; },
  'darwin-1876': t => { const r = t.flat().map(a => a.map(Number)), T = r.map(a => a[2]), J = r.map(a => a[3]), d = T.map((v, i) => v - J[i]), q = v => { const b = [...v].sort((p, q) => p - q); return b[11] - b[3]; }, u = d.filter(v => v > 0);
    return [[u.length, F(naka(T)), F(naka(J)), F(q(T), 2), F(q(J), 2)], [], [F(av(T)), F(av(J)), F(av(d)), F(Math.min(...d)), F(Math.max(...d)), F(av(u)), 15 - u.length, ...d.flatMap((v, i) => v < 0 ? [i + 1, F(-v)] : [])]]; },
  'nisshoku-1919': ([p, r]) => { const v = i => p[i][1].split('、').map(Number), A = v(0), B = v(1), c = i => r.flatMap(x => [+x[i], +x[i + 3]]), [a, b, m, n] = [A, B, c(1), c(2)].map(av), f = (...x) => F(av(x), 2);
    return [[f(a), f(b), f(m), f(n)], [f(a, b), A.length + B.length, f(...A, ...B), f(a, b, m), f(a, b, n)], [f(a, b), f(a, b, m), F(a - b, 2), F(a - m, 2)]]; },
  'michelson-morley-1887': ([r]) => { const V = r.map(a => a.slice(1).map(Number)), h = V.map(v => v.map((y, i) => y - v[0] - (v[16] - v[0]) * i / 16)), w = v => Math.max(...v) - Math.min(...v), o = h.map(v => w([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => (v[i] + v[i + 8]) / 2))), H = h.map(w); assert.ok(V[0][16] < V[0][0] && V[4][16] > V[4][0]);
    return [[], [F(H[0]), F(H[4])], [F(Math.min(...H)), F(Math.max(...H)), F(Math.min(...o)), F(Math.max(...o))]]; },
  'michelson-1879': t => { const v = t.flat().flatMap(r => r[1].split(' ').map(Number)), s = [...v].sort((a, b) => a - b), n = v.filter(x => ![620, 650, 1070].includes(x)); assert.equal(v.length, 100);
    return [[s[0], I(s[99]), v.filter(x => x >= 800 && x < 900).length], ['299,' + F(av(v)), '299,' + naka(v), v.length - n.length, '299,' + F(av(n))], [Math.round(Math.max(...v.map(x => Math.abs(x - av(v))))), Math.round(av(n) - av(v))]]; },
  nightingale: t => { const r = t.flat().map(a => [a[0], ...a.slice(1).map(su)]), z = wa(r.map(a => a[2])), w = wa(r.map(a => a[3])), m = r.reduce((a, b) => b[2] > a[2] ? b : a), mr = r.reduce((a, b) => b[2] / b[1] > a[2] / a[1] ? b : a); assert.equal(m, mr); const k = r.filter(a => a[3] > a[2]);
    return [[I(z), I(w), F(z / w), ...k.map(a => a[0])], [I(Math.min(...r.map(a => a[1]))), I(Math.max(...r.map(a => a[1]))), m[0]], [m[0], I(m[1]), I(r[23][1]), r[23][2]]]; },
  semmelweis: t => { const r = t.flat().map(a => a.map(su)), p = (a, b, i) => { const g = r.filter(v => v[0] >= a && v[0] <= b); return F(100 * wa(g.map(v => v[i + 1])) / wa(g.map(v => v[i]))); }, q = r.filter(v => v[0] > 1848).reduce((a, b) => b[3] > a[3] ? b : a);
    return [[], [p(1841, 1846, 1), p(1848, 1848, 1), p(1841, 1846, 4), p(1848, 1848, 4)], [p(1833, 1840, 1), p(1833, 1840, 4), p(1848, 1858, 1), q[0], F(q[3]), F(q[6])]]; },
  'snow-cholera': ([a, b]) => { const f = r => r.map(v => 1e4 * su(v[1]) / su(v[2])), k = f(a), c = f(b); assert.ok(su(a[2][1]) > su(a[0][1]) && k[0] > k[2]);
    return [[], [...k.map(v => F(v)), F(k[0] / k[1])], c.map(v => F(v))]; },
};
test('先生用の答えの数が、生徒用の紙の値だけから出る', () => {
  const suji = s => String(s).replaceAll('−', '-').match(/(?<![\w.])-?\d[\d,]*(?:\.\d+)?/g)?.map(v => v.replace(/,$/, '')) ?? [];
  // 計算の結果でも紙の値でもない数。1 万軒・1,000 人あたり、600 以上…の区切り、答えの目安
  const HOKA = { 'snow-cholera': ['1'], nightingale: ['1,000', '1'], 'michelson-1879': ['800', '900', '1'], challenger: ['65', '66'], 'nisshoku-1919': ['0.3'], 'galton-1886': ['1', '2'], 'hubble-1929': ['0'], 'leavitt-1912': ['1'], 'michelson-morley-1887': ['1', '2', '6', '7', '8', '9'], 'darwin-1876': ['2', '1'], semmelweis: ['2'] };
  assert.deepEqual(Object.keys(KEISAN).sort(), [...NA].sort()); let n = 0;
  for (const na of NA) {
    const m = M(na), kami = new Set(suji(Kami.seito(m).replace(/<svg.*?<\/svg>/gs, ' ').replace(/<[^>]+>/g, ' ')));
    KEISAN[na](hyo(na)).forEach((e, i) => {
      const k = suji(m.kotae[i]), zen = m.kotae[i].replaceAll('−', '-'); if (e.length) n++;
      for (const v of e) assert.ok(/月/.test(v) ? zen.includes(v) : k.includes(String(v)), `${na} 問 ${i + 1}: 紙から計算した ${v} が答えに無い（${k}）`);
      const ok = new Set([...e.flatMap(v => suji(v)), ...HOKA[na], ...suji(m.toi[i])]);
      for (const v of k) assert.ok(ok.has(v) || kami.has(v), `${na} 問 ${i + 1}: ${v} は、紙からの計算にも紙にも無い`);
    });
  }
  assert.equal(n, 28); // 残りの 5 問（ゼンメルワイス 1、スノウ 1、ダーウィン 2、マイケルソンとモーリー 1、リービット 1）は、計算した数で答えない
});
