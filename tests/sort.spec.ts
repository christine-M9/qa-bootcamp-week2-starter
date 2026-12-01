import { test, expect } from '@playwright/test';

// Sorting products by price should display them from lowest to highest.
test('sort products by price in ascending order', async ({ page }) => {
  // GIVEN: The shopper is on the homepage and products have loaded.
  await page.goto('/');

  // Wait for the product catalogue to become visible.
  await expect(
    page.getByRole('heading', { level: 5, name: /\w/ }).first()
  ).toBeVisible();

  // WHEN: The shopper selects Price (Low - High).
  const sortDropdown = page.getByLabel('sort');

  const sortingResponse = page.waitForResponse((response) => {
    const url = new URL(response.url());
    const request = response.request();

    return (
      url.pathname === '/products' &&
      request.method() === 'QUERY' &&
      request.postDataJSON()?.sort === 'price,asc'
    );
  });

  await sortDropdown.selectOption('price,asc');
  await expect(sortDropdown).toHaveValue('price,asc');

  const response = await sortingResponse;
  expect(response.ok()).toBe(true);

  // Wait for the updated catalogue to render.
  const body = await response.json();
  const expectedPrices = body.data.map(
    (product: { price: number }) => `$${product.price.toFixed(2)}`
  );

  const productPrices = page.locator('[data-test="product-price"]');

  await expect(productPrices).toHaveText(expectedPrices);

  // THEN: Validate and compare the displayed prices.
  const priceTexts = await productPrices.allTextContents();

  expect(priceTexts.length).toBeGreaterThan(0);

  expect(priceTexts.every((price) => /^\$\d+\.\d{2}$/.test(price.trim()))).toBe(
    true
  );

  const prices = priceTexts.map((price) =>
    Number(price.replace(/[^0-9.]/g, ''))
  );

  const isSorted = prices.every(
    (price, index) => index === 0 || prices[index - 1] <= price
  );

  expect(isSorted).toBe(true);
});
