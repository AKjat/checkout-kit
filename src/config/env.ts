/** Single place that touches import.meta.env, so the rest of the app stays testable. */
export const env = {
  razorpayKeyId: (import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined)?.trim() ?? '',
  mockLatencyMs: import.meta.env.MODE === 'test' ? 0 : 350,
};
