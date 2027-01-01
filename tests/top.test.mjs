// トップの構成（yorozu-plans ROADMAP 7.23・ACCEPTANCE 3 章「束 A … トップの構成」）のテスト
// 使い方: node --test tests/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTop, loadPages, loadSeason, buildAll, stripSeason, searchRows, seasonData, sectionsJa, topicRows, allRows, newest } from '../tools/build-top.mjs';
import { updatesSection, UPDATES_ROWS } from '../tools/build-updates.mjs';
import { GENRES } from '../tools/top/genres.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const YT = loadTop(ROOT);
const data = loadPages(ROOT);
const season = loadSeason(ROOT);

// Q-2671: 道具の名前を知らない人が、する事の言葉で入れる
test('検索: する事の言葉で、その道具が 3 件までに出る。ジャンルの名前では、そのジャンルの行が全部出る', () => {
  const rows = searchRows(data, 'ja'), got = (q) => YT.search(rows, q, 8).map((r) => r.p);
  for (const [q, p] of [['席を決める', '/sekigae/'], ['幹事 席を決める', '/sekigae/'], ['席', '/sekigae/'], ['席替え', '/sekigae/'], ['班を分ける', '/toban/group/'], ['人を分ける', '/toban/group/'], ['順番を決める', '/web-roulette/'],
    ['くじを引く', '/web-roulette/'], ['お金を分ける', '/easy-split/'], ['日にちを決める', '/nittei-kouho/'], ['旅行の予定を作る', '/tabi-shiori/'], ['漢字を練習する', '/gakushu-print/'],
    ['読み方を付ける', '/furigana/'], ['曲の速さを測る', '/web-metronome/'], ['月が出る時間', '/hoshizora-sanpo/tsuki/'],
    ['メタル', 'https://metal.yorozu-craft.com/']]) assert.ok(got(q).slice(0, 3).includes(p), `${q} → ${got(q).join(' ')}`);
  for (const q of ['席を決める', '幹事 席を決める']) assert.equal(got(q)[0], '/sekigae/', q);
  for (const q of ['幹事', '学校', '介護', '星空', '税とお金']) { const g = got(q), nai = rows.filter((r) => r.g.split(/[・（）]/).includes(q) && !g.includes(r.p)); assert.deepEqual(nai.map((r) => r.p), [], q); }
  assert.equal(got('高い').length, 0);
});

test('検索: pages.json の全行が、題名で候補（8 件まで）に出る', () => {
  const rows = searchRows(data, 'ja');
  // 道具のページの全行と、別の host の行（data/genre-more.json）
  const more = JSON.parse(read('data/genre-more.json')).rows.map((r) => r.url).filter((u) => u.startsWith('https://'));
  assert.deepEqual(rows.map((r) => r.p), [...data.pages.map((p) => p.path), ...more]);
  for (const p of data.pages) {
    const got = YT.search(rows, p.title, 8).map((r) => r.p);
    assert.ok(got.includes(p.path), `${p.title} → ${p.path} が候補に無い: ${got.join(' ')}`);
    assert.equal(got[0], p.path, `${p.title} の先頭が ${got[0]}`);
    if (p.short) assert.ok(YT.search(rows, p.short, 8).some((r) => r.p === p.path), `short ${p.short}`);
  }
});

test('検索: 別名・カタカナとひらがな・全角半角で引ける', () => {
  const rows = searchRows(data, 'ja');
  const first = (q) => YT.search(rows, q, 8).map((r) => r.p);
  assert.ok(first('ルビ').includes('/furigana/'));
  assert.ok(first('席順').includes('/sekigae/'));
  assert.ok(first('106万円').includes('/shaho-check/'));
  assert.ok(first('１０６万円').includes('/shaho-check/'));
  assert.ok(first('扶養').includes('/shaho-check/'));
  assert.ok(first('フリガナ').includes('/furigana/'));
  assert.ok(first('年末調整').includes('/seido-keisan/nenmatsu/'));
  assert.ok(YT.search(rows, '年末調整', 8).length <= 8);
  assert.equal(YT.search(rows, 'zzzz存在しない語', 8).length, 0);
  assert.equal(YT.search(rows, '   ', 8).length, 0);
});

