/**
 * Captures README screenshots. Not part of the test suite:
 *   npx playwright test --config e2e/screenshots.config.ts
 */
import { expect, test } from '@playwright/test';

test('capture screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.goto('/');
  await page.evaluate(() => window.localStorage.clear());
  await page.reload();
  await page.getByRole('button', { name: 'Add Almond Biscotti to cart' }).click();
  await page.getByRole('button', { name: 'Add Almond Biscotti to cart' }).click();
  await page.getByRole('button', { name: 'Add Stoneware Mug to cart' }).click();
  await page.screenshot({ path: 'docs/screenshots/shop.png' });

  await page.getByRole('button', { name: 'Go to cart' }).click();
  await page.getByLabel('Promo code').fill('SNACKBOGO');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText(/SNACKBOGO applied/)).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/cart.png' });

  await page.getByRole('button', { name: 'Continue to delivery' }).click();
  await page.getByRole('button', { name: 'Review order' }).click();
  await page.screenshot({ path: 'docs/screenshots/delivery-errors.png', fullPage: true });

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
  await page.getByRole('button', { name: /^Place order/ }).click();
  await expect(page.getByRole('heading', { name: 'Payment' })).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/payment.png' });

  await page.getByRole('button', { name: /simulate success/ }).click();
  await expect(page.getByRole('heading', { name: /order is confirmed/ })).toBeVisible();
  await page.screenshot({ path: 'docs/screenshots/confirmation.png' });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Start a new order' }).click();
  await page.getByRole('button', { name: 'Add Masala Chai Blend to cart' }).click();
  await page.getByRole('button', { name: 'Cart, 1 item' }).click();
  await page.screenshot({ path: 'docs/screenshots/mobile-cart.png' });
});
