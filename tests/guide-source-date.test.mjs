// tools/common/guide-source-date.test.js（出典ごとの確かめた日の突き合わせのテストの本体。yorozu-plans D1633〜D1635・Q-1985）を、作り物の repo で走らせて確かめる。
// 各 repo には WHOLE の表で写しが配られ、repo の値は tests/guide-source-date.values.json だけが持つ。
import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { WHOLE } from '../tools/sync-common.mjs';

const CORE = fileURLToPath(new URL('../tools/common/guide-source-date.test.js', import.meta.url));
const U = (x) => `https://example.go.jp/${x}`;
// 頁の日付 10-01。A は 11-01、B は checked なし、C は頁と同じ日、D は 11-05 と checked なしの 2 つ（1 行に 2 つなら古いほう）。
// 枝の X は 10-01（sources の F も同じ日）、Y は 11-01（branches.js）
const CONSTANTS = `(function (root) { var C = {
  CHECKED: '2026-10-01',
  SOURCES: [{ url: '${U('a')}', checked: '2026-11-01' }, { url: '${U('b')}' }, { url: '${U('c')}', checked: '2026-10-01' }, { url: '${U('d')}', checked: '2026-11-05' }],
  D_VALUE: { value: 1, url: '${U('d')}' },
};
if (typeof module !== 'undefined' && module.exports) module.exports = C; else root.Constants = C; })(this);
`;
// 枝の名前の形の値のファイル。Z は頁の branches に入れない
const BRANCHES = `module.exports = {
  CHECKED: '2026-10-01',
  X: { url: '${U('e')}', checked: '2026-10-01', sources: [{ url: '${U('f')}' }] },
  Y: [{ url: '${U('g')}', checked: '2026-11-01' }],
  Z: { url: '${U('h')}', checked: '2026-10-01' },
};
`;
const li = (x, d) => `<li><a href="${U(x)}">${x}</a>${d ? `（確認日 <time datetime="${d}">${d}</time>）` : ''}</li>`;
const page = (date, items) => `<article class="card content" id="basis"><p>最終確認日 <time datetime="${date}">${date}</time>。</p><ul>${items.join('')}</ul></article>`;
const OK = {
  'guide.html': page('2026-10-01', [li('a', '2026-11-01'), li('b'), li('c'), li('d')]),
  'branch/guide.html': page('2026-10-01', [li('e'), li('f'), li('g', '2026-11-01')]),
  'index.html': '<p>最終確認日は 2026-10-01 です。</p>',
  'branch/index.html': '<p>最終確認日は <time datetime="2026-10-01">2026-10-01</time></p>',
};
const VALUES = {
  scan: ['constants.js', 'branches.js'],
  rows: {
    'guide.html': { values: ['constants.js'] },
    'branch/guide.html': { values: ['branches.js'], branches: ['X', 'Y'] },
  },
  screens: { 'index.html': ['constants.js'], 'branch/index.html': 'branch/guide.html' },
  skip: {},
};

// 外の node --test の中から呼ぶと、子は run() の入れ子として走らず、報告も出さない。印の環境変数を消して、独りで走らせる
const CHILD_ENV = { ...process.env };
delete CHILD_ENV.NODE_TEST_CONTEXT;

// 作り物の repo を作り、本体を走らせて、失敗の数を返す
function run(files, values = VALUES, { guideDate = false } = {}) {
  const d = mkdtempSync(join(tmpdir(), 'yz-guide-source-date-'));
  try {
    mkdirSync(join(d, 'tests'));
    copyFileSync(CORE, join(d, 'tests', 'guide-source-date.test.js'));
    if (guideDate) writeFileSync(join(d, 'tests', 'guide-date.test.js'), '');
    writeFileSync(join(d, 'tests', 'guide-source-date.values.json'), JSON.stringify(values));
    writeFileSync(join(d, 'constants.js'), CONSTANTS);
    writeFileSync(join(d, 'branches.js'), BRANCHES);
    for (const [p, s] of Object.entries(files)) { mkdirSync(join(d, p, '..'), { recursive: true }); writeFileSync(join(d, p), s); }
    const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', join(d, 'tests', 'guide-source-date.test.js')], { encoding: 'utf8', env: CHILD_ENV });
    return Number((r.stdout.match(/^# fail (\d+)/m) || [])[1]);
  } finally { rmSync(d, { recursive: true, force: true }); }
}

test('WHOLE の表に在る', () => {
  assert.ok(WHOLE.includes('guide-source-date.test.js'));
});

test('頁の日付より新しい行にだけ日付が在る repo は通る（値のファイルの形・枝の名前の形・画面の 2 つの書き方）', () => {
  assert.equal(run(OK), 0);
});

test('頁の日付と同じ日の行に日付を出すと落ちる', () => {
  assert.ok(run({ ...OK, 'guide.html': page('2026-10-01', [li('a', '2026-11-01'), li('b'), li('c', '2026-10-01'), li('d')]) }) > 0);
  assert.ok(run({ ...OK, 'branch/guide.html': page('2026-10-01', [li('e', '2026-10-01'), li('f'), li('g', '2026-11-01')]) }) > 0);
});

test('新しい行の日付が無いと落ちる', () => {
  assert.ok(run({ ...OK, 'guide.html': page('2026-10-01', [li('a'), li('b'), li('c'), li('d')]) }) > 0);
  assert.ok(run({ ...OK, 'branch/guide.html': page('2026-10-01', [li('e'), li('f'), li('g')]) }) > 0);
});

test('頁の日付より古い行が在ると落ちる（頁の日付を新しくした）', () => {
  assert.ok(run({ ...OK, 'guide.html': page('2026-11-01', [li('a'), li('b'), li('c'), li('d', '2026-11-05')]) }) > 0);
  assert.ok(run({ ...OK, 'branch/guide.html': page('2026-11-01', [li('e'), li('f'), li('g')]) }) > 0);
});

test('1 行が checked を持つ値と持たない値の出典なら、その行は頁の日付（日付を出すと落ちる。D1635）', () => {
  assert.ok(run({ ...OK, 'guide.html': page('2026-10-01', [li('a', '2026-11-01'), li('b'), li('c'), li('d', '2026-11-05')]) }) > 0);
});

test('枝の名前の形: 一覧に在る値のファイルの url を、どの枝も持たないと落ちる', () => {
  assert.ok(run({ ...OK, 'branch/guide.html': page('2026-10-01', [li('e'), li('f'), li('g', '2026-11-01'), li('h')]) }) > 0);
});

test('画面の確認日が出典のいちばん古い日と違えば落ちる', () => {
  assert.ok(run({ ...OK, 'index.html': '<p>最終確認日は 2026-11-01 です。</p>' }) > 0);
  assert.ok(run({ ...OK, 'branch/index.html': '<p>最終確認日は 2026-11-01</p>' }) > 0);
});

test('「最終確認日は」を持つ頁の見落としは、guide-date.test.js の無い repo でだけ落ちる', () => {
  const more = { ...OK, 'other.html': '<p>最終確認日は 2026-10-01</p>' };
  assert.ok(run(more) > 0);
  assert.equal(run(more, VALUES, { guideDate: true }), 0);
});

test('values.json に知らない名前が在れば落ちる', () => {
  assert.ok(run(OK, { ...VALUES, expect: {} }) > 0);
  assert.ok(run(OK, { ...VALUES, rows: { ...VALUES.rows, 'guide.html': { values: ['constants.js'], ids: [] } } }) > 0);
});
