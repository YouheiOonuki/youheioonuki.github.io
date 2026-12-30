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
  assert.deepEqual(tate('challenger').map(r => [r[0].replace('-', ''), +r[1], +r[2]]), tsv('challenger.tsv').filter(r => r[9] === '1').map(r => [r[0].replace('-', ''), +r[2], +r[3]]));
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
  for (const n of NA) { const m = M(n), t = Kami.sensei(m, '', 'u'); assert.deepEqual([m.toi.length, m.kotae.length, m.kaki.length], [3, 3, m.zu.length], n); assert.match(m.toi[2], /か。|書く。/, n); assert.match(t, /<circle|<rect/, n); assert.doesNotMatch(t, /NaN|undefined|Infinity/, n); }
});

test('ボタンと部品が、紙のあるページにだけある', () => {
  for (const n of NA) { const h = R(`hakken-data/${n}/index.html`); assert.match(h, /<button class="li" id="kami-bs">配る 1 枚を印刷<\/button>/, n); assert.match(h, /id="kami-bt"/, n); assert.match(h, /<p id="kami-tan">(中学|高校)[^<]+<\/p>/, n); assert.match(h, /\.\.\/kami\.css.*keisan\.js.*gamen\.js.*mondai\.js.*\.\.\/kami\.js/s, n); }
  assert.doesNotMatch(R('hakken-data/keeling-1958/index.html'), /kami/);
});
