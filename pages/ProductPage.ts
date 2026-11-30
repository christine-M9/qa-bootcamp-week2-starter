import { Page, Locator } from '@playwright/test';

// Everything the tests need to know about a product page.
export class ProductPage {
  readonly page: Page;
  readonly quantityBox: Locator;
  readonly addToCartButton: Locator;
  readonly addedMessage: Locator;
  readonly unitPrice: Locator;

  constructor(page: Page) {
    this.page = page;
    // The price of one item, shown as 12.01 with no $ sign.
    this.unitPrice = page.locator('[data-test="unit-price"]');
    this.quantityBox = page.getByRole('spinbutton', { name: 'Quantity' });
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart' });
    this.addedMessage = page.getByRole('alert').filter({ hasText: 'Product added to shopping cart' });
  }

  // Open a product from the home page by its name.
  async open(productName: string) {
    await this.page.goto('/');
    await this.page.getByRole('heading', { level: 5, name: productName, exact: true }).click();
  }

  // The unit price as a number, read from the page instead of typed into the test.
  async readUnitPrice(): Promise<number> {
    return Number(await this.unitPrice.innerText());
  }

  async setQuantity(quantity: number) {
    await this.quantityBox.fill(String(quantity));
  }

  async addToCart() {
    await this.addToCartButton.click();
  }
}