test('検索（英語）: 英語の全行が題名と別名で引ける', () => {
  const rows = searchRows(data, 'en');
  assert.equal(rows.length, data.en.pages.length);
  for (const p of data.en.pages) {
    assert.ok(YT.search(rows, p.title, 8).some((r) => r.p === p.path), p.title);
    for (const a of p.aliases || []) assert.ok(YT.search(rows, a, 8).some((r) => r.p === p.path), `${a} → ${p.path}`);
  }
});

test('検索は送信しない: top.js に通信が無く、ページに <form> が無い', () => {
  const js = read('top.js');
  assert.doesNotMatch(js, /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|\.submit\(|new Image/);
  for (const f of ['index.html', 'en/index.html', 'all/index.html', 'for/teachers/index.html']) {
    assert.doesNotMatch(read(f), /<form\b/i, f);
  }
});

test('いまの時期: 日付で月が切り替わる', () => {
  const sd = seasonData(data, season, 'ja');
  const oct = YT.seasonFor(sd, new Date(2026, 9, 3)).map((x) => x.path);
  assert.deepEqual([...oct], ['/seido-keisan/nenmatsu/', '/gakko-keisan/naishin/', '/seido-keisan/koko-mushoka/']);
  const jan = YT.seasonFor(sd, new Date(2027, 0, 1)).map((x) => x.path);
  assert.equal(jan[0], '/seido-keisan/iryohi/');
  const nov30 = YT.seasonFor(sd, new Date(2026, 10, 30)).map((x) => x.path);
  const dec1 = YT.seasonFor(sd, new Date(2026, 11, 1)).map((x) => x.path);
  assert.notDeepEqual([...nov30], [...dec1]);
  assert.ok(dec1.includes('/bingo/'));
  for (let m = 0; m < 12; m++) assert.ok(YT.seasonFor(sd, new Date(2026, m, 15)).length >= 1, `${m + 1} 月が空`);
  // 静的な HTML も作った日の月で出る
  const html = buildAll(data, season, new Date(2027, 6, 10))['en/index.html'](read('en/index.html'));
  assert.match(html, /data-season-key="7"/);
});

test('season.json: 各行のページが pages.json にあり、出典があり、各月 3 件まで（日英）', () => {
  for (const [lang, src, pages] of [['ja', season.months, data.pages], ['en', season.en, data.en.pages]]) {
    const have = new Set(pages.map((p) => p.path));
    assert.equal(Object.keys(src).length, 12, lang);
    for (const [m, list] of Object.entries(src)) {
      assert.ok(list.length <= 3, `${lang} ${m}`);
      for (const x of list) {
        assert.ok(have.has(x.path), `${lang} ${m} 月 ${x.path} が無い`);
        assert.ok(x.source && x.source.length > 3, `${lang} ${m} 月 ${x.path} の出典`);
        assert.ok(x.reason && !/[。.].+[。.]/.test(x.reason), `${lang} ${m} 月 ${x.path} の理由は 1 文`);
      }
    }
  }
});

test('更新情報: 「新しいツール」の見出しは無く、/updates/ を作っている行から 5 件（日付・道具の名前・更新履歴の 1 行）。repo の区間は空で、中身は配信で入る。英語トップの新着は今のまま', () => {
  const html = read('index.html');
  assert.ok(!html.includes('新しいツール') && !html.includes('最近の更新'));
  assert.ok(html.includes('<!-- top:updates:begin --><!-- top:updates:end -->'), 'repo の index.html の区間は空（中身は build-updates.mjs が配信で入れる）');
  const rows = Array.from({ length: UPDATES_ROWS + 2 }, (_, i) => ({ date: `2026-11-${String(20 - i).padStart(2, '0')}`, url: `/t${i}/`, name: `道具${i}`, what: '公開' }));
  const sec = updatesSection(rows.slice(0, UPDATES_ROWS));
  assert.match(sec, /<h2 id="new-h">更新情報<\/h2><a href="\.\/updates\/">すべて見る<\/a>/);
  assert.equal(sec.split('<li>').length - 1, UPDATES_ROWS);
  assert.match(updatesSection([{ date: '2026-11-22', url: '/x/guide.html', name: '道具', what: '直した' }]), /<time datetime="2026-11-22">2026-11-22<\/time> <a href="\.\/x\/guide\.html">道具<\/a> <span class="yt-note">直した<\/span>/);
  assert.equal(newest(data).length, 3);
  assert.match(read('en/index.html'), /class="yt-rows yt-new"/);
});

// 帯 1 つ（id で名指し）の中身
const pane = (html, id) => { const i = html.indexOf(`<section class="t3-band t3-${id}"`); assert.ok(i >= 0, id); return html.slice(i, html.indexOf('</section>', i)); };
const GENRE = GENRES.filter((g) => g[0] !== 'okane').map(([id, name, href]) => [id, name, './' + href]);
test('入口: h1 は 1 つで屋号の外。ジャンルは tools/top/genres.mjs の順で、最初の画面の形と帯が同じ順・同じ行き先。星空で始めない', () => {
  const html = read('index.html');
  const h1 = [...html.matchAll(/<h1>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''));
  assert.equal(h1.length, 1); assert.ok(!h1[0].startsWith('星空'), h1[0]);
  assert.match(html, /<a class="v3-logo" href="\.\/" aria-current="page">yorozu-craft<\/a>/, '屋号は h1 の外');
  assert.ok(GENRE.length >= 4 && GENRE[0][0] !== 'hoshi');
  assert.deepEqual([...html.matchAll(/<a class="t3-pick t3-([a-z]+)" href="([^"]+)"><span class="t3-fig" aria-hidden="true"><svg[\s\S]*?<\/span><span class="t3-name">([^<]+)<\/span><\/a>/g)].map((m) => [m[1], m[3], m[2]]), GENRE);
  assert.deepEqual([...html.matchAll(/<section class="t3-band t3-([a-z]+)" id="g-[a-z]+"[^>]*>[\s\S]*?<h2[^>]*>([^<]+)<\/h2>/g)].map((m) => [m[1], m[2]]), GENRE.map((g) => g.slice(0, 2)));
  const byPath = new Map(data.pages.map((p) => [p.path, p]));
  for (const [id, name, href] of GENRE) {
    const p = pane(html, id), links = [...p.matchAll(/<li><a href="([^"]+)">([^<]+)<\/a><\/li>/g)].map((m) => [m[1], m[2]]);
    assert.ok(links.length >= 3 && links.length <= 8, `${id}: ${links.length} 本`);
    for (const [to, label] of links) { if (to.startsWith('https://')) continue; const r = byPath.get(to.slice(1)); assert.ok(r, to); assert.equal(label, r.name || r.short || r.title.replace(/（[^）]*）/g, '').trim(), to); }
    assert.equal(new Set(links.map((m) => m[0])).size, links.length, id + ' に同じ頁が 2 回');
    assert.ok(p.includes(`<p class="t3-more"><a href="${href}">${name}のツールをすべて見る</a></p>`), id + ' からジャンルの頁へ');
  }
  assert.ok(html.indexOf('role="search"') < html.indexOf('</header>'), '検索の箱は頭');
  assert.ok(html.indexOf('class="t3-picks"') < html.indexOf('class="t3-band') && html.indexOf('class="t3-band') < html.indexOf('class="yt-dates"') && html.indexOf('class="yt-dates"') < html.indexOf('<div class="yt-first">'), '形の並び → 帯 → 更新情報 → LINE・ホーム画面');
  assert.match(html, /<p class="yt-quick"><a href="\.\/line\/">LINE で聞く<\/a>/);
  assert.match(html, /<details class="yt-home">/);
  assert.ok(html.includes('<a href="./all/">すべてのツール</a>'), '脚から /all/ へ');
});

test('総合のトップは入口だけ: 検索の欄の外に、入れる所・押して動かす所が無い。絵は飾り（aria-hidden）で、押せる物はリンクだけ。税とお金は帯の下の 1 行。style 属性とリンクの入れ子は無い', () => {
  const html = read('index.html'), main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  assert.ok(html.indexOf('class="yt-search"') < html.indexOf('<main'), '検索の欄は main の外');
  assert.doesNotMatch(main.replace(/<details class="yt-home">[\s\S]*?<\/details>/, ''), /<(?:input|button|select|textarea|audio|video|canvas|summary)\b|type="range"|contenteditable|tabindex|role="(?:button|slider|radio|group)"|draggable/);
  assert.doesNotMatch(main, /回す|スタート|緑になったら|次の問題|\sstyle="/);
  assert.doesNotMatch(main, /明るくする|暗くする|data-theme/);
  assert.equal((main.match(/<svg viewBox/g) || []).length, GENRE.length * 2, '絵はジャンルごとに 2 つ（入れ子の svg は x・y を持つ）');
  assert.equal((main.match(/class="t3-(?:fig|pic)" aria-hidden="true"><svg viewBox/g) || []).length, GENRE.length * 2, '絵は全部 aria-hidden の箱の中');
  const zei = [...main.matchAll(/href="\.\/seido-keisan\/[^"]*"/g)];
  assert.equal(zei.length, 1, '税とお金へのリンクは 1 本'); assert.ok(zei[0].index > main.lastIndexOf('class="t3-band'), '帯より下');
  assert.doesNotMatch(main.slice(0, main.indexOf('class="yt-dates"')), /税|年末調整/);
  assert.doesNotMatch(html, /ops-signals/i);
  let deep = 0; const body = html.slice(html.indexOf('<body'), html.indexOf('<!-- top:data:begin -->'));
  for (const m of body.matchAll(/<(\/?)a\b/g)) { deep += m[1] ? -1 : 1; assert.ok(deep === 0 || deep === 1, `リンクの入れ子 ${body.slice(m.index, m.index + 80)}`); }
});

test('top.js: 本館を離れた道具の Service Worker に更新を確かめさせる所と、日めくりの日が残っている', () => {
  const js = read('top.js');
  assert.ok(js.includes("if (['/henkan/', '/ai-log/', '/fitbit-export/'].indexOf(new URL(r.scope).pathname) >= 0) r.update()"));
  assert.match(read('index.html'), /<script src="\.\/top\.js" defer><\/script>/);
});

test('話題（税とお金の 5 つ）: 話題を持つのは税とお金の頁だけで、全部に一言が在る。決まりを外すと止まる', () => {
  const TOPICS = [['nenmatsu', '年末調整・申告'], ['kyufu', '給付金・年金'], ['kakei', '住宅ローン・家計'], ['juminzei', '住民税・社会保険料'], ['yotei', '期限と予定']];
  assert.deepEqual(data.sections[0].topics.map((t) => [t.id, t.name]), TOPICS);
  const secs = sectionsJa(data);
  assert.equal(TOPICS.flatMap(([id]) => topicRows(secs, id)).length, data.pages.filter((p) => p.topic).length);
  for (const p of data.pages.filter((x) => x.section === 'okane')) assert.ok((p.topic && p.note) || p.path === '/seido-keisan/', p.path + ' に topic と note');
  assert.deepEqual(data.pages.filter((x) => x.section !== 'okane' && x.topic).map((p) => p.path), []);
  const other = data.pages.find((p) => p.section !== 'okane' && p.note != null).path;
  const bad = structuredClone(data); bad.pages.find((p) => p.path === other).topic = 'nai';
  assert.throws(() => sectionsJa(bad), /topic「nai」が看板の節の topics に無い/);
  const noTopic = structuredClone(data); delete noTopic.pages.find((p) => p.section === 'okane' && p.topic).topic;
  assert.throws(() => sectionsJa(noTopic), /topic が無い/);
});

test('トップの窓（D366）: 名前は問いの形、見える字は例の一行。/all/ も同じ形、/for/ は「ツールを探す」のまま', () => {
  const top = read('index.html');
  assert.match(top, /<label for="yt-q" class="visually-hidden">ツールを検索<\/label>/);
  assert.match(top, /placeholder="ビンゴ、今夜の星座"/);
  assert.match(read('all/index.html'), /<label for="yt-q" class="visually-hidden">ツールを検索<\/label>/);
  assert.match(read('for/teachers/index.html'), /<label for="yt-q">ツールを探す<\/label>/);
});

test('作った欄が data と同じ（node tools/build-top.mjs 済み）', () => {
  for (const [f, fn] of Object.entries(buildAll(data, season))) {
    const html = read(f);
    assert.equal(stripSeason(fn(html)), stripSeason(html), `${f} が古い`);
  }
});

test('節の目次は /all/ だけで、並びはジャンルの帯と同じ', () => {
  assert.ok(!read('index.html').includes('class="yt-toc"'));
  const all = read('all/index.html'), toc = all.match(/<nav class="yt-toc"[\s\S]*?<\/nav>/)[0];
  const SEC = ['tamesu', 'atsumari', 'oto', 'gakko', 'hoshi', 'okane'];
  assert.deepEqual([...toc.matchAll(/href="#([a-z]+)"/g)].map((m) => m[1]), SEC);
  assert.deepEqual([...all.matchAll(/<section class="yt-sec g-[a-z]+" id="([a-z]+)"/g)].map((m) => m[1]), [...SEC, 'site']);
  const names = new Map(data.sections.map((x) => [x.id, x.name]));
  assert.deepEqual(SEC.map((x) => names.get(x)), ['あそぶ・ためす', 'イベント・幹事', '音楽', '学び', '星空', '税とお金']);
  for (const p of data.pages) if (p.note != null) assert.ok([...p.note].length <= 15, p.note);
});

test('アクセシビリティ: スキップリンク・combobox/listbox・aria-live・lang と hreflang', () => {
  for (const [f, lang] of [['index.html', 'ja'], ['en/index.html', 'en'], ['all/index.html', 'ja']]) {
    const h = read(f);
    assert.match(h, new RegExp(`<html lang="${lang}"`), f);
    assert.match(h, /<a class="yt-skip" href="#main">/, f);
    assert.match(h, /<main id="main"[ >]/, f);
    assert.match(h, /role="combobox"[^>]*aria-autocomplete="list"[^>]*aria-expanded="false"[^>]*aria-controls="yt-q-list"/, f);
    assert.match(h, /<ul id="yt-q-list" role="listbox"/, f);
    assert.match(h, /aria-live="polite"/, f);
    assert.match(h, /<label for="yt-q"( class="visually-hidden")?>/, f);
  }
  assert.match(read('index.html'), /hreflang="en" href="https:\/\/yorozu-craft.com\/en\/"/);
  assert.match(read('en/index.html'), /hreflang="ja" href="https:\/\/yorozu-craft.com\/"/);
  const js = read('top.js');
  for (const k of ['ArrowDown', 'ArrowUp', 'Enter', 'Escape', 'aria-activedescendant', 'aria-selected']) assert.ok(js.includes(k), k);
});

test('デザイン: 動きなし・強調色の面は「いまの時期」だけ・字は 14px 以上', () => {
  const css = read('top.css');
  assert.doesNotMatch(css, /animation|transition|@keyframes|marquee/);
  for (const m of css.matchAll(/([^{}]+)\{([^}]*var\(--accent(?:-soft)?\)[^}]*)\}/g)) assert.match(m[1], /yt-season/, `強調色: ${m[1].trim()}`);
  assert.doesNotMatch(css, /font-size:\s*(?:0\.[0-7]|1[0-3]px|\d(?:\.\d+)?px)/);
  assert.doesNotMatch(css, /box-shadow/);
});

test('すべての道具（/all/）: pages.json の全行が 1 回ずつ', () => {
  const rows = allRows(data).flatMap((s) => s.items.flatMap((i) => [i.page.path, ...i.kids.map((k) => k.path)]));
  assert.equal(rows.length, data.pages.length);
  assert.equal(new Set(rows).size, data.pages.length);
  const html = read('all/index.html');
  for (const p of data.pages) assert.ok(html.includes(`href="../${p.path.slice(1)}"`), p.path);
});

test('英語トップ: 同じ骨組み（検索・いまの時期・誰向け 2・帯 2・新着）', () => {
  const h = read('en/index.html');
  assert.equal((h.match(/<section class="t3-band t3-[a-z]+" id="(life|learn)"/g) || []).length, 2);
  assert.equal((h.match(/<li><a href="#(life|learn)">/g) || []).length, 2);
  assert.match(h, /class="yt-season"/);
  assert.match(h, /class="yt-rows yt-new"/);
  for (const p of data.en.pages) assert.ok(h.includes(`href="..${p.path}"`), p.path);
});

test('英語トップ: 日本に住む人の道具（en.head）が、いまの時期より上に、書いた順で出る（Q-2850）', () => {
  const h = read('en/index.html'), head = data.en.head;
  assert.deepEqual(head.slice(0, 2), ['/seido-keisan/en/take-home-pay/', '/seido-keisan/en/pension-refund/']);
  assert.ok(head.length <= 3);
  const top = h.slice(h.indexOf('<!-- top:head:begin -->'), h.indexOf('<!-- top:head:end -->'));
  assert.deepEqual([...top.matchAll(/<a href="\.\.(\/[^"]+)"/g)].map((m) => m[1]), head);
  assert.ok(h.indexOf('id="head-h"') < h.indexOf('id="season-h"'));
});

test('英語トップ: 候補の一覧の aria-label は英文（「の候補」を混ぜない。Q-822）', () => {
  const h = read('en/index.html');
  assert.ok(!h.includes('の候補'));
  assert.match(h, /role="listbox" aria-label="Tool suggestions"/);
});

test('アイコン: /all/ の全行と、いまの時期の入れ替え（1 月）に、その道具の favicon.svg（alt 空・寸法あり・1 画面目より下は lazy）', () => {
  const fs = (u) => u.replace(/^(\.\.\/|\.\/)/, '').split('/')[0];
  const check = (html, sel, lazy, f) => {
    const items = [...html.matchAll(sel)];
    assert.ok(items.length > 0, `${f} に行が無い`);
    for (const m of items) {
      const [, href, img] = m;
      assert.ok(img, `${f} ${href} にアイコンが無い`);
      assert.match(img, /alt=""/, `${f} ${href} の alt`);
      assert.match(img, /width="(2[0-4])" height="\1"/, `${f} ${href} の寸法`);
      const src = img.match(/src="([^"]+)"/)[1];
      if (YT.ROOT_DIRS.includes(fs(href))) {
        // サイト本体の中のページ（/line/ など）は本体の favicon.svg
        assert.match(src, /^(\.\.\/|\.\/)favicon\.svg$/, `${f} ${href} の src（サイト本体）`);
        assert.equal(/loading="lazy"/.test(img), lazy, `${f} ${href} の loading`);
        continue;
      }
      assert.match(src, /^(\.\.\/|\.\/)[^/]+\/favicon\.svg$/, `${f} ${href} の src`);
      assert.equal(fs(src), fs(href), `${f} ${href} は親リポジトリのアイコン`);
      assert.equal(/loading="lazy"/.test(img), lazy, `${f} ${href} の loading`);
    }
    return items.length;
  };
  const row = /<li><a class="yt-name" href="([^"]+)">(<img class="yt-ico"[^>]*>)?/g;
  const top = read('index.html'), all = read('all/index.html');
  assert.ok(!top.includes('class="yt-ico"'), 'トップの札の行にアイコンは付けない（札の中は名前だけ。v3）');
  assert.equal(check(all, row, true, 'all/index.html'), allRows(data).reduce((n, s) => n + s.items.length, 0));
  // 月が変わったときの入れ替え（top.js）も同じ形
  const sd = seasonData(data, season, 'ja');
  const h = YT.seasonItemsHtml(YT.seasonFor(sd, new Date(2027, 0, 1)), './', true);
  assert.equal(check(h, /<li><a href="([^"]+)"><strong>(<img class="yt-ico"[^>]*>)?/g, false, '1 月'), YT.seasonFor(sd, new Date(2027, 0, 1)).length);
  // 新しい画像は作らない: 指す先はすべて既存のリポジトリ（pages.json の第 1 階層）
  const repos = new Set(data.pages.map((p) => p.path.split('/')[1]));
  for (const m of (top + all).matchAll(/class="yt-ico" src="(?:\.\.\/|\.\/)([^/]+)\/favicon\.svg"/g)) assert.ok(repos.has(m[1]), m[1]);
});

