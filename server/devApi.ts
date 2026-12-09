import type { Connect, Plugin } from 'vite';
import { toNodeHandler } from './http';
import { createOrder, verifyPayment, type ServerEnv } from './razorpay';

/**
 * Serves the same /api routes Vercel runs in production while using `vite` or `vite preview`
 * locally, so the full Razorpay flow works without the Vercel CLI.
 */
export function razorpayDevApi(env: ServerEnv): Plugin {
  const routes = {
    '/api/create-order': toNodeHandler((body) => createOrder(body, env)),
    '/api/verify-payment': toNodeHandler((body) => verifyPayment(body, env)),
  };
  const mount = (middlewares: Connect.Server) => {
    for (const [path, handler] of Object.entries(routes)) middlewares.use(path, handler);
  };
  return {
    name: 'checkout-kit:razorpay-dev-api',
    configureServer: (server) => mount(server.middlewares),
    configurePreviewServer: (server) => mount(server.middlewares),
  };
}
