// QUEUE Q-018: /updates/ の一覧（公開日と各 guide の更新履歴の最新行、新しい順、英語は入れない）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, copyFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { latestChange, updateRows, fill, MIN_ROWS, MAX_WHAT, UPDATES_ROWS, nextKaitei } from '../tools/build-updates.mjs';

const guide = (...items) => `<article id="changelog"><h2>更新履歴</h2><ul>${items.map(([d, t]) => `<li><time datetime="${d}">${d}</time> ${t}</li>`).join('')}</ul></article>`;

test('latestChange: datetime のいちばん新しい行（並びの順に依らない）。履歴が無ければ null', () => {
  assert.deepEqual(latestChange(guide(['2026-09-01', '公開'], ['2026-10-05', '値を<strong>直した</strong>'])), { date: '2026-10-05', text: '値を直した' });
  assert.equal(latestChange('<main></main>'), null);
});

test('updateRows: 公開と更新履歴を新しい順に。英語と、公開日と同じ日の「公開」の重なりは入れない。長い内容は切る', () => {
  const pages = [
    { path: '/a/', date: '2026-10-01', name: 'A' },
    { path: '/a/sub/', date: '2026-10-03', name: 'A の子' },
    { path: '/b/', date: '2026-09-01', name: 'B' },
    { path: '/en/a/', date: '2026-10-09', name: 'A en' },
  ];
  const guides = { '/a/guide.html': guide(['2026-10-01', '公開']), '/b/guide.html': guide(['2026-10-05', 'あ'.repeat(MAX_WHAT + 5)]) };
  const rows = updateRows(pages, (p) => guides[p] ?? null);
  assert.deepEqual(rows.map((r) => [r.date, r.url]), [['2026-10-05', '/b/guide.html'], ['2026-10-03', '/a/sub/'], ['2026-10-01', '/a/'], ['2026-09-01', '/b/']]);
  assert.equal([...rows[0].what].length, MAX_WHAT + 1);
});

test('updateRows: 組み立ての日（JST）から 30 日以内の行は 12 行を超えても全部。足りない時だけ古い行で 12 行まで（D1959）', () => {
  const make = (dates) => dates.map((d, i) => ({ path: `/t${String(i).padStart(2, '0')}/`, date: d, name: 'T' + i }));
  const none = () => null;
  const noon = new Date('2026-12-22T12:00:00+09:00');
  const days = (rows) => rows.map((r) => r.date);
  // 同じ日に 20 本 + 30 日前 1 本は全部。31 日前は、12 行に足りているので入らない
  const many = make([...Array(20).fill('2026-12-22'), '2026-11-22', '2026-11-21']);
  assert.deepEqual(days(updateRows(many, none, noon)), [...Array(20).fill('2026-12-22'), '2026-11-22']);
  assert.deepEqual(updateRows(many, none, noon).slice(0, 20).map((r) => r.url), many.slice(0, 20).map((p) => p.path), '同じ日は道の順');
  // 最近が 2 本なら、古い行で 12 行まで。全部で 12 行に満たなければ在るだけ
  const few = make(['2026-12-22', '2026-12-01', ...Array(20).fill('2026-01-05')]);
  assert.equal(updateRows(few, none, noon).length, MIN_ROWS);
  assert.equal(updateRows(few.slice(0, 5), none, noon).length, 5);
  // 日の切れ目は日本時間（UTC ではまだ前の日の 0:30 JST）
  assert.equal(updateRows(many, none, new Date('2026-12-23T00:30:00+09:00')).length, 20);
  assert.equal(updateRows(many, none, new Date('2026-12-22T23:30:00+09:00')).length, 21);
});

test('fill: 印の間だけを書き換える。ひな形に印がある', () => {
  const tpl = readFileSync(new URL('../updates/index.html', import.meta.url), 'utf8');
  const out = fill(tpl, [{ date: '2026-10-23', url: '/x/', name: '<X>', what: '公開' }]);
  assert.match(out, /<li><time datetime="2026-10-23">2026-10-23<\/time> <a href="\/x\/">&lt;X&gt;<\/a>: 公開<\/li>/);
  assert.equal(out.replace(/<!-- updates:begin -->[\s\S]*<!-- updates:end -->/, ''), tpl.replace(/<!-- updates:begin -->[\s\S]*<!-- updates:end -->/, ''));
});

test('D411: /updates/ は案内のページ。トップの脚と sitemap に載り、サイト本体のフォルダ（ROOT_DIRS）なので道具として数えない', () => {
  const top = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const footer = top.slice(top.lastIndexOf('<footer'));
  assert.match(footer, /<a href="\.\/updates\/">更新情報<\/a>/);
  assert.match(footer, /<a href="https:\/\/lab\.yorozu-craft\.com\/">/); // D412
  assert.match(readFileSync(new URL('../sitemap.xml', import.meta.url), 'utf8'), /<loc>https:\/\/yorozu-craft\.com\/updates\/<\/loc>/);
  assert.match(readFileSync(new URL('../top.js', import.meta.url), 'utf8'), /var ROOT_DIRS = \[[^\]]*'updates'/);
});

