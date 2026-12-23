// Renders a component inside a memory router (a data router, so Form and loaders work) at the given URL.
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';

export function renderWithRouter(ui: ReactElement, url: string) {
  const router = createMemoryRouter([{ path: '*', element: ui }], { initialEntries: [url] });
  render(<RouterProvider router={router} />);
  return router;
}
