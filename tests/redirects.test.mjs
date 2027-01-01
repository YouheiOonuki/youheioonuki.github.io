// _redirects: 移した道具・畳んだ道具の道が、先に当たる行で決めた行き先へ 1 回で着く。道は配信の Worker と同じく .html を落として引く（yorozu-plans tools/deploy/worker.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const RULES = readFileSync(new URL('../_redirects', import.meta.url), 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/));
const go = (path) => {
  const p = path.replace(/\.html$/, '');
  for (const [from, to] of RULES) {
    if (from === p) return to;
    if (from.endsWith('/*') && p.startsWith(from.slice(0, -1))) return to.replace(':splat', p.slice(from.length - 1));
  }
  return null;
};
const OPS = 'https://ops-signals.com', ATLAS = 'https://lab.yorozu-craft.com/fitbit-atlas/';

test('移した道具と畳んだ道具の行き先', () => {
  const same = ['/henkan/', '/henkan/guide.html', '/henkan/henkan.html', '/henkan/og-image.png', ...['diff', 'json', 'zenkaku'].flatMap((d) => [`/henkan/${d}/`, `/henkan/${d}/guide.html`]), '/md-viewer/', '/md-viewer/guide.html', '/md-viewer/md-viewer.html'];
  for (const p of same) { assert.equal(go(p), OPS + p, p); if (p.endsWith('/')) assert.equal(go(p.slice(0, -1)), OPS + p, p); }
  const all = (d) => [`/${d}`, `/${d}/`, `/${d}/guide.html`], en = (d) => [...all(d), ...all(`${d}/en`)];
  const to = [[['/it', '/it/', '/for/it', '/for/it/'], OPS + '/'], [[...all('henkan/csv'), ...all('henkan/pdf')], OPS + '/henkan/'], [[...all('otasuke/honmono'), ...all('otasuke/yasashii'), ...all('otasuke'), '/kazoku', '/kazoku/'], '/'], ...['reizoko', 'tejun', 'daicho'].map((d) => [[`/otasuke/${d}/guide.html`], `/otasuke/${d}/`]), [[...all('otasuke/notore'), ...all('otasuke/shakyo')], '/gakko/'], [all('ai-log'), '/'], [all('ai-log/en'), '/en/'], [en('fitbit-export'), ATLAS], [['/otasuke/kenshin/guide.html'], '/otasuke/kenshin/'], [['/toban/kondate/guide.html'], '/toban/kondate/']];
  for (const [list, want] of to) for (const p of list) assert.equal(go(p), want, p);
});

test('保存した値の書き出しが残る頁は送らない', () => {
  for (const p of ['/otasuke/kenshin/', '/otasuke/reizoko/', '/otasuke/reizoko', '/otasuke/tejun/', '/otasuke/daicho/', '/otasuke/tokei/', '/otasuke/kigo/', '/toban/kondate', '/toban/kondate/', '/toban/']) assert.equal(go(p), null, p);
});

test('本館を離れた道具の sw.js は、登録を消す sw-off.js の中身を 200 で返す。200 の行はこの 3 つだけ', () => {
  const own = ['/henkan/sw.js', '/ai-log/sw.js', '/fitbit-export/sw.js'];
  for (const p of own) assert.equal(go(p), '/sw-off.js', p);
  assert.deepEqual(RULES.filter((r) => r[2] !== '301').map((r) => [r[0], r[2]]), own.map((p) => [p, '200']));
  // 消すのは自分の接頭辞の控えだけ
  return Promise.all(own.map(async (p) => {
    const on = {}, gone = [], keys = ['henkan-v9', 'ai-log-v3', 'fitbit-export-v2', 'bingo-v1'];
    let off = 0, done;
    const scope = p.slice(0, -5);
    vm.runInNewContext(readFileSync(new URL('../sw-off.js', import.meta.url), 'utf8'), {
      URL, caches: { keys: async () => keys, delete: async (k) => gone.push(k) },
      self: { addEventListener: (k, f) => { on[k] = f; }, registration: { scope: 'https://yorozu-craft.com' + scope, unregister: async () => { off++; } } },
    });
    on.activate({ waitUntil: (x) => { done = x; } });
    await done;
    assert.deepEqual([gone, off], [keys.filter((k) => k.startsWith(scope.split('/')[1] + '-')), 1], p);
  }));
});

test('top.js は、本館を離れた 3 つの道具の登録だけに更新を確かめさせる。失敗は捨て、登録も serviceWorker も無い端末では何もしない', async () => {
  const js = readFileSync(new URL('../top.js', import.meta.url), 'utf8');
  const run = async (navigator) => { vm.runInNewContext(js, { URL, navigator }); await new Promise((ok) => setTimeout(ok, 0)); };
  const hit = [], reg = (p) => ({ scope: 'https://yorozu-craft.com' + p, update: async () => { hit.push(p); throw new Error('届かない'); } });
  await run({ serviceWorker: { getRegistrations: async () => ['/', '/bingo/', '/henkan/', '/henkan/csv/', '/ai-log/', '/ai-log-x/', '/fitbit-export/'].map(reg) } });
  assert.deepEqual(hit, ['/henkan/', '/ai-log/', '/fitbit-export/']);
  await run({ serviceWorker: { getRegistrations: async () => [] } });
  await run({ serviceWorker: { getRegistrations: async () => { throw new Error('使えない'); } } });
  await run({});
  assert.equal(hit.length, 3);
});

test('同じ道の行は 1 つ。このサイトの中の行き先は、もう 1 回送られない', () => {
  assert.equal(new Set(RULES.map((r) => r[0])).size, RULES.length);
  for (const [from, to] of RULES) if (to.startsWith('/')) assert.equal(go(to.split('#')[0]), null, `${from} → ${to}`);
});
