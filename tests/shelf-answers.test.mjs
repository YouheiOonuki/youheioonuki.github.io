// Q-1228: トップに、誰の棚か 1 行（看板の節の who。h1 の下）と、実際に出る答え（看板の住民税の話題の札に 1 つ）。棚の行は 3。
// 答えの値は字で持つ（Q-1223・Q-1224 の例の値と同じ）。変える時は yorozu-plans の docs/MAINTENANCE.md の手順に従い、2 か所を揃える
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const html = read('index.html');
const data = JSON.parse(read('data/pages.json'));

const cardOf = (html, id) => { const i = html.lastIndexOf('<', html.indexOf(`id="${id}" data-card`)); return html.slice(i, html.startsWith('<div', i) ? html.indexOf('<h2 class="yt-layer"', i) : html.indexOf('</section>', i)); };
const card = (id) => { assert.ok(html.includes(`id="${id}" data-card`), `札 ${id}`); return cardOf(html, id); };
const IDS = ['okane', 'gakko', 'it', 'kazoku', 'atsumari', 'hoshi', 'oto'];

test('Q-1228: 誰の棚か 1 行は、看板の節（お金と制度）の who だけ。トップの h1 の下の 1 行と同じ字で、札・棚の中には無い', () => {
  assert.deepEqual(data.sections.filter((s) => s.who).map((s) => [s.id, s.who]), [['okane', '年末調整・申告・給付の書類を、自分で書く人に']]);
  assert.match(html, /<h1>税・社会保険・給付金の計算<\/h1>\n      <p class="lead">年末調整・申告・給付の書類を、自分で書く人に<\/p>/);
  for (const id of IDS) assert.equal((card(id).match(/class="yt-who"/g) || []).length, 0, id);
});

test('Q-1228: 答えの箱は 看板の住民税・社会保険料の札に 1 つ（学校の箱は、入口の組み直しで外した）。入力の例・結果・リンク先が字で入っている。棚には無い', () => {
  const box = '<a class="yt-ans" href="./seido-keisan/juminzei/"><span class="yt-ai">給与 300 万円・社会保険料 45 万円</span><span class="yt-ao">令和 9 年度の住民税 年 116,500 円</span><span class="yt-ag">自分の数字で計算する</span></a>';
  for (const id of IDS) assert.equal((card(id).match(/class="yt-ans"/g) || []).length, id === 'okane' ? 1 : 0, id);
  const topic = html.match(/<section class="yt-card yt-topic[^"]*" id="okane-juminzei"[\s\S]*?<\/section>/)[0];
  assert.ok(topic.includes(box));
  assert.ok(topic.indexOf('class="yt-ans"') < topic.indexOf('class="yt-cbody"'), '箱は行の一覧の上');
});

test('Q-1228: 答えの箱のリンク先は pages.json に在るページで、その節のもの', () => {
  for (const s of data.sections.filter((x) => x.ans)) for (const a of s.ans) {
    assert.ok(data.pages.some((p) => p.path === a.href && p.section === s.id), `${a.href}`);
  }
});

test('Q-1228: 棚の見える行は 3（PC もスマホも同じ。情シス・PC は別館 2 ＋ ADSearch）。スマホで隠す行は無い', () => {
  const lis = (id) => card(id).match(/<ul class="yt-crows">[\s\S]*?<\/ul>/)[0].match(/<li[^>]*>/g) || [];
  for (const id of IDS.filter((x) => x !== 'okane')) assert.deepEqual(lis(id), ['<li>', '<li>', '<li>'], id);
  const it = card('it');
  for (const name of ['ストップボード', 'エンドボード', 'ADSearch']) assert.match(it.split('<details')[0], new RegExp(`<li><a href="[^"]*"><span class="yt-cn">${name}</span>`), name);
  const cards = JSON.parse(html.match(/<script type="application\/json" id="yt-cards">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(cards.filter((c) => !c.topics).map((c) => [c.id, c.mob]), [['gakko', 3], ['it', 3], ['kazoku', 3], ['atsumari', 3], ['hoshi', 3], ['oto', 3]]);
});

// Q-1239: 学校の札の見える行に出席日数（答えの箱が指す先）。pin は学校でこの 1 件だけ。偏差値・内申点は priority のまま
test('Q-1239: 学校の棚の頭の行は出席日数（pin）。棚の 3 行の中に入り、pin は学校でこの 1 件だけ', () => {
  const c = card('gakko');
  const rows = [...c.split('<details')[0].matchAll(/<li><a href="([^"]*)"><span class="yt-cn">([^<]*)/g)].map((m) => ({ href: m[1], name: m[2] }));
  assert.equal(rows.length, 3);
  assert.deepEqual(rows[0], { href: './gakko-keisan/shusseki/', name: '出席日数・欠課時数' });
  assert.deepEqual(data.pages.filter((p) => p.section === 'gakko' && p.pin).map((p) => p.path), ['/gakko-keisan/shusseki/']);
  for (const p of ['/gakko-keisan/naishin/', '/gakko-keisan/hensachi/']) assert.equal(data.pages.find((x) => x.path === p).pin, undefined, p + ' は pin にしない');
});
