import { Page, Locator } from '@playwright/test';

// Everything the tests need to know about the cart page.
export class CartPage {
  readonly page: Page;
  readonly cartLink: Locator;
  readonly cartCount: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartLink = page.getByRole('link', { name: 'cart' });
    // The number on the cart icon in the top menu.
    this.cartCount = page.locator('[data-test="cart-quantity"]');
  }

  // Open the cart from the cart icon in the top menu.
  // The test checks the URL, so there is no hidden check here.
  async open() {
    await this.cartLink.click();
  }

  quantityOf(productName: string): Locator {
    return this.page.getByRole('spinbutton', { name: `Quantity for ${productName}` });
  }

  lineTotalOf(productName: string): Locator {
    return this.rowOf(productName).locator('[data-test="line-price"]');
  }

  private rowOf(productName: string): Locator {
    return this.page.getByRole('row').filter({ has: this.quantityOf(productName) });
  }
}
