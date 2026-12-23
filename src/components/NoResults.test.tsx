// Tests for the empty-result message: beyond page 1 it offers a way back to the first page.
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '../test/renderWithRouter.tsx';
import { NoResults } from './NoResults.tsx';

describe('NoResults', () => {
  it('links back to the first page and keeps the search', () => {
    renderWithRouter(<NoResults />, '/?page=999&search=rick');

    expect(screen.getByText('No characters found.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the first page' })).toHaveAttribute(
      'href',
      '/?page=1&search=rick',
    );
  });

  it('has no link back on the first page', () => {
    renderWithRouter(<NoResults />, '/?page=1&search=zzzz');

    expect(screen.getByText('No characters found.')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
