// 試験が外へ fetch を出さない守り（yorozu-plans D1372・Q-1660）の正本 tools/common/no-net.mjs と写しの門:
// (1) loopback（localhost・127.0.0.1・[::1]。ポートは問わない）への要求は元の fetch へ渡り、ほかは投げる。投げる字に宛先と方法が出る
// (2) 写しは sync-common.mjs の WHOLE と BARE の表に在り、印のあるファイルを持たない Worker の repo の最上位でも --check が違いを出し、--write が正本に戻す
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { WHOLE, BARE } from '../tools/sync-common.mjs';

const MASTER = fileURLToPath(new URL('../tools/common/no-net.mjs', import.meta.url));

// 元の fetch を記録だけの差し替えにしてから守りを読む（守りは読んだ時の fetch を元として持つ）
const seen = [];
globalThis.fetch = async (input, init) => { seen.push([String(input instanceof Request ? input.url : input), init && init.method]); return new Response('ok'); };
await import(new URL('../tools/common/no-net.mjs', import.meta.url));

test('loopback の 3 つはポートを問わず元の fetch へ渡る（URL・Request・方法もそのまま）', async () => {
  seen.length = 0;
  for (const u of ['http://localhost/', 'http://localhost:8787/a', 'http://127.0.0.1:1/x?y=1', 'https://127.0.0.1/', 'http://[::1]:9000/b'])
    assert.equal(await (await fetch(u, { method: 'POST' })).text(), 'ok', u);
  await fetch(new URL('http://127.0.0.1:2/u'));
  await fetch(new Request('http://localhost:3/r', { method: 'PUT' }));
  assert.deepEqual(seen.map((s) => s[0]), ['http://localhost/', 'http://localhost:8787/a', 'http://127.0.0.1:1/x?y=1', 'https://127.0.0.1/', 'http://[::1]:9000/b', 'http://127.0.0.1:2/u', 'http://localhost:3/r']);
});

test('外の宛先は投げ、元の fetch へは渡らない。字に方法と宛先が出る', async () => {
  seen.length = 0;
  await assert.rejects(fetch('https://api.line.me/v2/bot/message/push', { method: 'POST' }), { message: '試験から外への fetch は止める（no-net.mjs）: POST https://api.line.me/v2/bot/message/push' });
  await assert.rejects(fetch(new URL('https://example.com/a')), { message: '試験から外への fetch は止める（no-net.mjs）: GET https://example.com/a' });
  await assert.rejects(fetch(new Request('https://example.com/r', { method: 'DELETE' })), { message: '試験から外への fetch は止める（no-net.mjs）: DELETE https://example.com/r' });
  // loopback に似た名・字は外として扱う
  for (const u of ['http://localhost.example.com/', 'http://127.0.0.2/', 'http://0.0.0.0/', 'http://127.0.0.1.nip.io/', '/relative', 'not a url'])
    await assert.rejects(fetch(u), { message: `試験から外への fetch は止める（no-net.mjs）: GET ${u}` }, u);
  assert.equal(seen.length, 0);
});

test('元が本物の fetch なら、127.0.0.1 に立てた口へ実際に届く', () => {
  const d = mkdtempSync(join(tmpdir(), 'yz-nonet-'));
  try {
    // 口は子の process で立てる（この process の fetch は記録だけに差し替えてある）
    const f = join(d, 'probe.mjs');
    writeFileSync(f, [
      "import { createServer } from 'node:http';",
      "const s = createServer((q, r) => r.end('hi ' + q.method + ' ' + q.url)).listen(0, '127.0.0.1', async () => {",
      "  const r = await fetch(`http://127.0.0.1:${s.address().port}/p`, { method: 'POST' });",
      "  let out = 'thrown';",
      "  try { await fetch('https://example.com/'); out = 'passed'; } catch (e) { out = e.message; }",
      "  console.log(JSON.stringify([await r.text(), out])); s.close();",
      "});",
    ].join('\n'));
    const r = spawnSync(process.execPath, ['--import', 'file:///' + MASTER.replace(/\\/g, '/'), f], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(JSON.parse(r.stdout), ['hi POST /p', '試験から外への fetch は止める（no-net.mjs）: GET https://example.com/']);
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('正本は、写しを手で直さないことと正本の在り処を頭に書き、WHOLE の表に在る', () => {
  assert.ok(readFileSync(MASTER, 'utf8').includes('正本は youheioonuki.github.io の tools/common/no-net.mjs'));
  assert.ok(WHOLE.includes('no-net.mjs'));
  assert.deepEqual(BARE, ['no-net.mjs']);
});

test('sync-common.mjs: 印のあるファイルを持たない repo の最上位でも、tests/ と test/ の no-net.mjs を比べ（改行の形は問わない）、--write が正本に戻す。ほかの WHOLE の名は見ない。tests/ だけを渡すと今までどおり「なし」', () => {
  const d = mkdtempSync(join(tmpdir(), 'yz-nonet-repo-'));
  try {
    const tool = fileURLToPath(new URL('../tools/sync-common.mjs', import.meta.url));
    const run = (...a) => spawnSync(process.execPath, [tool, ...a], { encoding: 'utf8' });
    assert.equal(spawnSync('git', ['init', '-q', d]).status, 0);
    const want = readFileSync(MASTER, 'utf8');
    mkdirSync(join(d, 'tests')); mkdirSync(join(d, 'test'));
    writeFileSync(join(d, 'tests', 'no-net.mjs'), want.replace(/\n/g, '\r\n'));
    writeFileSync(join(d, 'test', 'no-net.mjs'), want);
    const ok = run('--check', d);
    assert.equal(ok.status, 0, ok.stdout + ok.stderr);
    assert.equal(ok.stdout.match(/^同じ .*no-net\.mjs（no-net\.mjs）$/gm).length, 2, ok.stdout);
    writeFileSync(join(d, 'test', 'no-net.mjs'), want.replace("'[::1]'", "'[::1]', 'example.com'"));
    const bad = run('--check', d);
    assert.equal(bad.status, 1);
    assert.match(bad.stdout, /^違う .*test.no-net\.mjs（no-net\.mjs が正本と違う）$/m);
    assert.equal(readFileSync(join(d, 'test', 'no-net.mjs'), 'utf8').includes('example.com'), true);   // --check は書かない
    const sub = run('--check', join(d, 'test'));
    assert.equal(sub.status, 1);
    assert.match(sub.stdout, /^なし /m);
    // 印の無い repo の同じ名の別のファイル（shikumi の site/screen.js の形）は写しと見なさない（--write が置き換えない）
    mkdirSync(join(d, 'site')); writeFileSync(join(d, 'site', 'screen.js'), '// この repo の画面\n');
    assert.equal(run('--write', d).status, 0);
    assert.equal(readFileSync(join(d, 'test', 'no-net.mjs'), 'utf8'), want);
    assert.equal(readFileSync(join(d, 'site', 'screen.js'), 'utf8'), '// この repo の画面\n');
    assert.doesNotMatch(run('--check', d).stdout, /screen\.js/);
    rmSync(join(d, 'site'), { recursive: true });
    assert.equal(run('--check', d).status, 0);
    rmSync(join(d, 'tests'), { recursive: true }); rmSync(join(d, 'test'), { recursive: true });
    const none = run('--check', d);   // 写しも印も無い最上位は今までどおり「なし」
    assert.equal(none.status, 1);
    assert.match(none.stdout, /^なし /m);
  } finally { rmSync(d, { recursive: true, force: true }); }
});