test('配信の組み立て: build-updates.mjs が同じ回に、トップの top:updates の区間を /updates/ の上から 5 件と同じ行（日付・リンク先・名前・内容）で書き換える', () => {
  const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
  const dist = mkdtempSync(join(tmpdir(), 'updates-dist-'));
  try {
    copyFileSync(join(ROOT, 'index.html'), join(dist, 'index.html'));
    mkdirSync(join(dist, 'updates'));
    copyFileSync(join(ROOT, 'updates', 'index.html'), join(dist, 'updates', 'index.html'));
    // 公開の行より新しい更新履歴の行を 1 つ置く（トップの先頭に来るはず）
    const { pages } = JSON.parse(readFileSync(join(ROOT, 'data', 'pages.json'), 'utf8'));
    const p = pages.find((x) => !x.path.includes('/en/'));
    const dir = p.path.endsWith('/') ? p.path : p.path.replace(/[^/]*$/, '');
    mkdirSync(join(dist, ...dir.split('/').filter(Boolean)), { recursive: true });
    writeFileSync(join(dist, ...dir.split('/').filter(Boolean), 'guide.html'), guide(['2099-01-01', '試験の行']));
    execFileSync(process.execPath, [join(ROOT, 'tools', 'build-updates.mjs')], { env: { ...process.env, UPDATES_SITE_DIR: dist } });
    const top = readFileSync(join(dist, 'index.html'), 'utf8');
    const region = top.slice(top.indexOf('<!-- top:updates:begin -->'), top.indexOf('<!-- top:updates:end -->'));
    const upd = readFileSync(join(dist, 'updates', 'index.html'), 'utf8');
    const topRows = [...region.matchAll(/<li><time datetime="([^"]+)">[^<]+<\/time> <a href="\.([^"]+)">([^<]+)<\/a> <span class="yt-note">([^<]*)<\/span><\/li>/g)].map((m) => m.slice(1));
    const updRows = [...upd.matchAll(/<li><time datetime="([^"]+)">[^<]+<\/time> <a href="([^"]+)">([^<]+)<\/a>: ([^<]*)<\/li>/g)].map((m) => m.slice(1));
    assert.equal(topRows.length, UPDATES_ROWS);
    assert.deepEqual(topRows, updRows.slice(0, UPDATES_ROWS));
    assert.deepEqual(topRows[0], ['2099-01-01', dir + 'guide.html', topRows[0][2], '試験の行']);
  } finally { rmSync(dist, { recursive: true, force: true }); }
});

test('配信の組み立て: build-updates.mjs がトップの top:next の区間に、配信フォルダの seido-keisan/data/kaitei.json の今日（JST）より後の 3 件を入れる。repo の区間は空', () => {
  const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
  assert.ok(readFileSync(join(ROOT, 'index.html'), 'utf8').includes('<!-- top:next:begin --><!-- top:next:end -->'), 'repo の index.html の区間は空（中身は build-updates.mjs が配信で入れる）');
  const dist = mkdtempSync(join(tmpdir(), 'next-dist-'));
  try {
    copyFileSync(join(ROOT, 'index.html'), join(dist, 'index.html'));
    mkdirSync(join(dist, 'seido-keisan', 'data'), { recursive: true });
    const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Tokyo' });
    const y = Number(today.slice(0, 4));
    const items = [
      { date: '2000-01-01', title: '過去', url: 'https://yorozu-craft.com/seido-keisan/kaitei/#i-p' },
      { date: today, title: '今日', url: 'https://yorozu-craft.com/seido-keisan/kaitei/#i-t' },
      { date: `${y + 3}-04-01`, title: '丁', url: 'https://yorozu-craft.com/seido-keisan/kaitei/#i-d' },
      { date: `${y + 1}-01-01`, title: '甲', url: 'https://yorozu-craft.com/seido-keisan/kaitei/#i-a' },
      { date: `${y + 2}-01-01`, title: '乙', url: 'https://yorozu-craft.com/seido-keisan/kaitei/#i-b' },
      { date: `${y + 2}-07-01`, title: '丙', url: 'https://yorozu-craft.com/seido-keisan/kaitei/#i-c' },
    ];
    writeFileSync(join(dist, 'seido-keisan', 'data', 'kaitei.json'), JSON.stringify({ items }));
    execFileSync(process.execPath, [join(ROOT, 'tools', 'build-updates.mjs')], { env: { ...process.env, UPDATES_SITE_DIR: dist } });
    const top = readFileSync(join(dist, 'index.html'), 'utf8');
    const region = top.slice(top.indexOf('<!-- top:next:begin -->'), top.indexOf('<!-- top:next:end -->'));
    assert.match(region, /<h2 id="up-h">これからの改定<\/h2>/);
    const rows = [...region.matchAll(/<li><time datetime="([^"]+)">[^<]+<\/time> <a href="([^"]+)">([^<]+)<\/a><\/li>/g)].map((m) => [m[1], m[2], m[3]]);
    assert.deepEqual(rows, [[`${y + 1}-01-01`, './seido-keisan/kaitei/#i-a', '甲'], [`${y + 2}-01-01`, './seido-keisan/kaitei/#i-b', '乙'], [`${y + 2}-07-01`, './seido-keisan/kaitei/#i-c', '丙']]);
    assert.match(region, /<a href="\.\/seido-keisan\/kaitei\/">改定カレンダー<\/a>/);
    assert.deepEqual(nextKaitei(items, new Date(today + 'T00:00:00+09:00')).map((x) => x.title), ['甲', '乙', '丙'], '日付は JST の今日で切る（当日は入れない）');
  } finally { rmSync(dist, { recursive: true, force: true }); }
});
