import { toNodeHandler } from '../server/http';
import { createOrder } from '../server/razorpay';

// Vercel serverless function: POST /api/create-order
export default toNodeHandler((body) => createOrder(body, process.env));
