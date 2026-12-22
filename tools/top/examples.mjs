// トップの例の面 3 つの数字を、その頁が開いた時点に出す例の値と同じ入力・同じ関数から作る（yorozu-plans D2019・DESIGN 4.2。手で書かない）
// 使い方: node tools/top/examples.mjs          … data/top-examples.json を書き直す（その後 node tools/build-top.mjs）
//         node tools/top/examples.mjs --check  … 違えば終了コード 1（tests/top-examples.test.mjs も同じ比べ方）
// 入力は、隣の repo の画面の script（EXAMPLE・defaults()）から読む。計算はその repo の計算のファイルを動かす。隣の場所は sync-common の projectsOf（YOROZU_PROJECTS で替えられる）
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { projectsOf } from '../sync-common.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const FILE = join(ROOT, 'data', 'top-examples.json');
const require = createRequire(import.meta.url);
const comma = (n) => {
  if (!Number.isFinite(n)) throw new Error('トップの例の答えが数にならない（例の値の読み取りを確かめる）');
  return Math.round(n).toLocaleString('ja-JP');
};
const man = (n) => (n / 10000).toLocaleString('ja-JP') + '万円';
// 画面の script の「var EXAMPLE = {…};」と、続く「EXAMPLE.欄 = 式;」の行を値にする（now は開いた日）
function exampleOf(src, now) {
  const m = src.match(/var EXAMPLE = (\{[^\n]*\});/);
  if (!m) throw new Error('var EXAMPLE = {…}; が無い');
  const sets = [...src.matchAll(/^\s*(EXAMPLE\.\w+ = [^\n]*;)$/gm)].map((x) => x[1]);
  return vm.runInNewContext(`var EXAMPLE = ${m[1]};\n${sets.join('\n')}\nEXAMPLE`, { now });
}
const ROWS = [
  { href: '/seido-keisan/juminzei/', field: 'jumin', name: '住民税', go: '自分の数字で計算する', of(dir) {
    const d = join(dir, 'seido-keisan'), ex = exampleOf(readFileSync(join(d, 'juminzei', 'app.js'), 'utf8').replace(/\r/g, ''), new Date());
    const J = require(join(d, 'lib', 'juminzei.js')), V = require(join(d, 'lib', 'juminzei-values.js'));
    return { if: `年収${man(ex.income)}なら、年`, value: comma(J.calc(J.normalizeInput(ex), V.CURRENT).total) };
  } },
];
export const REPOS = ['seido-keisan'];
export const examples = (dir = projectsOf(ROOT)) => ROWS.map(({ of, ...r }) => ({ ...r, ...of(dir) }));
export const have = (dir = projectsOf(ROOT)) => REPOS.every((r) => existsSync(join(dir, r)));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const want = JSON.stringify(examples(), null, 2) + '\n', had = existsSync(FILE) ? readFileSync(FILE, 'utf8').replace(/\r/g, '') : '';
  if (want === had) console.log('data/top-examples.json は最新');
  else if (process.argv.includes('--check')) { console.log('data/top-examples.json が、頁の例の値と違う。node tools/top/examples.mjs を実行する'); process.exit(1); }
  else { writeFileSync(FILE, want); console.log(want); }
}
