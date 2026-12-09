import { expect, test, type Page } from '@playwright/test';

const summary = (page: Page) => page.getByRole('complementary', { name: 'Order summary' });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
});

test('happy path: shop → cart → promo → delivery → review → pay', async ({ page }) => {
  // Shop
  await page.getByRole('button', { name: 'Add Almond Biscotti to cart' }).click();
  await page.getByRole('button', { name: 'Add Almond Biscotti to cart' }).click();
  await page.getByRole('button', { name: 'Add Stoneware Mug to cart' }).click();
  await expect(page.getByRole('button', { name: 'Cart, 3 items' })).toBeVisible();
  await summary(page).getByRole('button', { name: 'Go to cart' }).click();

  // Cart + promo (buy one get one on biscotti)
  await expect(page.getByRole('heading', { name: 'Your cart' })).toBeFocused();
  await expect(page.getByTestId('line-total-almond-biscotti')).toHaveText('₹440');
  await page.getByLabel('Promo code').fill('snackbogo');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('SNACKBOGO applied: you save ₹220.')).toBeVisible();
  // 440 + 649 = 1,089 − 220 = 869 → below ₹999, so ₹49 delivery → ₹918
  await expect(summary(page).getByText('₹918')).toBeVisible();
  await page.getByRole('button', { name: 'Continue to delivery' }).click();

  // Delivery: try to skip ahead first, then fill properly
  await page.getByRole('button', { name: 'Review order' }).click();
  await expect(page.getByRole('alert')).toContainText('need attention');
  await expect(page.getByLabel('Full name')).toBeFocused();

  await page.getByLabel('Full name').fill('Asha Rao');
  await page.getByLabel('Mobile number').fill('9876543210');
  await page.getByLabel('Flat, house no., street').fill('12 Lake View Road');
  await page.getByLabel('City').fill('Pune');
  await page.getByLabel('State').selectOption('Maharashtra');
  await page.getByLabel('PIN code').fill('411001');
  await page
    .getByRole('group', { name: 'Time slot' })
    .getByRole('radio', { disabled: false })
    .first()
    .check();
  await page.getByRole('button', { name: 'Review order' }).click();

  // Review
  await expect(page.getByRole('heading', { name: 'Review your order' })).toBeVisible();
  await expect(page.getByText('12 Lake View Road')).toBeVisible();
  await page.getByRole('button', { name: /^Place order/ }).click();

  // Payment (demo gateway): a decline first, then success
  await expect(page.getByRole('heading', { name: 'Payment' })).toBeVisible();
  await page.getByRole('button', { name: 'Simulate a declined payment' }).click();
  await expect(page.getByRole('alert')).toContainText('you can try again');
  await page.getByRole('button', { name: /simulate success/ }).click();

  // Confirmation
  await expect(
    page.getByRole('heading', { name: 'Thank you! Your order is confirmed.' }),
  ).toBeVisible();
  await expect(page.getByTestId('order-id')).toHaveText(/^ck_/);

  await page.getByRole('button', { name: 'Start a new order' }).click();
  await expect(page.getByRole('button', { name: 'Cart, 0 items' })).toBeVisible();
});

test('cart survives a page reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Add Masala Chai Blend to cart' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Cart, 1 item' })).toBeVisible();
});

test('checkout is keyboard operable', async ({ page }) => {
  const add = page.getByRole('button', { name: 'Add Masala Chai Blend to cart' });
  await add.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Cart, 1 item' })).toBeVisible();
});
