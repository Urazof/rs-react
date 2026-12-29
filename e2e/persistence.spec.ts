import { expect, test } from './support/test';

test('keeps the cart when navigating between pages', async ({ shop }) => {
  await shop.goto();
  await shop.addToCart('Backpack');
  await shop.increase('Backpack');

  await shop.openCart();

  await expect(shop.page.getByRole('heading', { name: 'Cart' })).toBeVisible();
  await expect(shop.summary).toContainText('Items: 2');
  await expect(shop.summary).toContainText('Total: $219.90');
  await expect(shop.page.getByText('$109.95 each')).toBeVisible();

  await shop.openCatalog();

  await expect(shop.quantityOf('Backpack')).toHaveText('2');
  await expect(shop.summary).toContainText('Items: 2');
});

test('keeps the cart after a page reload', async ({ shop }) => {
  await shop.goto();
  await shop.addToCart('Slim T-Shirt');
  await shop.increase('Slim T-Shirt');

  await shop.page.reload();

  await expect(shop.quantityOf('Slim T-Shirt')).toHaveText('2');
  await expect(shop.summary).toContainText('Items: 2');
  await expect(shop.summary).toContainText('Total: $44.60');
});

test('drops unknown and invalid entries from a stored cart', async ({ shop }) => {
  await shop.page.addInitScript(() => {
    localStorage.setItem('cart', JSON.stringify({ 1: 1, 999: 2, 2: 5000 }));
  });

  await shop.goto();

  await expect(shop.quantityOf('Backpack')).toHaveText('1');
  await expect(shop.summary).toContainText('Items: 1');
  await expect(shop.summary).toContainText('Total: $109.95');
});

test('starts with an empty cart when the stored cart is broken', async ({ shop }) => {
  await shop.page.addInitScript(() => {
    localStorage.setItem('cart', '{"1":');
  });

  await shop.goto();

  await expect(shop.card('Backpack')).toBeVisible();
  await expect(shop.summary).toContainText('Items: 0');
});
