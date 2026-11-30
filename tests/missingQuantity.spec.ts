import { test, expect, APIRequestContext } from '@playwright/test';

test.use({
  baseURL: process.env.TOOLSHOP_API_URL ?? 'https://api.practicesoftwaretesting.com',
  // Without this header the API sends a redirect instead of 422.
  extraHTTPHeaders: { Accept: 'application/json' },
});

// Product ids change when the site resets, so look the product up by name.
async function findProductId(request: APIRequestContext, name: string) {
  const response = await request.get('/products/search', { params: { q: name } });
  expect(response.status()).toBe(200);
  const product = (await response.json()).data.find((item: { name: string }) => item.name === name);
  expect(product).toBeDefined();
  return product.id;
}

// Delete a cart the test made, then prove it is gone.
async function deleteCart(request: APIRequestContext, cartId: string) {
  const response = await request.delete(`/carts/${cartId}`);
  expect(response.status()).toBe(204);

  const check = await request.get(`/carts/${cartId}`);
  expect(check.status()).toBe(404);
}

test('C6 Missing quantity', async ({ request }) => {
  const productId = await findProductId(request, 'Combination Pliers');

  // The id belongs to this test only, so tests can run in parallel safely.
  const created = await request.post('/carts');
  expect(created.status()).toBe(201);
  const cartId: string = (await created.json()).id;

  // finally deletes the cart, even if a check below fails.
  try {
    // Add the product without a quantity.
    const added = await request.post(`/carts/${cartId}`, { data: { product_id: productId } });
    expect(added.status()).toBe(422);

    // A bad product id also gives 422, so check the error is only about quantity.
    expect((await added.json()).errors).toEqual({ quantity: ['The quantity field is required.'] });

    // Nothing was added to the cart.
    const cart = await request.get(`/carts/${cartId}`);
    expect(cart.status()).toBe(200);
    expect((await cart.json()).cart_items).toEqual([]);
  } finally {
    await deleteCart(request, cartId);
  }
});
