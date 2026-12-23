// Route table (exported for tests, which render it in a memory router) and the browser router built from it.
// Layout wraps the list (with the nested details route), About and the catch-all 404.
import { createBrowserRouter, type RouteObject } from 'react-router';
import { getBasename } from './basename.ts';
import { Layout } from './components/Layout.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { DetailsError } from './pages/DetailsError.tsx';
import { DetailsPage } from './pages/DetailsPage.tsx';
import { detailsLoader } from './pages/detailsLoader.ts';
import { HomePage } from './pages/HomePage.tsx';
import { homeLoader } from './pages/homeLoader.ts';
import { NotFoundPage } from './pages/NotFoundPage.tsx';

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: Layout,
    children: [
      {
        // No path: this route only adds the list around its children, so "/" and "/details/:id" both show it.
        Component: HomePage,
        loader: homeLoader,
        children: [
          { index: true },
          {
            path: 'details/:id',
            Component: DetailsPage,
            loader: detailsLoader,
            ErrorBoundary: DetailsError,
          },
        ],
      },
      { path: 'about', Component: AboutPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
];

export const router = createBrowserRouter(routes, { basename: getBasename() || '/' });
