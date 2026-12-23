// Page links in a window (first, last, neighbours of the current page); every link keeps the search and changes only page.
import { Link, useSearchParams } from 'react-router';
import { getPageItems } from './pageItems.ts';

type PaginationProps = {
  pages: number;
};

export function Pagination({ pages }: PaginationProps) {
  const [searchParams] = useSearchParams();
  const currentPage = Number(searchParams.get('page') ?? '1');

  const pageLink = (page: number): string => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(page));
    return `?${params}`;
  };

  return (
    <nav aria-label="Pagination">
      {currentPage > 1 && <Link to={pageLink(currentPage - 1)}>Previous</Link>}
      {getPageItems(currentPage, pages).map((item) =>
        'page' in item ? (
          <Link
            key={item.page}
            to={pageLink(item.page)}
            aria-current={item.page === currentPage ? 'page' : undefined}
          >
            {item.page}
          </Link>
        ) : (
          <span key={`gap-after-${item.gapAfter}`} className="pagination__gap" aria-hidden="true">
            …
          </span>
        ),
      )}
      {currentPage < pages && <Link to={pageLink(currentPage + 1)}>Next</Link>}
    </nav>
  );
}
