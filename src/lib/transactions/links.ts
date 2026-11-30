import { monthEnd } from "@/lib/dates";

/** `from`/`to` covering a month up to an optional inclusive cutoff date. */
export function monthRangeQuery(
  month: string,
  through = monthEnd(month),
): string {
  return `from=${month}-01&to=${through}`;
}

/** Transactions filtered to one leaf category for a month. */
export function leafTransactionsHref(
  categoryId: number,
  month: string,
  through?: string,
) {
  return `/transactions?category=${categoryId}&${monthRangeQuery(month, through)}`;
}

/** Transactions filtered to every leaf under a group for a month. */
export function groupTransactionsHref(
  parentId: number,
  month: string,
  through?: string,
) {
  return `/transactions?group=${parentId}&${monthRangeQuery(month, through)}`;
}