test('D849・Q-1081（v2）: title・og:title、description・og:description が食い違わない。頭に説明の行・断りの文は置かない', () => {
  const top = read('index.html');
  const meta = (re) => (top.match(re) || [])[1];
  const title = meta(/<title>([^<]+)<\/title>/), desc = meta(/<meta name="description" content="([^"]+)">/);
  assert.equal(title, 'クイズ・くじ引き・音楽・学びのツール｜yorozu-craft'); assert.doesNotMatch(title + desc, /税|年末調整/);
  assert.equal(meta(/<meta property="og:title" content="([^"]+)">/), title);
  assert.equal(meta(/<meta property="og:description" content="([^"]+)">/), desc);
  for (const w of ['無料ツール集', 'ちょっと便利', '便利ツール', '少しずつ増やして']) assert.ok(!(title + desc).includes(w), w);
  assert.ok(desc && !desc.includes('登録なし・無料'));
  assert.doesNotMatch(top.slice(top.indexOf('<header'), top.indexOf('<!-- top:search:begin -->')), /class="(?:trust|lead)|。/);
  assert.doesNotMatch(top, /その制度、あなたの場合はいくら|いつ上げるか。誰の障害か|法令と国税庁・厚生労働省などの資料どおりに|ちょっと計算したい|入れた文は、探すためにサーバーへ送ります|（広告なし）|確かめ方|年末調整で、いくら戻るか|保険料控除は、いくら効くか|住民税は、来年いくらか/);
  assert.ok(top.includes('<a href="./about.html#kakunin">計算の根拠</a>') && top.includes('<a href="./api/">公開データ</a>'), '脚に 計算の根拠・公開データ');
  for (const href of ['./about.html', './privacy-policy.html', './post/']) assert.ok(top.includes('<a href="' + href + '">'), href);
  const about = read('about.html');
  assert.match(about, /<h2 id="kakunin">計算の根拠<\/h2>/, 'Q-1219: 見出しは 計算の根拠（id は kakunin のまま）');
  assert.ok(!about.includes('確かめ方'), 'Q-1219: about に「確かめ方」は無い');
});

