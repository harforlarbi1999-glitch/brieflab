import { getSupabaseAdmin, getUserFromRequest } from '../../lib/supabaseAdmin';
import { generateContentPackage } from '../../lib/groq';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = await getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const admin = getSupabaseAdmin();

  // Fetch profile to check plan/credits
  const { data: profile, error: profileError } = await admin
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (profileError || !profile) {
    return res.status(404).json({ error: 'Profile not found' });
  }

  if (profile.plan !== 'pro' && profile.credits <= 0) {
    return res.status(402).json({ error: 'No credits remaining. Please upgrade to Pro.' });
  }

  const { productName, brandName, usp, audience, platform, tone, painPoint } = req.body;

  if (!productName || !brandName || !usp || !audience || !platform || !tone || !painPoint) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  let packageJson;
  try {
    packageJson = await generateContentPackage({ productName, brandName, usp, audience, platform, tone, painPoint });
  } catch (err) {
    console.error('Claude generation error:', err.message);
    return res.status(500).json({ error: 'Something went wrong generating your package. Please try again.' });
  }

  // Save the campaign
  const { data: campaign, error: insertError } = await admin
    .from('campaigns')
    .insert({
      user_id: user.id,
      product_name: productName,
      brand_name: brandName,
      platform,
      package_json: packageJson,
    })
    .select()
    .single();

  if (insertError) {
    console.error('Insert campaign error:', insertError.message);
    return res.status(500).json({ error: 'Failed to save your campaign. Please try again.' });
  }

  // Deduct 1 credit for free users
  if (profile.plan !== 'pro') {
    await admin.from('profiles').update({ credits: profile.credits - 1 }).eq('id', user.id);
  }

  return res.status(200).json({ campaignId: campaign.id });
}
