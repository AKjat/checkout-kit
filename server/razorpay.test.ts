/**
 * @jest-environment node
 */
import { createOrder, priceCart, signatureFor, verifyPayment } from './razorpay';

const mockCreate = jest.fn();
jest.mock('razorpay', () =>
  jest.fn().mockImplementation(() => ({
    orders: { create: (...args: unknown[]) => mockCreate(...args) },
  })),
);

const env = { RAZORPAY_KEY_ID: 'rzp_test_abc', RAZORPAY_KEY_SECRET: 'shh' };
const cart = {
  lines: [{ productId: 'masala-chai', quantity: 1 }],
  promoCode: null,
  slotWindowId: 'morning',
};

beforeEach(() => mockCreate.mockReset());

describe('priceCart', () => {
  it('prices the cart on the server, ignoring any amount the client sends', () => {
    // ₹399 + ₹49 delivery
    expect(priceCart({ ...cart, amount: 1 })).toEqual({ amount: 44800 });
  });

  it('applies promo codes and slot surcharges with the shared domain rules', () => {
    expect(
      priceCart({
        lines: [{ productId: 'almond-biscotti', quantity: 2 }],
        promoCode: 'SNACKBOGO',
        slotWindowId: 'evening',
      }),
    ).toEqual({ amount: 22000 + 4900 + 2900 });
  });

  it('rejects malformed lines', () => {
    expect(priceCart({ lines: [{ productId: 3 }] })).toMatchObject({ status: 400 });
  });
});

describe('createOrder', () => {
  it('creates a Razorpay order for the server-computed amount', async () => {
    mockCreate.mockResolvedValue({ id: 'order_1', amount: 44800, currency: 'INR' });
    const result = await createOrder({ ...cart, receipt: 'ck_1' }, env);
    expect(mockCreate).toHaveBeenCalledWith({ amount: 44800, currency: 'INR', receipt: 'ck_1' });
    expect(result).toEqual({
      status: 200,
      body: { order_id: 'order_1', amount: 44800, currency: 'INR' },
    });
  });

  it('refuses amounts under 100 paise', async () => {
    expect(await createOrder({ ...cart, lines: [] }, env)).toMatchObject({ status: 400 });
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it('maps Razorpay auth failures to 401 and other API errors to 500', async () => {
    mockCreate.mockRejectedValueOnce({
      statusCode: 401,
      error: { description: 'Authentication failed' },
    });
    expect(await createOrder(cart, env)).toMatchObject({ status: 401 });
    mockCreate.mockRejectedValueOnce({ statusCode: 400, error: { description: 'Bad receipt' } });
    expect(await createOrder(cart, env)).toEqual({ status: 500, body: { error: 'Bad receipt' } });
  });

  it('refuses to run without keys or with a live key', async () => {
    expect(await createOrder(cart, {})).toMatchObject({ status: 500 });
    expect(await createOrder(cart, { ...env, RAZORPAY_KEY_ID: 'rzp_live_x' })).toMatchObject({
      status: 500,
    });
  });
});

describe('verifyPayment', () => {
  const valid = {
    razorpay_order_id: 'order_1',
    razorpay_payment_id: 'pay_1',
    razorpay_signature: signatureFor('order_1', 'pay_1', 'shh'),
  };

  it('accepts a correct HMAC-SHA256 signature', () => {
    expect(verifyPayment(valid, env)).toMatchObject({ status: 200, body: { verified: true } });
  });

  it('rejects a mismatched signature with 400', () => {
    expect(verifyPayment({ ...valid, razorpay_payment_id: 'pay_2' }, env)).toMatchObject({
      status: 400,
      body: { verified: false },
    });
    expect(verifyPayment({ ...valid, razorpay_signature: 'short' }, env)).toMatchObject({
      status: 400,
    });
  });

  it('rejects missing fields with 400', () => {
    expect(verifyPayment({ razorpay_order_id: 'order_1' }, env)).toMatchObject({ status: 400 });
    expect(verifyPayment(null, env)).toMatchObject({ status: 400 });
  });
});
