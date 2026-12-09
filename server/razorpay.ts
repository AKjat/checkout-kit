/**
 * Server-only Razorpay handlers. Framework-agnostic: they take a parsed JSON body and the env,
 * and return { status, body }. Thin adapters expose them as Vercel functions (api/) and as
 * Vite dev/preview middleware (server/devApi.ts). Never import this file from src/.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import Razorpay from 'razorpay';
import { PRODUCTS } from '../src/data/products';
import { PROMO_RULES } from '../src/data/promos';
import { sanitiseLines } from '../src/domain/cart';
import { WINDOW_TEMPLATES } from '../src/domain/delivery';
import { computeTotals } from '../src/domain/pricing';
import type { CartLine, Catalog } from '../src/domain/types';

export interface HandlerResult {
  status: number;
  body: Record<string, unknown>;
}

export interface ServerEnv {
  RAZORPAY_KEY_ID?: string;
  RAZORPAY_KEY_SECRET?: string;
  VITE_RAZORPAY_KEY_ID?: string;
}

/** Razorpay's minimum order amount. */
export const MIN_AMOUNT = 100;

const catalog: Catalog = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

const fail = (status: number, error: string): HandlerResult => ({ status, body: { error } });

function credentials(env: ServerEnv) {
  const keyId = (env.RAZORPAY_KEY_ID || env.VITE_RAZORPAY_KEY_ID || '').trim();
  const keySecret = (env.RAZORPAY_KEY_SECRET || '').trim();
  if (!keyId || !keySecret) return null;
  return { keyId, keySecret };
}

function parseLines(value: unknown): CartLine[] | null {
  if (!Array.isArray(value)) return null;
  const lines: CartLine[] = [];
  for (const item of value) {
    if (
      typeof item !== 'object' ||
      item === null ||
      typeof (item as CartLine).productId !== 'string' ||
      !Number.isInteger((item as CartLine).quantity)
    ) {
      return null;
    }
    lines.push({ productId: (item as CartLine).productId, quantity: (item as CartLine).quantity });
  }
  return lines;
}

/**
 * The amount is recomputed here from the catalogue and promo rules, never taken from the
 * browser, so a tampered client can't pay less than the real total.
 */
export function priceCart(body: Record<string, unknown>): { amount: number } | HandlerResult {
  const rawLines = parseLines(body.lines);
  if (!rawLines) return fail(400, 'lines must be an array of { productId, quantity }.');
  const lines = sanitiseLines(rawLines, catalog);
  const promoCode = typeof body.promoCode === 'string' ? body.promoCode : null;
  const windowId = typeof body.slotWindowId === 'string' ? body.slotWindowId : null;
  const surcharge = WINDOW_TEMPLATES.find((w) => w.id === windowId)?.surcharge ?? 0;
  const totals = computeTotals({
    lines,
    catalog,
    promoCode,
    rules: PROMO_RULES,
    slotSurcharge: surcharge,
  });
  return { amount: totals.total };
}

interface RazorpayError {
  statusCode?: number;
  error?: { description?: string };
}

export async function createOrder(body: unknown, env: ServerEnv): Promise<HandlerResult> {
  const creds = credentials(env);
  if (!creds) return fail(500, 'Razorpay is not configured on the server.');
  if (!creds.keyId.startsWith('rzp_test_'))
    return fail(500, 'Only Razorpay test keys are allowed.');
  if (typeof body !== 'object' || body === null) return fail(400, 'Expected a JSON body.');

  const priced = priceCart(body as Record<string, unknown>);
  if ('status' in priced) return priced;
  if (priced.amount < MIN_AMOUNT) return fail(400, `Amount must be at least ${MIN_AMOUNT} paise.`);

  const rawReceipt = (body as Record<string, unknown>).receipt;
  const receipt = (
    typeof rawReceipt === 'string' && rawReceipt ? rawReceipt : `rcpt_${Date.now()}`
  ).slice(0, 40);

  try {
    const razorpay = new Razorpay({ key_id: creds.keyId, key_secret: creds.keySecret });
    const order = await razorpay.orders.create({ amount: priced.amount, currency: 'INR', receipt });
    return {
      status: 200,
      body: { order_id: order.id, amount: Number(order.amount), currency: order.currency },
    };
  } catch (e) {
    const err = e as RazorpayError;
    if (err.statusCode === 401) return fail(401, 'Razorpay rejected the API credentials.');
    return fail(500, err.error?.description ?? 'Could not create the Razorpay order.');
  }
}

export function signatureFor(orderId: string, paymentId: string, secret: string): string {
  return createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function verifyPayment(body: unknown, env: ServerEnv): HandlerResult {
  const creds = credentials(env);
  if (!creds) return fail(500, 'Razorpay is not configured on the server.');
  const fields = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;
  const orderId = fields.razorpay_order_id;
  const paymentId = fields.razorpay_payment_id;
  const signature = fields.razorpay_signature;
  if (
    typeof orderId !== 'string' ||
    typeof paymentId !== 'string' ||
    typeof signature !== 'string'
  ) {
    return fail(400, 'razorpay_order_id, razorpay_payment_id and razorpay_signature are required.');
  }
  if (!safeEqual(signatureFor(orderId, paymentId, creds.keySecret), signature)) {
    return { status: 400, body: { verified: false, error: 'Payment signature mismatch.' } };
  }
  return { status: 200, body: { verified: true, payment_id: paymentId, order_id: orderId } };
}
