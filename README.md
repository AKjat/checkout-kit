# Checkout Kit

**Live demo:** https://akshit-checkout-kit.vercel.app

A demo store checkout built with **React 18 + TypeScript (strict)**. It walks a customer from a product list
through cart, promo codes, delivery address and time slot, order review and a **Razorpay test-mode** payment,
with a small documented component library, unit and end-to-end tests, and CI.

The store ("Kettle & Crumb") and every product in it are fictional. No real money ever moves.

![Cart with a buy-one-get-one promo applied](docs/screenshots/cart.png)

## What it shows

| Area              | Details                                                                                                                                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Checkout UX**   | Five-step flow with a clickable progress stepper, sticky order summary, free-delivery nudge, inline promo feedback, error summary + focus on the first invalid field, recoverable payment failures.                          |
| **Money maths**   | All amounts are integer paise, so there's no floating-point drift. Line totals, subtotal, discount, delivery fee, slot surcharge and total are computed by pure functions in [`src/domain`](src/domain).                     |
| **Promo rules**   | Percentage (with cap), flat, minimum-order, buy-one-get-one and expiry, all tested. A code that stops qualifying after a cart change is flagged and dropped from the total.                                                  |
| **Delivery**      | Address form with Indian mobile number and PIN-code validation; delivery days and windows built from the current time with a lead time, booked-out windows and a peak-slot surcharge.                                        |
| **Payments**      | Razorpay Standard Checkout in test mode: the server prices the cart and creates the order, then verifies the HMAC signature. With no key configured, a demo gateway simulates success and decline.                           |
| **State**         | React context + `useReducer`, with the cart persisted to `localStorage` (and sanitised when read back). A small async mock API gives real loading states.                                                                    |
| **Accessibility** | Semantic landmarks, labelled fields with `aria-describedby` hints and errors, focus moved to each step's heading, visible focus rings, native radios for slots, a skip link, keyboard-only checkout, reduced-motion support. |
| **Styling**       | SCSS modules + CSS custom properties (accent `#1F3864`), responsive down to 320 px, dark mode via `prefers-color-scheme`.                                                                                                    |
| **Quality**       | Storybook for the component library, Jest + React Testing Library, Playwright on desktop and mobile viewports, ESLint (incl. `jsx-a11y`) + Prettier, GitHub Actions CI.                                                      |

## Screenshots

| Shop                               | Delivery validation                                           | Payment (test mode)                      |
| ---------------------------------- | ------------------------------------------------------------- | ---------------------------------------- |
| ![Shop](docs/screenshots/shop.png) | ![Delivery form errors](docs/screenshots/delivery-errors.png) | ![Payment](docs/screenshots/payment.png) |

| Confirmation                                       | Mobile cart                                 |
| -------------------------------------------------- | ------------------------------------------- |
| ![Confirmation](docs/screenshots/confirmation.png) | ![Mobile](docs/screenshots/mobile-cart.png) |

## Run it

Requires Node 20+.

```bash
npm install
cp .env.example .env.local   # optional: add a Razorpay test key
npm run dev                  # http://localhost:5173
```

| Script                                          | What it does                                              |
| ----------------------------------------------- | --------------------------------------------------------- |
| `npm run dev`                                   | Vite dev server                                           |
| `npm run build`                                 | Typecheck, then production build to `dist/`               |
| `npm run lint` / `npm run format`               | ESLint (zero warnings allowed) / Prettier                 |
| `npm run typecheck`                             | `tsc --noEmit`                                            |
| `npm test`                                      | Jest + React Testing Library                              |
| `npm run test:e2e`                              | Playwright (first run: `npx playwright install chromium`) |
| `npm run storybook` / `npm run build-storybook` | Component library on :6006 / static build                 |

## Payments and test cards

Payments use **Razorpay Standard Checkout in test mode**, with a small server side:

1. `POST /api/create-order` prices the cart **on the server** from the catalogue, promo rules and slot
   surcharge (the browser's amount is never trusted) and creates a Razorpay order.
2. The browser opens the Razorpay modal with that `order_id`.
3. `POST /api/verify-payment` checks `HMAC-SHA256(order_id + "|" + payment_id, key_secret)` against
   `razorpay_signature` with a constant-time compare. Only then is the order marked paid.

The routes live in [`server/`](server) as framework-agnostic handlers. [`api/`](api) exposes them as Vercel
functions, and a small Vite plugin serves the same routes under `npm run dev` and `npm run preview`, so no
Vercel CLI is needed locally.

**Keys:** create a free Razorpay account, switch the dashboard to **Test Mode**, open **API Keys** and
generate a test key. Then:

```bash
cp .env.example .env.local
```

Fill in `VITE_RAZORPAY_KEY_ID` and `RAZORPAY_KEY_ID` with the `rzp_test_…` key id, and `RAZORPAY_KEY_SECRET`
with the secret. `.env*` files are git-ignored. The secret is read only by server code and is never prefixed
with `VITE_`, so it can't reach the bundle. Keys that don't start with `rzp_test_` are refused.

At the payment step, use any of Razorpay's test methods:

| Method      | Value                                             | Result                                        |
| ----------- | ------------------------------------------------- | --------------------------------------------- |
| Card (Visa) | `4111 1111 1111 1111`, any future expiry, any CVV | Success (enter any OTP on the test bank page) |
| UPI         | `success@razorpay`                                | Success                                       |
| UPI         | `failure@razorpay`                                | Failure                                       |

Razorpay's full, current list is in their docs under "Test card details".

**Without a key** the demo gateway appears instead, with "simulate success" and "simulate a declined payment"
buttons. Playwright runs in this mode, so the end-to-end test never touches a real gateway.

## Promo codes to try

| Code        | Rule                                          |
| ----------- | --------------------------------------------- |
| `WELCOME10` | 10% off, capped at ₹200                       |
| `FLAT150`   | ₹150 off orders of ₹999+                      |
| `BULK500`   | ₹500 off orders of ₹2,999+                    |
| `SNACKBOGO` | Buy one, get one free on biscotti and cookies |
| `MONSOON25` | Expired, to show the expiry message           |

Delivery is ₹49, free once the discounted subtotal reaches ₹999. The 6–9 pm slot adds ₹29.

## Project structure

```
src/
  domain/        pure logic: cart, promo, pricing, delivery, validation, money (+ tests)
  api/           async mock API (products, promos, slots, orders)
  payment/       Razorpay loader, API client + demo gateway
  state/         reducer + CheckoutProvider / useCheckout
  components/ui/ Button, Input, Select, Stepper, PriceRow, QuantityInput, RadioCard, Alert, Card (+ stories, tests)
  features/      one component per checkout step, plus OrderSummary and PromoForm
  stories/       full-flow stories at different steps
server/          create-order and verify-payment handlers (+ tests), Vite dev middleware
api/             Vercel function adapters for the server handlers
e2e/             Playwright specs
```

## Deploy

The app is a Vite build plus two Vercel functions in `api/`. On Vercel: import the repo, keep the detected
Vite settings (see [`vercel.json`](vercel.json)), and add `VITE_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID` and
`RAZORPAY_KEY_SECRET` (test keys) under Project → Settings → Environment Variables.

## Licence

MIT
