import { test, expect } from '@playwright/test';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';

// CJ-18 (TS-104): quantity 3 adds 3 to the cart.
test('quantity 3 adds 3 Pliers to the cart', async ({ page }) => {
  const productPage = new ProductPage(page);
  const cartPage = new CartPage(page);

  await productPage.open('Pliers');

  // Read the price from the page, so a price change on Toolshop does not break the test.
  await expect(productPage.unitPrice).toHaveText(/^\d+\.\d{2}$/);
  const unitPrice = await productPage.readUnitPrice();
  const expectedTotal = `$${(unitPrice * 3).toFixed(2)}`;

  await productPage.setQuantity(3);
  await productPage.addToCart();
  await expect(productPage.addedMessage).toBeVisible();
  await expect(cartPage.cartCount).toHaveText('3');

  await cartPage.open();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(cartPage.quantityOf('Pliers')).toHaveValue('3');
  await expect(cartPage.lineTotalOf('Pliers')).toHaveText(expectedTotal);
});
