import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';
import Sidebar from '../components/Sidebar';

const LOADING_MESSAGES = [
  'Analyzing your brief...',
  'Writing your scripts...',
  'Building hook variations...',
  'Planning your calendar...',
  'Almost ready...',
];

export default function NewCampaign() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    productName: '',
    brandName: '',
    usp: '',
    audience: '',
    platform: 'TikTok',
    tone: 'Relatable & conversational',
    painPoint: '',
  });

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) router.push('/login');
      else setUser(user);
    });
  }, [router]);

  useEffect(() => {
    if (!generating) return;
    const interval = setInterval(() => {
      setLoadingMsgIndex((i) => (i + 1) % LOADING_MESSAGES.length);
    }, 2200);
    return () => clearInterval(interval);
  }, [generating]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setGenerating(true);

    const { data: { session } } = await supabase.auth.getSession();

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify(form),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result.error || 'Something went wrong generating your package.');
        setGenerating(false);
        return;
      }

      router.push(`/campaign/${result.campaignId}`);
    } catch (err) {
      setError('Something went wrong. Please try again.');
      setGenerating(false);
    }
  }

  return (
    <>
      <Sidebar userEmail={user?.email} />
      <main className="pt-14 md:pt-0 md:ml-60 min-h-screen bg-bg px-5 md:px-12 py-8 md:py-10">
        <div className="max-w-xl mx-auto">
          <Link href="/dashboard" className="text-brand text-sm font-medium">← Back to dashboard</Link>
          <h1 className="text-3xl font-extrabold text-dark mt-4 mb-1">Create a new campaign</h1>
          <p className="text-soft text-sm mb-8">Fill in your product details and BriefLab will generate your complete content package.</p>

          {!generating ? (
            <form onSubmit={handleSubmit} className="card !p-8 space-y-5 fade-in-up">
              <div>
                <label className="label">Product name</label>
                <input required className="input-field" placeholder="e.g. GlowSkin Serum" value={form.productName} onChange={(e) => update('productName', e.target.value)} />
              </div>
              <div>
                <label className="label">Brand name</label>
                <input required className="input-field" placeholder="e.g. LumaGlow" value={form.brandName} onChange={(e) => update('brandName', e.target.value)} />
              </div>
              <div>
                <label className="label">Key benefit / USP</label>
                <textarea required className="input-field min-h-[80px]" placeholder="What makes this product special? Why should they buy it?" value={form.usp} onChange={(e) => update('usp', e.target.value)} />
              </div>
              <div>
                <label className="label">Target audience</label>
                <input required className="input-field" placeholder="e.g. Women aged 22–35 interested in skincare" value={form.audience} onChange={(e) => update('audience', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Primary platform</label>
                  <select className="input-field" value={form.platform} onChange={(e) => update('platform', e.target.value)}>
                    <option>TikTok</option>
                    <option>Instagram Reels</option>
                    <option>YouTube Shorts</option>
                  </select>
                </div>
                <div>
                  <label className="label">Content tone</label>
                  <select className="input-field" value={form.tone} onChange={(e) => update('tone', e.target.value)}>
                    <option>Relatable & conversational</option>
                    <option>Educational & trustworthy</option>
                    <option>Hype & energetic</option>
                    <option>Soft & aesthetic</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Pain point</label>
                <input required className="input-field" placeholder="What problem does your product solve?" value={form.painPoint} onChange={(e) => update('painPoint', e.target.value)} />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <button type="submit" className="btn-primary w-full !py-3 text-base">
                Generate content package
              </button>
            </form>
          ) : (
            <div className="card !p-12 text-center fade-in-up">
              <div className="w-10 h-10 rounded-full border-4 border-brand/20 border-t-brand animate-spin mx-auto mb-6" />
              <p className="text-dark font-semibold transition-opacity duration-500">{LOADING_MESSAGES[loadingMsgIndex]}</p>
              <p className="text-soft text-sm mt-2">This usually takes about 15 seconds</p>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
