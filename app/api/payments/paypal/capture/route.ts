import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { orderID } = await req.json();

    if (!process.env.PAYPAL_CLIENT_ID || !process.env.PAYPAL_CLIENT_SECRET) {
      return NextResponse.json({ error: 'PayPal is not configured' }, { status: 500 });
    }

    const auth = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString('base64');

    const tokenResponse = await fetch('https://api-m.sandbox.paypal.com/v1/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${auth}`
      },
      body: 'grant_type=client_credentials'
    });

    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok) {
      throw new Error(tokenData.error_description || 'Failed to get PayPal token');
    }

    const captureResponse = await fetch(`https://api-m.sandbox.paypal.com/v2/checkout/orders/${orderID}/capture`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenData.access_token}`
      }
    });

    const captureData = await captureResponse.json();
    if (!captureResponse.ok) {
      throw new Error(captureData.message || 'Failed to capture PayPal order');
    }

    return NextResponse.json({ success: true, captureData });
  } catch (error: any) {
    console.error('PayPal capture error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