test('D849・Q-1082: about の「内容」は柱を言い、入力の扱いは「入力したデータの扱い」の節の 1 か所だけが書く（著作権の節の「ブラウザ内でのみ」は無い）', () => {
  const about = read('about.html');
  assert.match(about, /<dt>内容<\/dt>\s*<dd>税・社会保険・学校の制度の計算機と、暮らし・学校・仕事で使うツールの制作・公開。/);
  assert.ok(!about.includes('ちょっと便利なツール'));
  assert.ok(!about.includes('ブラウザ内でのみ扱われ'));
  assert.match(about, /<h2>入力したデータの扱い<\/h2>\s*<p>多くのツールは、入力した内容をお使いのブラウザの中だけで計算します。/);
});

test('節の頭の 1 文（D865）: lead の在る節だけ、/all/ の節の頭に 1 回。トップには出さない', () => {
  const html = read('index.html'), all = read('all/index.html');
  const leads = data.sections.filter((s) => s.lead).map((s) => s.id);
  assert.deepEqual(leads, ['okane', 'gakko', 'hoshi']);
  for (const s of data.sections.filter((x) => x.lead)) {
    assert.equal(html.split(s.lead).length - 1, 0, s.id + ': トップには出さない');
    assert.equal(all.split(`<p class="yt-lead">${s.lead}</p>`).length - 1, 1, s.id + ': /all/ に 1 回');
  }
  assert.match(updatesSection([]), /<h2 id="new-h">更新情報<\/h2><a href="\.\/updates\/">すべて見る<\/a>/);
});

