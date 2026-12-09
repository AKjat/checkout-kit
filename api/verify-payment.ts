import { toNodeHandler } from '../server/http';
import { verifyPayment } from '../server/razorpay';

// Vercel serverless function: POST /api/verify-payment
export default toNodeHandler((body) => verifyPayment(body, process.env));
