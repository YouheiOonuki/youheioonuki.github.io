// 別のサイトへ移った板（エンドボード・ストップボード・脆弱性かわら版）へのリンクと名前を、画面とデータに置かない（yorozu-plans 企画書 163 の 3.2）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const LAB = '<a href="https://lab.yorozu-craft.com/">lab（ゲーム・シミュレーション）</a>';

function files(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', 'tests', 'tools'].includes(e.name) || e.name.startsWith('.') || e.name.startsWith('CLAUDE-SECURITY')) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) files(p, out);
    else if (/\.(?:html|js|json|css|xml|txt)$/.test(e.name)) out.push(p);
  }
  return out;
}

test('画面とデータに、移った板のリンクと名前が無い。脚の lab は残る', () => {
  const all = files(ROOT);
  assert.ok(all.filter((f) => readFileSync(f, 'utf8').includes(LAB)).length > 10);
  for (const f of all) assert.doesNotMatch(readFileSync(f, 'utf8'), /endboard|stopboard|vulnews|エンドボード|ストップボード|かわら版/i, relative(ROOT, f));
});
