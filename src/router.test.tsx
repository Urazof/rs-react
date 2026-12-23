// Tests for the whole route table rendered in a memory router with a stubbed API: list, details, errors, About, 404.
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { routes } from './router.tsx';
import { jsonResponse, listBody, makeCharacter, stubFetch } from './test/fixtures.ts';

const names: Record<number, string> = { 1: 'Rick Sanchez', 2: 'Morty Smith' };

function stubApi() {
  return stubFetch((url) => {
    const id = Number(url.split('/character/')[1]);
    if (id === 999) {
      return jsonResponse({ error: 'Character not found' }, 404);
    }
    if (id > 0) {
      return jsonResponse(makeCharacter(id, names[id] ?? `Character ${id}`));
    }
    return jsonResponse(listBody([makeCharacter(1, names[1]!), makeCharacter(2, names[2]!)], 3));
  });
}

function renderRoutes(url: string, basename?: string) {
  const router = createMemoryRouter(routes, { initialEntries: [url], basename });
  render(<RouterProvider router={router} />);
  return router;
}

describe('list routes', () => {
  it('shows the list and no details on the first load', async () => {
    stubApi();

    renderRoutes('/?page=1');

    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.queryByRole('article', { name: 'Character details' })).not.toBeInTheDocument();
  });

  it('adds page=1 to an address without a page', async () => {
    stubApi();

    const router = renderRoutes('/?search=rick');

    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('?search=rick&page=1');
  });
});

describe('details routes', () => {
  it('shows the details next to the list for a details address', async () => {
    stubApi();

    renderRoutes('/details/2?page=1');

    const card = await screen.findByRole('article', { name: 'Character details' });
    expect(within(card).getByRole('heading', { name: 'Morty Smith' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });

  it('opens a character and closes it keeping page and search', async () => {
    stubApi();
    const router = renderRoutes('/?page=2&search=m');

    await userEvent.click(await screen.findByRole('link', { name: 'Morty Smith' }));
    const card = await screen.findByRole('article', { name: 'Character details' });
    expect(router.state.location.pathname + router.state.location.search).toBe(
      '/details/2?page=2&search=m',
    );

    await userEvent.click(within(card).getByRole('link', { name: 'Close' }));

    expect(screen.queryByRole('article', { name: 'Character details' })).not.toBeInTheDocument();
    expect(router.state.location.pathname + router.state.location.search).toBe('/?page=2&search=m');
  });

  it('shows an error in place of the card and keeps the list', async () => {
    stubApi();

    renderRoutes('/details/999?page=1');

    expect(await screen.findByRole('alert')).toHaveTextContent('Character not found');
    expect(screen.getByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });
});

describe('pagination and search', () => {
  it('requests the next page when a page link is clicked', async () => {
    const fetchMock = stubApi();
    const router = renderRoutes('/?page=1');

    await userEvent.click(await screen.findByRole('link', { name: '2' }));

    expect(router.state.location.search).toBe('?page=2');
    expect(fetchMock.mock.calls.map((call) => String(call[0]))).toContain(
      'https://rickandmortyapi.com/api/character?page=2',
    );
  });

  it('searches from the form and resets the page', async () => {
    const fetchMock = stubApi();
    const router = renderRoutes('/?page=3');

    await userEvent.type(await screen.findByRole('searchbox', { name: 'Search' }), 'morty{Enter}');

    expect(router.state.location.search).toBe('?search=morty&page=1');
    expect(fetchMock.mock.calls.map((call) => String(call[0]))).toContain(
      'https://rickandmortyapi.com/api/character?page=1&name=morty',
    );
  });

  it('shows a message instead of an empty list when nothing is found', async () => {
    stubFetch(() => jsonResponse({ error: 'There is nothing here' }, 404));

    renderRoutes('/?page=1&search=zzzz');

    expect(await screen.findByText('No characters found.')).toBeInTheDocument();
  });
});

describe('other pages', () => {
  it('shows the About page from the navigation', async () => {
    stubApi();
    renderRoutes('/?page=1');

    await userEvent.click(await screen.findByRole('link', { name: 'About' }));

    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'RS School React course' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  it('shows the 404 page for an unknown address and links back to the app', async () => {
    stubApi();
    renderRoutes('/abc');

    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Back to the character list' }));

    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });
});

describe('served under a path prefix', () => {
  const basename = '/rs-react/routing';

  it('adds page=1 without doubling the prefix', async () => {
    stubApi();
    vi.stubEnv('BASE_URL', `${basename}/`);

    const router = renderRoutes(`${basename}/details/2?search=smith`, basename);

    expect(await screen.findByRole('article', { name: 'Character details' })).toBeInTheDocument();
    expect(router.state.location.pathname + router.state.location.search).toBe(
      `${basename}/details/2?search=smith&page=1`,
    );
  });

  it('builds links with the prefix and shows 404 for an unknown address', () => {
    stubApi();
    vi.stubEnv('BASE_URL', `${basename}/`);

    renderRoutes(`${basename}/nowhere`, basename);

    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the character list' })).toHaveAttribute(
      'href',
      basename,
    );
  });
});
