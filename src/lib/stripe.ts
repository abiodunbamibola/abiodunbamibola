import { loadStripe } from '@stripe/stripe-js';

let stripePromise: ReturnType<typeof loadStripe>;

export function getStripe() {
  if (!stripePromise) {
    stripePromise = loadStripe(
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
    );
  }
  return stripePromise;
}

export const FILING_FEE_CENTS = 500;        // $5.00
export const PROCESSING_FEE_CENTS = 10000;  // $100.00
export const TOTAL_CENTS = FILING_FEE_CENTS + PROCESSING_FEE_CENTS; // $105.00
