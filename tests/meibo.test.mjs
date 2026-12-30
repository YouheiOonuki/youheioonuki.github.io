// 名簿の貼り付け（tools/common/calc/meibo.js）: 表計算から列ごと貼っても名前だけを取り出し、分からない時は手を出さない
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { rows } = createRequire(import.meta.url)('../tools/common/calc/meibo.js');
const lines = (t) => { const r = rows(t); return r && r.map((x) => x.line); };
const nos = (t) => { const r = rows(t); return r && r.map((x) => x.no); };

test('番号・名前・ふりがな・性別の列（見出し無し・姓名の間は全角の空き）', () => {
  const t = '1\t青木　太郎\tあおき　たろう\t男\n2\t井上　花子\tいのうえ　はなこ\t女\n';
  assert.deepEqual(lines(t), ['青木 太郎,男', '井上 花子,女']);
  assert.deepEqual(nos(t), [1, 2]);
  assert.deepEqual(rows(t).map((x) => x.raw), t.trim().split('\n'));
});
test('見出しの行・列の順が違う・空の行・関係の無い列', () => {
  const t = '組\t出席番号\t氏　名\tフリガナ\t性別\t誕生日\r\n2\t1\t青木 太郎\tアオキ タロウ\t男\t4/3\r\n\r\n\t\t\t\t\t\r\n2\t2\t井上 花子\tイノウエ ハナコ\t女\t5/6\r\n';
  assert.deepEqual(lines(t), ['青木 太郎,男', '井上 花子,女']);
  assert.deepEqual(nos(t), [1, 2]);
  assert.deepEqual(lines('番号\t姓\t名\n1\t青木\t太郎\n2\t井上\tさくら'), ['青木 太郎', '井上 さくら']);
  assert.deepEqual(lines('氏名\n青木\n井上'), ['青木', '井上']);
  assert.deepEqual(nos('番号\t氏名\n2\t井上\n1\t青木'), [2, 1]);
});
test('全角の数字・抜けた番号・名前の無い番号・コンマ', () => {
  assert.deepEqual(nos('１\t青木\n２\t井上\n４\t上田'), [1, 2, 4]);
  assert.deepEqual(lines('1\t青木\n2\t\n3\t上田'), ['青木', '上田']);
  assert.deepEqual(nos('1\t青木\n2\t\n3\t上田'), [1, 3]);
  assert.deepEqual(lines('1,青木,男\n2,井上,女'), ['青木,男', '井上,女']);
});
test('姓と名が別の列（見出し無し）は、番号だけを外してつなぐ。かなの名をよみと間違えない', () => {
  assert.deepEqual(lines('1\t青木\tさくら\n2\t井上\tひなた'), ['青木 さくら', '井上 ひなた']);
});
test('番号の列が無くても、よみの列は外す', () => {
  assert.deepEqual(lines('青木 太郎\tあおき たろう\n井上 花子\tいのうえ はなこ'), ['青木 太郎', '井上 花子']);
  assert.deepEqual(lines('青木\tあおき\n井上\tいのうえ\n上田\tうえだ\n江藤\tえとう\n小川\tおがわ'), ['青木', '井上', '上田', '江藤', '小川']);
});
test('分からない時は null（貼った字のまま読む）', () => {
  for (const t of ['', '\n\n', '青木\n井上', '青木,男\n井上（女）\n\n上田\t女\n江藤 / M ★\n小川,\n青木', '1班\n2班', '1 班\n2 班', '1\n2\n3', '30', '1\t青木', '1\t青木\n井上',
    '2\t青木\n1\t井上', '1\t12\n2\t15', '青木\tさくら\n井上\tひなた', '番号\t氏名', '1\t\n2\t']) assert.equal(rows(t), null, JSON.stringify(t));
});
test('長い字でも遅くならない', () => {
  const t0 = Date.now();
  rows('1\t' + 'あ '.repeat(10000) + '\n2\t' + '\t'.repeat(10000) + '青木');
  rows(Array.from({ length: 5000 }, (_, i) => i + 1 + '\t青木\tあおき').join('\n'));
  assert.ok(Date.now() - t0 < 500);
});
