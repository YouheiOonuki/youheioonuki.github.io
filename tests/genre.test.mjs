// ジャンルのトップ（/hoshi/・/ongaku/・/atsumari/・/tamesu/・/gakko/・/kazoku/・/it/。企画書 136）の決まり
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GENRE_DIRS, loadPages, loadTop } from '../tools/build-top.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const NAMES = { hoshi: '星空', ongaku: '音楽', atsumari: '集まり', tamesu: 'ためす', gakko: '学校', kazoku: '家族・介護', it: '情シス・PC' };
const nav = (h) => h.match(/<nav class="g-nav"[\s\S]*?<\/nav>/)[0].replace(/ aria-current="page"/g, '').replace(/href="(?:\.\.?\/)/g, 'href="');

test('7 つのジャンルのトップ: h1 は 1 つでジャンルの名前だけ、noindex、総合と同じ帯で自分に印、終わりにすべての道具', () => {
  assert.deepEqual([...GENRE_DIRS].sort(), Object.keys(NAMES).sort());
  const top = nav(read('index.html'));
  for (const d of GENRE_DIRS) {
    const h = read(`${d}/index.html`);
    const h1 = [...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));
    assert.equal(h1.length, 1, d); assert.ok(h1[0].startsWith(NAMES[d]), `${d}: ${h1[0]}`);
    assert.match(h, /<meta name="robots" content="noindex/, d);
    assert.equal(nav(h), top, d);
    assert.equal((h.match(/<nav class="g-nav"[\s\S]*?<\/nav>/)[0].match(/aria-current="page"/g) || []).length, 1, d);
    assert.ok(h.includes('href="../all/"'), d);
    assert.ok(loadTop(ROOT).ROOT_DIRS.includes(d), `${d} は top.js の ROOT_DIRS に在る（道具として数えない）`);
  }
});

test('ジャンルのトップは、外の host の物を読まない（script・link・img・font・fetch）', () => {
  for (const d of GENRE_DIRS) {
    const h = read(`${d}/index.html`);
    assert.doesNotMatch(h, /<(?:script|img|iframe|audio|video|source)[^>]*\ssrc="(?:https?:)?\/\//, d);
    assert.doesNotMatch(h, /<link[^>]*rel="(?:stylesheet|preload|preconnect|modulepreload)"[^>]*href="(?:https?:)?\/\//, d);
    for (const f of [`${d}/${d}.js`, `${d}/${d}.css`]) if (existsSync(join(ROOT, f))) assert.doesNotMatch(read(f), /fetch\(\s*['"`](?:https?:)?\/\/|url\(\s*['"]?(?:https?:)?\/\/|@import|sendBeacon|XMLHttpRequest|WebSocket/, f);
  }
});

test('ジャンルのトップの、道具へのリンクは pages.json の頁か、この repo に在る頁（切れたリンクを作らない）', () => {
  const paths = new Set([...loadPages(ROOT).pages.map((p) => p.path), '/api/']);   // /api/（公開データ）は配信の組み立てで置く
  for (const d of GENRE_DIRS) for (const m of read(`${d}/index.html`).matchAll(/<a\b[^>]*\shref="([^"#]+)/g)) {
    const u = new URL(m[1], `https://yorozu-craft.com/${d}/`);
    if (u.host !== 'yorozu-craft.com') { assert.match(u.host, /\.yorozu-craft\.com$/, `${d}: ${m[1]}`); continue; }
    assert.ok(paths.has(u.pathname) || existsSync(join(ROOT, u.pathname, 'index.html')) || existsSync(join(ROOT, u.pathname)), `${d}: ${m[1]}`);
  }
});
