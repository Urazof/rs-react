// Tests for the page links: they keep the search, mark the current page and hide Previous/Next at the edges.
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '../test/renderWithRouter.tsx';
import { Pagination } from './Pagination.tsx';

describe('Pagination', () => {
  it('links to every page and keeps the search', () => {
    renderWithRouter(<Pagination pages={5} />, '/?page=2&search=rick');

    expect(screen.getByRole('link', { name: '3' })).toHaveAttribute('href', '/?page=3&search=rick');
    expect(screen.getByRole('link', { name: 'Previous' })).toHaveAttribute(
      'href',
      '/?page=1&search=rick',
    );
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/?page=3&search=rick',
    );
  });

  it('marks only the current page', () => {
    renderWithRouter(<Pagination pages={5} />, '/?page=2');

    expect(screen.getByRole('link', { name: '2' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: '3' })).not.toHaveAttribute('aria-current');
  });

  it('has no Previous link on the first page', () => {
    renderWithRouter(<Pagination pages={5} />, '/?page=1');

    expect(screen.queryByRole('link', { name: 'Previous' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Next' })).toBeInTheDocument();
  });

  it('has no Next link on the last page', () => {
    renderWithRouter(<Pagination pages={5} />, '/?page=5');

    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Previous' })).toBeInTheDocument();
  });

  it('shows only a window of pages when there are many', () => {
    renderWithRouter(<Pagination pages={42} />, '/?page=20&search=rick');

    for (const name of ['1', '19', '20', '21', '42', 'Previous', 'Next']) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument();
    }
    expect(screen.queryByRole('link', { name: '10' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: '21' })).toHaveAttribute(
      'href',
      '/?page=21&search=rick',
    );
  });
});
