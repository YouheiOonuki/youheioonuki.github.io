// 道具が使われた回数（yorozu-plans ROADMAP 7.178 D468・企画書 99。K171 の 2 枝目）の門:
// (1) tools/common/used.js は、人が操作した後に結果が初めて出たときだけ 1 回、{ page, event: 'used' } を送る（入力は送らない）
// (2) 送る画面の集合 ＝ yorozu-plans docs/content-classes.csv の種類「計算・制度」「道具」の画面（面が「画面」）の集合。広告の有無は見ない（ROADMAP 7.182）
//     各リポジトリの作業コピーを読む。場所は環境変数 YOROZU_PROJECTS か、このリポジトリの git の本体（worktree でも同じ）の 1 つ上
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname, resolve, relative, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { projectsOf } from '../tools/sync-common.mjs';

const ROOT = new URL('..', import.meta.url);
const USED = readFileSync(new URL('../tools/common/used.js', import.meta.url), 'utf8');
const lf = (t) => t.replace(/\r\n/g, '\n');

// --- (1) used.js のふるまい ---
function page({ host = 'yorozu-craft.com', path = '/seido-keisan/juminzei/', beacon = true } = {}) {
  const listeners = {}, sent = [];
  const window = { addEventListener: (t, f) => { (listeners[t] = listeners[t] || []).push(f); } };
  const navigator = beacon ? { sendBeacon: (url, blob) => { sent.push({ url, blob }); return true; } } : {};
  class Blob { constructor(parts, opt) { this.text = parts.join(''); this.type = opt && opt.type; } }
  vm.runInNewContext(USED, { window, navigator, location: { hostname: host, pathname: path }, Blob });
  const fire = (t) => (listeners[t] || []).forEach((f) => f({}));
  return { window, sent, fire, listeners };
}

test('used.js: 開いただけ（操作の前）に結果が出ても送らない。操作の後の最初の 1 回だけ送り、2 回目からは送らない', () => {
  const p = page();
  p.window.yzUsed();                       // 開いたときの既定の結果・保存から戻した結果
  assert.equal(p.sent.length, 0);
  p.fire('input');
  p.window.yzUsed(); p.window.yzUsed(); p.fire('change'); p.window.yzUsed();
  assert.equal(p.sent.length, 1);
  assert.equal(p.sent[0].url, 'https://yorozu-ai.oonuki-youhei.workers.dev/v1/ping');
  assert.equal(p.sent[0].blob.type, 'text/plain');
  assert.deepEqual(JSON.parse(p.sent[0].blob.text), { page: '/seido-keisan/juminzei/', event: 'used' });
});

test('used.js: 結果を出す関数が複数ある画面（gengo・tabi-shiori など。ROADMAP 7.182）で、別々の関数から何度呼んでも 1 回の表示で 1 回だけ送る', () => {
  const p = page({ path: '/gengo/' });
  const renderConv = () => p.window.yzUsed(), renderAge = () => p.window.yzUsed(), renderTable = () => p.window.yzUsed();
  renderConv(); renderAge(); renderTable();          // 開いたときに 3 つとも描く: 送らない
  assert.equal(p.sent.length, 0);
  p.fire('input'); renderConv(); p.fire('change'); renderAge(); renderTable(); renderConv();
  assert.equal(p.sent.length, 1);
  assert.deepEqual(JSON.parse(p.sent[0].blob.text), { page: '/gengo/', event: 'used' });
  const q = page({ path: '/gengo/' });               // 読み直した表示は別の 1 回
  q.fire('pointerdown'); q.window.yzUsed(); q.window.yzUsed();
  assert.equal(q.sent.length, 1);
});

test('used.js: 押す・入れる・選ぶ・落とす・キーのどれでも「操作した」になる（捕まえる側で聞く）', () => {
  for (const t of ['pointerdown', 'keydown', 'input', 'change', 'submit', 'drop']) {
    const p = page();
    p.fire(t); p.window.yzUsed();
    assert.equal(p.sent.length, 1, t);
  }
});

test('used.js: 本番の外（localhost・file）と sendBeacon の無いブラウザでは送らない', () => {
  for (const o of [{ host: 'localhost' }, { host: '' }, { beacon: false }]) {
    const p = page(o);
    p.fire('input'); p.window.yzUsed();
    assert.equal(p.sent.length, 0, JSON.stringify(o));
  }
});

test('used.js: 送るのは page と event だけ。入力・結果・Cookie・端末の情報を読む口が無い', () => {
  const code = USED.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.match(code, /JSON\.stringify\(\{ page: location\.pathname, event: 'used' \}\)/);
  assert.doesNotMatch(code, /\.value|cookie|localStorage|userAgent|innerText|textContent|querySelector|getElementById|location\.(search|hash|href)/i);
});

