// 印刷物のセットの、月ごとに変わる中身と、クロスワードの盤の検め（build.mjs と tests/print-set-month.test.mjs が読む）

/** 季語の紙の [季節, 形]。月の大半が入る季節から選ぶ（区切りは立春・立夏・立秋・立冬で、どれも月の 8 日まで）。1 月は新年と冬。どの月も大きい字で 5 枚になる */
export function kigoSheets(month) {
  const m = Number(month.slice(5, 7));
  if (m === 1) return [['新年', 'table'], ['新年', 'words'], ['冬', 'words']];
  const season = m >= 11 ? '冬' : m >= 8 ? '秋' : m >= 5 ? '夏' : '春';
  return [[season, 'table'], [season, 'words']];
}

/** 季語の紙を開くときの時計。その月の 15 日の昼（日本時間）。月の初めだと、立春などの前で、前の季節の年になる */
export const clockOf = (month) => new Date(`${month}-15T12:00:00+09:00`);

/** クロスワードの盤（字のますの [行, 列] の並び）に、外とつながらない空きが在るか */
export function hasHole(cells) {
  const H = Math.max(...cells.map((c) => c[0])) + 1, W = Math.max(...cells.map((c) => c[1])) + 1;
  const seen = new Set(cells.map((c) => c.join()));
  const stack = [[-1, -1]];
  while (stack.length) {
    const [r, c] = stack.pop();
    if (r < -1 || c < -1 || r > H || c > W || seen.has(r + ',' + c)) continue;
    seen.add(r + ',' + c);
    stack.push([r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]);
  }
  return seen.size < (H + 2) * (W + 2);
}
