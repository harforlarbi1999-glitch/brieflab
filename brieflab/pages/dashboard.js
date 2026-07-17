import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';
import Sidebar from '../components/Sidebar';

const PLATFORM_STYLES = {
  TikTok: 'bg-ink text-white',
  'Instagram Reels': 'gradient-bg text-white',
  'YouTube Shorts': 'bg-red-600 text-white',
};

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profileData);

      const { data: campaignData } = await supabase
        .from('campaigns')
        .select('id, product_name, brand_name, platform, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setCampaigns(campaignData || []);

      setLoading(false);

      if (router.query.upgraded === 'true') {
        setToast({ type: 'success', text: 'Welcome to Pro! Unlimited campaigns unlocked 🎉' });
      } else if (router.query.upgrade_failed === 'true') {
        setToast({ type: 'error', text: 'Payment could not be verified. Please contact support.' });
      }
    }
    load();
  }, [router, router.query.upgraded, router.query.upgrade_failed]);

  async function handleUpgrade() {
    setUpgrading(true);
    const { data: { session } } = await supabase.auth.getSession();
    try {
      const res = await fetch('/api/flutterwave/initiate', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session?.access_token}` },
      });
      const data = await res.json();
      if (data.paymentLink) {
        window.location.href = data.paymentLink;
      } else {
        setToast({ type: 'error', text: 'Could not start payment. Please try again.' });
        setUpgrading(false);
      }
    } catch {
      setToast({ type: 'error', text: 'Could not start payment. Please try again.' });
      setUpgrading(false);
    }
  }

  if (loading) {
    return (
      <div className="pt-14 md:pt-0 md:ml-60 min-h-screen flex items-center justify-center text-soft">
        Loading your dashboard...
      </div>
    );
  }

  return (
    <>
      <Sidebar userEmail={user?.email} />
      <main className="pt-14 md:pt-0 md:ml-60 min-h-screen bg-bg px-5 md:px-12 py-8 md:py-10">
        {toast && (
          <div className={`mb-6 rounded-xl px-4 py-3 text-sm font-medium ${toast.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {toast.text}
          </div>
        )}

        <div className="flex items-center justify-between mb-2 flex-wrap gap-3">
          <h1 className="text-2xl md:text-3xl font-extrabold text-dark">Good to see you 👋</h1>
          <Link href="/new" className="btn-primary">+ New Campaign</Link>
        </div>

        {profile?.plan === 'pro' ? (
          <span className="pill-badge gradient-bg text-white mb-8 inline-block">★ Pro plan</span>
        ) : (
          <span className="pill-badge bg-brand/10 text-brand mb-8 inline-block">
            {profile?.credits ?? 0} credits remaining
          </span>
        )}

        {profile?.plan !== 'pro' && (profile?.credits ?? 0) <= 0 && (
          <div className="card mb-8 flex items-center justify-between flex-wrap gap-4">
            <div>
              <h3 className="font-bold text-dark">You&apos;ve run out of free credits</h3>
              <p className="text-sm text-soft">Upgrade to Pro for unlimited AI content generations.</p>
            </div>
            <button onClick={handleUpgrade} disabled={upgrading} className="btn-primary">
              {upgrading ? 'Redirecting...' : 'Upgrade to Pro — $19/mo'}
            </button>
          </div>
        )}

        <h2 className="text-xl font-bold text-dark mb-4">Your Campaigns</h2>

        {campaigns.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-soft mb-4">No campaigns yet. Create your first one.</p>
            <Link href="/new" className="btn-primary inline-block">New Campaign</Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-5">
            {campaigns.map((c, i) => (
              <Link
                href={`/campaign/${c.id}`}
                key={c.id}
                className="card card-hover block fade-in-up"
                style={{ animationDelay: `${Math.min(i * 60, 600)}ms` }}
              >
                <span className={`pill-badge ${PLATFORM_STYLES[c.platform] || 'bg-gray-200 text-dark'} mb-3 inline-block`}>
                  {c.platform}
                </span>
                <h3 className="font-bold text-lg text-dark">{c.product_name}</h3>
                <p className="text-sm text-soft mb-4">for <span className="font-medium text-dark">{c.brand_name}</span></p>
                <div className="border-t border-border pt-3 flex items-center justify-between text-xs">
                  <span className="text-muted">{new Date(c.created_at).toLocaleDateString()}</span>
                  <span className="text-brand font-semibold">View →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
