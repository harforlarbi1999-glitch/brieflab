import { getUserFromRequest } from '../../../lib/supabaseAdmin';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = await getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  // Double-underscore delimiter is deliberate — a UUID contains hyphens,
  // so using a hyphen-based delimiter makes it impossible to reliably
  // split this back apart later. This format can always be parsed safely.
  const txRef = `brieflab__${user.id}__${Date.now()}`;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  try {
    const response = await fetch('https://api.flutterwave.com/v3/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tx_ref: txRef,
        amount: '19',
        currency: 'USD',
        redirect_url: `${siteUrl}/payment/verify`,
        customer: {
          email: user.email,
        },
        customizations: {
          title: 'BriefLab Pro',
          description: 'Unlimited UGC content packages — monthly subscription',
        },
      }),
    });

    const data = await response.json();

    if (data.status !== 'success') {
      console.error('Flutterwave initiate error:', data);
      return res.status(500).json({ error: 'Could not start payment. Please try again.' });
    }

    return res.status(200).json({ paymentLink: data.data.link });
  } catch (err) {
    console.error('Flutterwave initiate exception:', err.message);
    return res.status(500).json({ error: 'Could not start payment. Please try again.' });
  }
}
