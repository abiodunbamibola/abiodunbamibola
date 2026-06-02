import Stripe from 'stripe';
import { NextRequest, NextResponse } from 'next/server';
import { TOTAL_CENTS } from '@/lib/stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { aNumber, detaineeName, court, filerEmail } = body;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: TOTAL_CENTS,
      currency: 'usd',
      receipt_email: filerEmail || undefined,
      metadata: {
        aNumber: aNumber ?? '',
        detaineeName: detaineeName ?? '',
        court: court ?? '',
        filingType: 'habeas_corpus_2241',
      },
      description: `Emergency Habeas Corpus Filing — A# ${aNumber}`,
    });

    return NextResponse.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error('PaymentIntent creation failed:', err);
    return NextResponse.json(
      { error: 'Failed to initialize payment. Please try again.' },
      { status: 500 }
    );
  }
}
