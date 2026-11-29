// tools/common/sw-frame.js（Service Worker の取り方の正本。D667・D684・Q-860）を vm で動かし、オフラインのときに何を返すかを確かめる。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const FRAME = readFileSync(new URL('../tools/common/sw-frame.js', import.meta.url), 'utf8');
const SCOPE = 'https://yorozu-craft.com/demo/';

// cached: キャッシュに在る URL（scope からの相対）→ 返す物。ネットワークは繋がらない
function offline(cached) {
  const handlers = {};
  const store = new Map(Object.entries(cached).map(([k, v]) => [new URL(k, SCOPE).href, v]));
  const cache = {
    match: async (req, opt = {}) => {
      const u = new URL(typeof req === 'string' ? req : req.url, SCOPE);
      if (opt.ignoreSearch) u.search = '';
      return store.get(u.href);
    },
    put: async () => {},
  };
  const self = {
    location: new URL(SCOPE + 'sw.js'), registration: { scope: SCOPE },
    addEventListener: (type, fn) => { handlers[type] = fn; },
    skipWaiting: async () => {}, clients: { claim: async () => {} },
  };
  vm.runInNewContext(`const CACHE_PREFIX = 'demo-'; const CACHE_NAME = 'demo-v1'; const PRECACHE_URLS = [];\n${FRAME}`, {
    self, URL, Request: class { constructor(u) { this.url = u; } }, Promise, setTimeout,
    fetch: () => Promise.reject(new Error('offline')),
    caches: { open: async () => cache, keys: async () => [] },
  });
  return (path, mode = 'navigate') => new Promise((resolve, reject) => {
    handlers.fetch({
      request: { method: 'GET', url: SCOPE + path, mode },
      waitUntil: () => {},
      respondWith: (p) => Promise.resolve(p).then(resolve, reject),
    });
  });
}

test('開いたページを取ってあれば、クエリを無視してそれを返す', async () => {
  const get = offline({ './': 'top', './guide.html': 'guide' });
  assert.equal(await get('guide.html?utm_source=x'), 'guide');
});

test('取っていないページは本体を返す。英語のページは、英語の本体を取ってあればそちら', async () => {
  const get = offline({ './': 'top', './en/': 'en-top' });
  assert.equal(await get('nope.html'), 'top');
  assert.equal(await get('en/nope.html'), 'en-top');
});

test('英語の本体を取っていない repo では、英語のページも本体を返す（今までどおり）', async () => {
  const get = offline({ './': 'top' });
  assert.equal(await get('en/nope.html'), 'top');
});

test('ページでない要求は、取ってある物だけを返す', async () => {
  const get = offline({ './': 'top', './style.css': 'css' });
  assert.equal(await get('style.css', 'no-cors'), 'css');
  await assert.rejects(get('app.js', 'no-cors'));
});
