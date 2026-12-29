import { expect, test } from './support/test';

const LIGHT_BACKGROUND = 'rgb(246, 247, 251)';
const DARK_BACKGROUND = 'rgb(18, 20, 28)';

test.describe('with a light system theme', () => {
  test.use({ colorScheme: 'light' });

  test('toggles the theme and repaints the page', async ({ shop }) => {
    await shop.goto();
    await expect(shop.page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(shop.page.locator('body')).toHaveCSS('background-color', LIGHT_BACKGROUND);

    await shop.themeToggle.click();

    await expect(shop.themeToggle).toHaveAttribute('aria-pressed', 'true');
    await expect(shop.page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(shop.page.locator('body')).toHaveCSS('background-color', DARK_BACKGROUND);
  });

  test('keeps the chosen theme after a reload and on other pages', async ({ shop }) => {
    await shop.goto();
    await shop.themeToggle.click();

    await shop.page.reload();
    await expect(shop.page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await shop.openCart();
    await expect(shop.page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(shop.themeToggle).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('with a dark system theme', () => {
  test.use({ colorScheme: 'dark' });

  test('starts dark and lets the user switch back', async ({ shop }) => {
    await shop.goto();
    await expect(shop.page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await shop.themeToggle.click();

    await expect(shop.page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(shop.page.locator('body')).toHaveCSS('background-color', LIGHT_BACKGROUND);
  });
});