test('D874・Q-1116: about の「このサイトについて」は節の名前を並べない。英語に確かめ方の節（日本語と同じ事実の 5 行）と、運営者の紹介の 4 文目', () => {
  const ja = read('about.html'), en = read('en/about.html');
  assert.ok(!ja.includes('道具は使う人ごとに分けて並べています'), 'Q-1219: 2 段落目は消した（D1012）');
  assert.match(ja, /<h2>このサイトについて<\/h2>\s*<p>yorozu-craft は、情報システムの仕事をしている個人が作っているサイトです。/);
  assert.match(en, /<dt>What we do<\/dt>\s*<dd>Calculators for Japan's tax and benefit rules with official sources, /);
  assert.ok(!en.includes('Small, useful tools'));
  const sec = en.slice(en.indexOf('<h2 id="check">How the tools are made and checked</h2>'), en.indexOf('<h2>Disclaimer</h2>'));
  assert.ok(sec.length > 0 && en.indexOf('</dl>') < en.indexOf('<h2 id="check">'));
  assert.equal(sec.split('<li>').length - 1, 5);
  for (const href of ['../seido-keisan/kaitei/', '../api/']) assert.ok(sec.includes(`href="${href}"`), href);
  assert.match(en, /How the figures are checked is described <a href="#check">below<\/a>\.<\/p>/);
});

test('検索: 長い文（一覧に無い語）でも 1 打の計算が短い。200 字を超える文は部分に分けない', () => {
  const rows = JSON.parse(read('search-index.json')).rows, text = '来週の会議で使う資料をまとめて作りたいけれど何から始めるか迷っている'.repeat(10);
  YT.search(rows, text.slice(0, 200), 8);
  const at = performance.now(); for (let i = 0; i < 5; i++) YT.search(rows, text.slice(0, 200), 8);
  assert.ok((performance.now() - at) / 5 < 25, `200 字 ${(performance.now() - at) / 5} ms`);
  assert.equal(YT.search(rows, `年末調整${text.slice(0, 197)}`, 8).length, 0);
  assert.equal(YT.search(rows, `親の医療費が高い`, 8).length, 3);
});

test('検索の欄は、変換を決める Enter（isComposing・keyCode 229）で探さない（top.js と screen-v3.js）', () => {
  assert.match(read('top.js'), /addEventListener\('keydown', function \(e\) \{\s*if \(e\.isComposing \|\| e\.keyCode === 229\) return;/);
  assert.match(read('screen-v3.js'), /e\.key === 'Enter' && !e\.isComposing && e\.keyCode !== 229/);
});
