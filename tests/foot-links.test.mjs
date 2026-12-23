// 脚のリンク: lab の隣にストップボード（yorozu-plans ROADMAP 続き 51 の答え D813・Q-1045）、その隣にエンドボード（D1002・Q-1206。英語の頁には足さない: D858）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const LAB = '<a href="https://lab.yorozu-craft.com/">lab（ゲーム・シミュレーション）</a>';
const SB = '<a href="https://stopboard.yorozu-craft.com/">ストップボード（サービスの障害と予定）</a>';
const EB = '<a href="https://endboard.yorozu-craft.com/">エンドボード</a>';

function htmlFiles(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) htmlFiles(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

test('lab のリンクが在るページの数 ＝ ストップボードのリンクが在るページの数', () => {
  const files = htmlFiles(ROOT);
  const lab = files.filter((f) => readFileSync(f, 'utf8').includes(LAB));
  const sb = files.filter((f) => readFileSync(f, 'utf8').includes(SB));
  assert.ok(lab.length > 0);
  assert.deepEqual(sb.map((f) => relative(ROOT, f)), lab.map((f) => relative(ROOT, f)));
});

test('ストップボードのリンクは lab のリンクの次の行に、同じ形で', () => {
  for (const f of htmlFiles(ROOT)) {
    const lines = readFileSync(f, 'utf8').split(/\r?\n/);
    const i = lines.findIndex((l) => l.includes(LAB));
    if (i < 0) continue;
    assert.equal(lines[i + 1], lines[i].replace(LAB, SB), relative(ROOT, f));
  }
});

test('ストップボードのリンクが在るページ ＝ エンドボードのリンクが在るページ。エンドボードはストップボードの次の行に、同じ形で（Q-1206）', () => {
  const files = htmlFiles(ROOT);
  const sb = files.filter((f) => readFileSync(f, 'utf8').includes(SB));
  const eb = files.filter((f) => readFileSync(f, 'utf8').includes(EB));
  assert.ok(sb.length > 0);
  assert.deepEqual(eb.map((f) => relative(ROOT, f)), sb.map((f) => relative(ROOT, f)));
  for (const f of sb) {
    const lines = readFileSync(f, 'utf8').split(/\r?\n/);
    const i = lines.findIndex((l) => l.includes(SB));
    assert.equal(lines[i + 1], lines[i].replace(SB, EB), relative(ROOT, f));
  }
});
