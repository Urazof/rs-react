// About and 404: reachable by link and by address, with a way back into the app.
import { expect, test } from './support/test.ts';

test.describe('other pages', () => {
  test('opens About from the navigation and shows the course link', async ({ page, catalog }) => {
    await catalog.open('/');

    await page.getByRole('link', { name: 'About' }).click();

    await expect(page.getByRole('heading', { name: 'About' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'RS School React course' })).toHaveAttribute(
      'href',
      'https://rs.school/courses/reactjs',
    );
  });

  test('shows 404 for an unknown address and links back to the app', async ({ page, catalog }) => {
    await catalog.open('/definitely/not/here');

    await expect(page.getByRole('heading', { name: '404' })).toBeVisible();

    await page.getByRole('link', { name: 'Back to the character list' }).click();

    await expect(catalog.character('Rick Sanchez')).toBeVisible();
  });
});
