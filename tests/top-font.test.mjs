// 総合のトップの字（tools/top/fonts.py が書く top3-font.css と font/）: 題・形の並び・帯・税とお金の 1 行の字が、どの太さの書体にも入っている
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8').replace(/\r/g, '');
const css = read('top3-font.css');
const faces = [...css.matchAll(/@font-face\{font-family:"Noto Sans JP Top";font-weight:(\d+);font-display:swap;src:url\((font\/(?:top|genre)\d+\.[0-9a-f]{8}\.woff2)\) format\("woff2"\);unicode-range:([^}]+)\}/g)].map((m) => ({ weight: +m[1], file: m[2], ranges: m[3].split(',').map((r) => r.slice(2).split('-').map((x) => parseInt(x, 16))) }));
const has = (f, c) => f.ranges.some(([a, b = a]) => c >= a && c <= b);
const text = (html, res) => res.map((re) => { const m = html.match(re); assert.ok(m, String(re)); return m[0].replace(/<[^>]+>/g, ''); }).join('');

test('書体は 900・700・500 の 3 つの太さで、太さごとに総合のトップの字（top）とジャンルの頁で増える字（genre）の 2 本。ファイルが在り、名前に中身の印が入る。ほかの書体のファイルは無い', () => {
  assert.deepEqual(faces.map((f) => `${f.file.match(/font\/([a-z]+)/)[1]}${f.weight}`), ['top900', 'genre900', 'top700', 'genre700', 'top500', 'genre500']);
  for (const f of faces) assert.ok(existsSync(new URL('../' + f.file, import.meta.url)), f.file);
  assert.deepEqual(readdirSync(new URL('../font/', import.meta.url)).sort(), ['OFL.txt', ...faces.map((f) => f.file.slice(5))].sort());
});

test('題・形の並び・帯・税とお金の 1 行（日本語）と、英語の帯の字は、どの太さにも入っている（足りなければ python tools/top/fonts.py）', () => {
  const ja = text(read('index.html'), [/<h1>[\s\S]*?<\/h1>/, /<!-- top:live:begin -->[\s\S]*?<!-- top:live:end -->/, /<p class="t3-zei">[\s\S]*?<\/p>/]);
  const en = text(read('en/index.html'), [/<!-- top:sections:begin -->[\s\S]*?<!-- top:sections:end -->/]);
  const chars = [...new Set([...ja + en + '0123456789'])].filter((c) => c.codePointAt(0) > 0x20);
  assert.ok(chars.length > 100);
  for (const f of faces.filter((x) => x.file.includes('/top'))) assert.deepEqual(chars.filter((c) => !has(f, c.codePointAt(0))), [], `${f.weight} に無い字（総合のトップは top の 3 本だけで足りる）`);
});

test('ジャンルの頁の帯・中身・隣のジャンルの字は、どの太さにも入っている（足りなければ python tools/top/fonts.py）', () => {
  for (const d of ['tamesu', 'atsumari', 'ongaku', 'gakko', 'hoshi']) {
    const h = read(`${d}/index.html`), res = [/<nav class="g-nav"[\s\S]*?<\/nav>/, /<main[\s\S]*?<\/main>/];
    if (h.includes('<nav class="g-next"')) res.push(/<nav class="g-next"[\s\S]*?<\/nav>/);
    const chars = [...new Set([...text(h, res)])].filter((c) => c.codePointAt(0) > 0x20);
    for (const w of [900, 700, 500]) assert.deepEqual(chars.filter((c) => !faces.some((f) => f.weight === w && has(f, c.codePointAt(0)))), [], `${d}: ${w} に無い字`);
  }
});

test('日英のトップとジャンルの頁だけが書体を読む。読む順は top3-font.css → top3.css。外の host からは読まない', () => {
  for (const [f, base] of [['index.html', './'], ['en/index.html', '../']]) assert.ok(read(f).includes(`<link rel="stylesheet" href="${base}top3-font.css">\n  <link rel="stylesheet" href="${base}top3.css">`), f);
  for (const d of ['tamesu', 'atsumari', 'ongaku', 'gakko', 'hoshi']) assert.ok(read(`${d}/index.html`).includes('<link rel="stylesheet" href="../top3-font.css">\n  <link rel="stylesheet" href="../top3.css">\n  <link rel="stylesheet" href="../genre.css">'), d);
  for (const f of ['all/index.html', 'for/teachers/index.html', 'about.html']) assert.ok(!read(f).includes('top3-font.css'), f);
  assert.doesNotMatch(css, /https?:/);
  assert.match(read('top3.css'), /font-family: "Noto Sans JP Top", var\(--font-ui\)/);
});
