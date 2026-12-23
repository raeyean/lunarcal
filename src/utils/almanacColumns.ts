/**
 * Lays out 宜 / 忌 items in vertical columns, right to left, as the printed
 * almanac does: up to two items a column, and no more than `COLUMN_CHARS`
 * characters so long names such as 餘事勿取 get a column of their own.
 */
const COLUMN_CHARS = 5;

export function almanacColumns(items: string[], maxColumns: number): { columns: string[][]; hidden: number } {
  const columns: string[][] = [];
  let shown = 0;
  for (const item of items) {
    const last = columns[columns.length - 1];
    if (last?.length === 1 && last[0].length + item.length <= COLUMN_CHARS) {
      last.push(item);
    } else if (columns.length < maxColumns) {
      columns.push([item]);
    } else {
      break;
    }
    shown++;
  }
  return { columns, hidden: items.length - shown };
}
