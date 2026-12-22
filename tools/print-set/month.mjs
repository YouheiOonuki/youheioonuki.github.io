// 印刷物のセットの、月ごとに変わる中身（build.mjs と tests/print-set-month.test.mjs が読む）

/**
 * 行事の語 → その行事が来る月。ここに在る語は、ほかの月のセットに出さない（季語・クロスワード・漢字の読みで同じ表を使う）。
 * 花や天気、時期に幅のある遊び（潮干狩・花火など）は行事に数えない。七夕は月遅れ、名月は 9 月か 10 月、門松は年内に立てる
 */
export const EVENT_MONTHS = {
  正月: [1], 初詣: [1], 双六: [1], 凧揚: [1], 豆撒: [2],
  雛祭: [3], 卒業: [3], 彼岸: [3, 9], 花見: [3, 4, 5], 入学: [4],
  鯉幟: [5], 柏餅: [5], 母の日: [5], 運動会: [5, 6, 9, 10], 衣替え: [6, 10], 夏至: [6],
  七夕: [7, 8], 盆踊: [7, 8], 夏休み: [7, 8], 名月: [9, 10], 月見: [9, 10], 御月見: [9, 10],
  冬至: [12], 柚子湯: [12], クリスマス: [12], 歳暮: [12], 餅搗き: [12], 門松: [12, 1], 大晦日: [12], 年越: [12], 除夜の鐘: [12],
};
const monthNo = (month) => Number(month.slice(5, 7));
/** その語を、その月（YYYY-MM）のセットに出してよいか */
export const inMonth = (word, month) => !Object.hasOwn(EVENT_MONTHS, word) || EVENT_MONTHS[word].includes(monthNo(month));

/** otasuke の語の表 3 つ: ファイル・読み込む変数・その月に来ない行事の語を外す関数 */
export const WORD_TABLES = [
  { file: 'kigo/kigo-data.js', name: 'KigoData', filter: (t, month) => t.filter((r) => inMonth(r[1], month)) },          // [季節, 季語, 読み, 説明]
  { file: 'notore/kana-data.js', name: 'NotoreKana', filter: (t, month) => t.filter((r) => inMonth(r[2], month)) },      // [かな, カギ, 漢字]
  { file: 'notore/kanji-data.js', name: 'NotoreKanji', filter: (t, month) => Object.fromEntries(Object.entries(t).map(([lv, ws]) => [lv, ws.filter((r) => inMonth(r[0], month))])) },   // { むずかしさ: [語, 読み] }
];

/**
 * 季語の紙の [季節, 形]。月の大半が入る季節から選ぶ（区切りは立春・立夏・立秋・立冬で、どれも月の 8 日まで）。1 月は新年と冬。
 * 11 月は冬の語から 12 月の行事が抜けて 3 枚になるので、立冬の前までの秋の語を足す。どの月も大きい字で 5 枚
 */
export function kigoSheets(month) {
  const m = monthNo(month);
  if (m === 1) return [['新年', 'table'], ['新年', 'words'], ['冬', 'table']];
  if (m === 11) return [['秋', 'words'], ['冬', 'table'], ['冬', 'words']];
  const season = m === 12 ? '冬' : m >= 8 ? '秋' : m >= 5 ? '夏' : '春';
  return [[season, 'table'], [season, 'words']];
}

/** 季語の紙を開くときの時計。その月の 15 日の昼（日本時間）。月の初めだと、立春などの前で、前の季節の年になる */
export const clockOf = (month) => new Date(`${month}-15T12:00:00+09:00`);

/** 冷蔵庫の予定表の始まりの日 */
export const firstDay = (month) => `${month}-01`;

/** その月の祝日 { 'M/D': '祝' | '休' }（振替休日・国民の休日は「休」）。C は nittei-kouho/constants.js（内閣府の CSV から）。年が表に無ければ止める */
export function holidayMarks(month, C) {
  const y = Number(month.slice(0, 4));
  if (y < C.HOLIDAY_YEARS.from || y > C.HOLIDAY_YEARS.to) throw new Error(`${y} 年の祝日が nittei-kouho/constants.js に無い`);
  return Object.fromEntries(Object.entries(C.HOLIDAYS).filter(([d]) => d.startsWith(month + '-')).map(([d, n]) => [`${Number(d.slice(5, 7))}/${Number(d.slice(8))}`, n === '休日' ? '休' : '祝']));
}
