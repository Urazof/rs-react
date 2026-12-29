import { expect, test } from './support/test';

test.beforeEach(async ({ shop }) => {
  await shop.goto();
  await expect(shop.card('Backpack')).toBeVisible();
});

test('shows an empty cart summary at the start', async ({ shop }) => {
  await expect(shop.summary).toContainText('Items: 0');
  await expect(shop.summary).toContainText('Total: $0.00');
});

test('adds a product to the cart', async ({ shop }) => {
  await shop.addToCart('Backpack');

  await expect(shop.quantityOf('Backpack')).toHaveText('1');
  await expect(shop.summary).toContainText('Items: 1');
  await expect(shop.summary).toContainText('Total: $109.95');
});

test('adds different products', async ({ shop }) => {
  await shop.addToCart('Backpack');
  await shop.addToCart('Slim T-Shirt');

  await expect(shop.summary).toContainText('Items: 2');
  await expect(shop.summary).toContainText('Total: $132.25');
});

test('changes the quantity with plus and minus', async ({ shop }) => {
  await shop.addToCart('Backpack');
  await shop.increase('Backpack');
  await shop.increase('Backpack');

  await expect(shop.quantityOf('Backpack')).toHaveText('3');
  await expect(shop.summary).toContainText('Total: $329.85');

  await shop.decrease('Backpack');

  await expect(shop.quantityOf('Backpack')).toHaveText('2');
  await expect(shop.summary).toContainText('Total: $219.90');
});

test('returns to the add button when the quantity drops to zero', async ({ shop }) => {
  await shop.addToCart('Backpack');
  await shop.decrease('Backpack');

  await expect(shop.card('Backpack').getByRole('button', { name: 'Add to cart' })).toBeVisible();
  await expect(shop.summary).toContainText('Items: 0');
});

test('removes a line on the cart page', async ({ shop }) => {
  await shop.addToCart('Backpack');
  await shop.openCart();
  await shop.remove('Backpack');

  await expect(shop.page.getByText(/your cart is empty/iu)).toBeVisible();
  await expect(shop.summary).toContainText('Items: 0');
});
