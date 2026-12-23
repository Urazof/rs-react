// Tests for the search form: it shows the URL value and a submit puts search and page=1 into the URL.
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithRouter } from '../test/renderWithRouter.tsx';
import { SearchForm } from './SearchForm.tsx';

describe('SearchForm', () => {
  it('shows the search from the URL', () => {
    renderWithRouter(<SearchForm />, '/?page=2&search=rick');

    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('rick');
  });

  it('puts the new search and page=1 into the URL on submit', async () => {
    const router = renderWithRouter(<SearchForm />, '/?page=3&search=rick');

    const input = screen.getByRole('searchbox', { name: 'Search' });
    await userEvent.clear(input);
    await userEvent.type(input, 'morty');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(router.state.location.search).toBe('?search=morty&page=1');
  });

  it('shows the URL value again after going back', async () => {
    const router = renderWithRouter(<SearchForm />, '/?search=rick');

    const input = screen.getByRole('searchbox', { name: 'Search' });
    await userEvent.clear(input);
    await userEvent.type(input, 'morty{Enter}');
    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('morty');

    await act(async () => {
      await router.navigate(-1);
    });

    expect(screen.getByRole('searchbox', { name: 'Search' })).toHaveValue('rick');
  });
});
