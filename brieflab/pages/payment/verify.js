import { getSupabaseAdmin } from '../../lib/supabaseAdmin';

export default function PaymentVerify() {
  // This page never actually renders content — getServerSideProps always redirects.
  return null;
}

// Extracts the user ID we embedded in tx_ref when payment was initiated.
// Format: brieflab__<userId>__<timestamp>  (double underscore is the
// delimiter — a UUID contains hyphens, so a hyphen delimiter can't be
// parsed back apart reliably, which was the root cause of the original bug).
function extractUserIdFromTxRef(txRef) {
  if (!txRef) return null;
  const parts = txRef.split('__');
  if (parts.length !== 3 || parts[0] !== 'brieflab') return null;
  return parts[1];
}

export async function getServerSideProps(context) {
  const { transaction_id, status } = context.query;

  if (!transaction_id || status !== 'successful') {
    return { redirect: { destination: '/dashboard?upgrade_failed=true', permanent: false } };
  }

  try {
    const verifyRes = await fetch(
      `https://api.flutterwave.com/v3/transactions/${transaction_id}/verify`,
      { headers: { Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}` } }
    );
    const verifyData = await verifyRes.json();

    const txData = verifyData?.data;
    const isSuccessful =
      verifyData.status === 'success' &&
      txData?.status === 'successful' &&
      Number(txData?.amount) >= 19 &&
      txData?.currency === 'USD';

    if (!isSuccessful) {
      console.error('Payment verification failed:', JSON.stringify(verifyData));
      return { redirect: { destination: '/dashboard?upgrade_failed=true', permanent: false } };
    }

    const admin = getSupabaseAdmin();
    const userId = extractUserIdFromTxRef(txData.tx_ref);
    let updateResult;

    if (userId) {
      // Primary, reliable path — match by account ID embedded at checkout time.
      updateResult = await admin
        .from('profiles')
        .update({ plan: 'pro', credits: 9999 })
        .eq('id', userId)
        .select();
    }

    // Fallback for older transactions created before this fix (tx_ref
    // format without the parseable user ID) — match by email instead.
    if ((!userId || !updateResult?.data?.length) && txData.customer?.email) {
      updateResult = await admin
        .from('profiles')
        .update({ plan: 'pro', credits: 9999 })
        .eq('email', txData.customer.email)
        .select();
    }

    const rowsUpdated = updateResult?.data?.length || 0;

    if (updateResult?.error || rowsUpdated === 0) {
      console.error(
        'Failed to upgrade user after payment. tx_ref:', txData.tx_ref,
        'email:', txData.customer?.email,
        'error:', updateResult?.error?.message,
        'rowsUpdated:', rowsUpdated
      );
      return { redirect: { destination: '/dashboard?upgrade_failed=true', permanent: false } };
    }

    return { redirect: { destination: '/dashboard?upgraded=true', permanent: false } };
  } catch (err) {
    console.error('Payment verify exception:', err.message);
    return { redirect: { destination: '/dashboard?upgrade_failed=true', permanent: false } };
  }
}
