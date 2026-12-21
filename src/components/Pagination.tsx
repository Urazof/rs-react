// Page links: every link keeps the current search and changes only page.
import { Link, useSearchParams } from 'react-router';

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
      {Array.from({ length: pages }, (_, index) => index + 1).map((page) => (
        <Link
          key={page}
          to={pageLink(page)}
          aria-current={page === currentPage ? 'page' : undefined}
        >
          {page}
        </Link>
      ))}
      {currentPage < pages && <Link to={pageLink(currentPage + 1)}>Next</Link>}
    </nav>
  );
}
