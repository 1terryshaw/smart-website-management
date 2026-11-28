import { NextRequest, NextResponse } from 'next/server';
import { parseWebsiteIntake, signBillingHandoff } from '@/lib/billing-handoff';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (request.headers.get('origin') !== request.nextUrl.origin) {
    return NextResponse.json({ error: 'Please submit the form from this site.' }, { status: 403 });
  }
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: 'Invalid form data.' }, { status: 400 }); }
  const intake = parseWebsiteIntake(body);
  if (!intake) return NextResponse.json({ error: 'Check your name, business, email, website and plan.' }, { status: 400 });

  const vertical = process.env.BILLING_VERTICAL_SLUG;
  const secret = process.env.BILLING_HMAC_SECRET;
  const base = process.env.BILLING_SERVICE_URL;
  if (!vertical || !secret || !base) {
    return NextResponse.json({ error: 'Online checkout is not available yet. Please use the contact form below.' }, { status: 503 });
  }
  try {
    const service = new URL(base);
    if (service.protocol !== 'https:') throw new Error('Billing requires HTTPS');
    const token = signBillingHandoff(intake, vertical, secret);
    const url = new URL('/api/checkout', service);
    url.searchParams.set('token', token);
    url.searchParams.set('vertical', vertical);
    const result = await fetch(url, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15000) });
    const data = await result.json();
    if (!result.ok || typeof data.url !== 'string') throw new Error('Checkout unavailable');
    const destination = new URL(data.url);
    if (destination.protocol !== 'https:' ||
        (destination.origin !== service.origin && destination.origin !== 'https://checkout.stripe.com')) {
      throw new Error('Unexpected checkout URL');
    }
    return NextResponse.json({ url: destination.toString() }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    // Do not expose the signed token, intake PII or upstream error body.
    return NextResponse.json({ error: 'Checkout is unavailable. Please try again or use the contact form below.' }, { status: 502 });
  }
}
