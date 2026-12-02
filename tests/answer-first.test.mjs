// tools/common/answer-first.js（型 A の試験の下ごしらえ。D1293・Q-1514）を、作り物の repo で走らせて確かめる。
// 各 repo には WHOLE の表で写しが配られ、頁と字は同じフォルダの answer-first-*.test.js だけが持つ。
import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const CORE = fileURLToPath(new URL('../tools/common/answer-first.js', import.meta.url));

// 外の node --test の中から呼ぶと、子は run() の入れ子として走らず、報告も出さない。印の環境変数を消して、独りで走らせる
const CHILD_ENV = { ...process.env };
delete CHILD_ENV.NODE_TEST_CONTEXT;

const ANSWER = '答えの文です。';
const LINK = '<a href="./">▶ 道具を使う</a>';

// 作り物の repo に頁と試験のファイルを置いて走らせ、{ 試験の数, 失敗の数 } を返す
function run(html, opts, dir = 'tests') {
  const d = mkdtempSync(join(tmpdir(), 'yz-answer-first-'));
  try {
    mkdirSync(join(d, dir));
    copyFileSync(CORE, join(d, dir, 'answer-first.js'));
    writeFileSync(join(d, 'guide.html'), html);
    writeFileSync(join(d, dir, 'answer-first-demo.test.js'),
      `require('./answer-first.js').answerFirst([['guide.html', ${JSON.stringify(ANSWER)}, ${JSON.stringify(LINK)}]], ${JSON.stringify(opts)});\n`);
    const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', join(d, dir, 'answer-first-demo.test.js')], { encoding: 'utf8', env: CHILD_ENV });
    const n = (k) => Number((r.stdout.match(new RegExp(`^# ${k} (\\d+)`, 'm')) || [])[1]);
    return { tests: n('tests'), fail: n('fail') };
  } finally { rmSync(d, { recursive: true, force: true }); }
}

const page = (...ps) => `<body><p>頭</p><main><h1>t</h1>${ps.map((p) => `<p>${p}</p>`).join('')}</main></body>`;

test('答えの文が <main> の最初の段落で、リンクの段落がその後ろなら通る（tests/ でも test/ でも）', () => {
  assert.deepEqual(run(page(ANSWER, LINK), {}), { tests: 1, fail: 0 });
  assert.deepEqual(run(page(ANSWER, LINK), {}, 'test'), { tests: 1, fail: 0 });
});

test('最初の段落が答えの文でない・リンクの段落が前に在るなら落ちる', () => {
  assert.equal(run(page(LINK, ANSWER), {}).fail, 1);
  assert.equal(run(page(ANSWER), {}).fail, 1);
});

test('once は答えの文が 2 つ在ると落とし、無しなら通す', () => {
  assert.equal(run(page(ANSWER, LINK, ANSWER), { once: true }).fail, 1);
  assert.equal(run(page(ANSWER, LINK, ANSWER), {}).fail, 0);
});
