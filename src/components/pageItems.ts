// Which items the pagination shows: first and last page, the pages around the current one, and gaps between them.
export type PageItem = { page: number } | { gapAfter: number };

const SHOW_ALL_UP_TO = 7;

export function getPageItems(current: number, total: number, siblings = 1): PageItem[] {
  if (total <= SHOW_ALL_UP_TO) {
    return Array.from({ length: total }, (_, index) => ({ page: index + 1 }));
  }

  const visible = Array.from({ length: total }, (_, index) => index + 1).filter(
    (page) => page === 1 || page === total || Math.abs(page - current) <= siblings,
  );

  const items: PageItem[] = [];
  let previous = 0;
  for (const page of visible) {
    if (page - previous === 2) {
      // A gap of a single page is shorter to show than to replace with "...".
      items.push({ page: previous + 1 });
    } else if (page - previous > 2) {
      items.push({ gapAfter: previous });
    }
    items.push({ page });
    previous = page;
  }
  return items;
}