test('sync-common.mjs --check はフォルダの下の used.js も正本と比べる（改行の形は問わない）。--used で置く', () => {
  const d = mkdtempSync(join(tmpdir(), 'yz-used-'));
  try {
    const tool = fileURLToPath(new URL('../tools/sync-common.mjs', import.meta.url));   // pathname だと日本語のパス（OneDrive の「ドキュメント」）が %E3… のまま残って見つからない
    const run = (...a) => spawnSync(process.execPath, [tool, ...a], { encoding: 'utf8' });
    assert.equal(run('--used', d).status, 0);
    assert.equal(readFileSync(join(d, 'used.js'), 'utf8'), USED);
    // 印のある css が無いと --check は「なし」で落ちる（今までどおり）ので、正本の begin〜end を 1 つ置く
    const css = run('--insert', d);   // style.css が無いので「なし」
    assert.notEqual(css.status, 0);
    writeFileSync(join(d, 'style.css'), '/* t */\n');
    assert.equal(run('--insert', d).status, 0);
    writeFileSync(join(d, 'used.js'), USED.replace(/\n/g, '\r\n'));
    assert.equal(run('--check', d).status, 0, 'CRLF でも同じ中身なら通る');
    writeFileSync(join(d, 'used.js'), USED.replace("event: 'used'", "event: 'x'"));
    const bad = run('--check', d);
    assert.equal(bad.status, 1);
    assert.match(bad.stdout, /used\.js が正本と違う/);
    assert.equal(run('--write', d).status, 0);
    assert.equal(readFileSync(join(d, 'used.js'), 'utf8'), USED);
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('sync-common.mjs --used: ファイル・無い道は例外でなく「なし」の 1 行と終了コード 1。フォルダには今までどおり置く（yorozu-plans D1384・Q-1668）', () => {
  const d = mkdtempSync(join(tmpdir(), 'yz-used-'));
  try {
    const tool = fileURLToPath(new URL('../tools/sync-common.mjs', import.meta.url));
    const run = (...a) => spawnSync(process.execPath, [tool, ...a], { encoding: 'utf8' });
    const file = join(d, 'a.html'); writeFileSync(file, '<p>x</p>\n');
    const f = run('--used', file);
    assert.equal(f.status, 1);
    assert.equal(f.stdout, `なし  ${file}（フォルダでない。--used はフォルダを渡す）\n`);
    assert.equal(f.stderr, '');
    assert.equal(readFileSync(file, 'utf8'), '<p>x</p>\n', 'ファイルは変えない');
    const none = join(d, 'nai');
    const n = run('--used', none);
    assert.equal(n.status, 1);
    assert.equal(n.stdout, `なし  ${none}（無い）\n`);
    assert.equal(n.stderr, '');
    assert.equal(existsSync(none), false, '無い道を作らない');
    const ok = run('--used', d);
    assert.equal(ok.status, 0);
    assert.equal(ok.stdout, `追加  ${join(d, 'used.js')}\n`);
    assert.equal(run('--used', d).stdout, `同じ  ${join(d, 'used.js')}\n`);
    // 混ぜて渡すと、フォルダには置き、終了コードは 1
    rmSync(join(d, 'used.js'));
    const mix = run('--used', file, d);
    assert.equal(mix.status, 1);
    assert.equal(mix.stdout, `なし  ${file}（フォルダでない。--used はフォルダを渡す）\n追加  ${join(d, 'used.js')}\n`);
    assert.equal(readFileSync(join(d, 'used.js'), 'utf8'), USED);
  } finally { rmSync(d, { recursive: true, force: true }); }
});

// --- (2) 送る画面の集合 ---
// 送らないもの（yorozu-plans ROADMAP 7.182: 対象は種類で決め、広告の有無は見ない。結果を出す関数が複数ある画面は全部で呼ぶ）
export const EXCLUDED = {
  kinds: {
    '見せる・遊ぶ': '道具ではなく、見る・遊ぶもの（D468）',
    '読み物・案内': '結果を出さない読み物と案内（D468）',
  },
  faces: { '使い方': '画面ではなく使い方のページ（D468 は画面だけ）' },
  repos: { lab: '試作の置き場（D468）' },
};
const isTarget = (r) => !EXCLUDED.kinds[r['種類']] && ['計算・制度', '道具'].includes(r['種類']) && r['面'] === '画面' && !EXCLUDED.faces[r['面']];

const P = projectsOf(ROOT);
const isRepo = (name) => !!name && existsSync(join(P, name, '.git'));
// csv の「ファイル」（root からの道）→ [リポジトリのフォルダ, リポジトリの中の道]。最初の段がリポジトリでなければ root
const PAGES_SOURCE = { 'zusetsu-rfc': 'docs', 'yomeru-hondana': 'site' };   // 公開元が最上位でない repo。zusetsu-rfc は別のサイトへ移ったので、yorozu-plans の content-classes.csv を作り直して行が無くなったら消す
function locate(file) {
  const [first, ...rest] = file.split('/');
  return isRepo(first) && first !== 'youheioonuki.github.io' ? [join(P, first, PAGES_SOURCE[first] || ''), rest.join('/')] : [join(P, 'youheioonuki.github.io'), file];
}
function readCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; continue; }
    if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
}
const CSV = join(P, 'yorozu-plans', 'docs', 'content-classes.csv');
const scripts = (html) => [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]).filter((s) => !/^(https?:)?\/\//.test(s));
const inline = (html) => [...html.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
const usedSrc = (html) => scripts(html).find((s) => /(^|\/)used\.js$/.test(s));

test('送る画面の集合 ＝ content-classes.csv の「計算・制度」「道具」の画面（広告なしも）。どれも used.js を読み、結果を出す関数で yzUsed を呼ぶ', { skip: !existsSync(CSV) && `content-classes.csv が無い（${CSV}）` }, () => {
  const rows = readCsv(readFileSync(CSV, 'utf8'));
  const target = rows.filter(isTarget);
  assert.ok(target.length > 50, `母数 ${target.length}`);
  for (const k of Object.keys(EXCLUDED.kinds)) assert.ok(rows.some((r) => r['種類'] === k), `送らない種類 ${k} が csv に無い（名前が変わったら直す）`);
  const want = target;
  const problems = [];
  for (const r of want) {
    const [repo, rel] = locate(r['ファイル']);
    const f = join(repo, rel);
    if (!existsSync(f)) { problems.push(`${r.URL}: ${f} が無い`); continue; }
    const html = readFileSync(f, 'utf8');
    const src = usedSrc(html);
    if (!src) { problems.push(`${r.URL}: used.js を読んでいない`); continue; }
    const usedFile = resolve(dirname(f), src);
    if (usedFile !== join(repo, 'used.js')) problems.push(`${r.URL}: used.js がリポジトリの最上位を指していない（${src}）`);
    else if (!existsSync(usedFile) || lf(readFileSync(usedFile, 'utf8')) !== lf(USED)) problems.push(`${r.URL}: ${usedFile} が正本と違う（node tools/sync-common.mjs --used <repo>）`);
    const code = scripts(html).map((s) => resolve(dirname(f), s.replace(/[?#].*$/, ''))).filter((p) => existsSync(p)).map((p) => readFileSync(p, 'utf8')).join('\n') + inline(html);
    if (!code.includes('window.yzUsed?.()')) problems.push(`${r.URL}: 読んでいる script のどれも window.yzUsed?.() を呼ばない`);
  }
  assert.deepEqual(problems, []);
});

test('逆向き: used.js を読むページは、送る画面の集合の中だけ（見せる・遊ぶ・読み物・案内・使い方・lab は送らない）', { skip: !existsSync(CSV) && 'content-classes.csv が無い' }, () => {
  const rows = readCsv(readFileSync(CSV, 'utf8'));
  const allowed = new Set(rows.filter(isTarget).map((r) => r['ファイル']));
  // 母数は csv と同じ「sitemap に在るページ」（csv は dist の sitemap から作る表。条件 90 で sitemap の外に置いた公開前のページ〈taishoku など〉は数えない）。
  // 送らない repo（lab）は csv に行が無いので、その repo のページは全部数える（yorozu-plans 続き 55 の統制役の判断 (a)、Q-1118）
  const listed = new Set(rows.map((r) => r['ファイル']));
  const repos = new Set(rows.map((r) => locate(r['ファイル'])[0]));
  for (const name of Object.keys(EXCLUDED.repos)) if (isRepo(name)) repos.add(join(P, name));
  const extra = [];
  const walk = (d, out = []) => {
    for (const n of readdirSync(d)) {
      if (n.startsWith('.') || ['node_modules', 'tests', 'test', 'tools'].includes(n)) continue;
      const q = join(d, n);
      if (statSync(q).isDirectory()) walk(q, out); else if (n.endsWith('.html')) out.push(q);
    }
    return out;
  };
  for (const repo of repos) {
    const name = relative(P, repo).split(sep)[0];
    for (const f of walk(repo)) {
      if (!usedSrc(readFileSync(f, 'utf8'))) continue;
      const rel = relative(repo, f).split(sep).join('/');
      const file = name === 'youheioonuki.github.io' ? rel : name + '/' + rel;
      if (!listed.has(file) && !EXCLUDED.repos[name]) continue;   // sitemap の外（公開前）
      if (!allowed.has(file)) extra.push(file);
    }
  }
  assert.deepEqual(extra, []);
});
