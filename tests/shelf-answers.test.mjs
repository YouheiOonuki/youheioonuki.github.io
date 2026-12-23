// 学校と情シス・PC のトップの頭に出す道具（Q-1228・Q-1239）
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const data = JSON.parse(read('data/pages.json'));

// ジャンルのトップの、字のリンク（href → 名前）
const links = (f) => new Map([...read(f).matchAll(/<a[^>]* href="([^"]+)"[^>]*>([^<]+)</g)].map((m) => [m[1], m[2]]));

test('Q-1228: 情シス・PC のトップに、ストップボード・エンドボード・ADSearch が名前で在る', () => {
  for (const [href, name] of [['https://stopboard.yorozu-craft.com/', 'ストップボード'], ['https://endboard.yorozu-craft.com/', 'エンドボード'], ['../ADSearch/', 'ADSearch']]) assert.ok(read('it/index.html').includes(`<a href="${href}">${name}</a>`), name);
});

// Q-1239: 学校は出席日数（答えの箱が指す先）を頭に。pin は学校でこの 1 件だけ。内申点は priority のまま
test('Q-1239: 学校のトップで出席日数へ行ける。pin は学校でこの 1 件だけ', () => {
  assert.equal(links('gakko/index.html').get('../gakko-keisan/shusseki/'), '出席日数・欠課時数');
  assert.deepEqual(data.pages.filter((p) => p.section === 'gakko' && p.pin).map((p) => p.path), ['/gakko-keisan/shusseki/']);
  assert.equal(data.pages.find((x) => x.path === '/gakko-keisan/naishin/').pin, undefined, '/gakko-keisan/naishin/ は pin にしない');
});
