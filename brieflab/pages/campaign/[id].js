import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { supabase } from '../../lib/supabaseClient';
import Sidebar from '../../components/Sidebar';

const TABS = ['Creator Brief', 'Scripts', 'Hook Variations', 'Image Prompts', 'Posting Calendar'];
const PRO_ONLY_TABS = ['Hook Variations', 'Posting Calendar'];

const HOOK_COLORS = {
  Skepticism: 'border-brand',
  'Visual Proof': 'border-accent',
  Curiosity: 'border-amber-500',
  Educational: 'border-emerald-500',
  'Emotional Struggle': 'border-red-500',
};

const PLATFORM_STYLES = {
  TikTok: 'bg-ink text-white',
  'Instagram Reels': 'gradient-bg text-white',
  'YouTube Shorts': 'bg-red-600 text-white',
};

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="text-xs font-medium border border-border rounded-full px-3 py-1 text-soft hover:bg-bg transition"
    >
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}

// Builds the plain-text version of the package used both for the
// Gmail compose body and as a fallback.
function buildPlainTextSummary(campaign, pkg, isPro) {
  let text = `UGC CONTENT BRIEF — ${campaign.product_name} for ${campaign.brand_name}\nPlatform: ${campaign.platform}\n\n`;

  if (pkg.ugc_brief) {
    text += `CAMPAIGN GOAL\n${pkg.ugc_brief.campaign_goal}\n\n`;
    text += `CREATOR PERSONA\n${pkg.ugc_brief.creator_persona}\n\n`;
    text += `FILMING NOTES\n${pkg.ugc_brief.filming_notes}\n\n`;
    if (pkg.ugc_brief.dos?.length) text += `DO'S\n${pkg.ugc_brief.dos.map((d) => `+ ${d}`).join('\n')}\n\n`;
    if (pkg.ugc_brief.donts?.length) text += `DON'TS\n${pkg.ugc_brief.donts.map((d) => `- ${d}`).join('\n')}\n\n`;
  }

  if (isPro && pkg.hook_variations?.length) {
    text += `HOOK VARIATIONS (first 3-5 seconds)\n`;
    pkg.hook_variations.forEach((h) => {
      text += `\n[${h.hook_type}]\nSay: "${h.spoken_script}"\nOn-screen text: ${h.on_screen_text}\nVisual action: ${h.visual_action}\n`;
    });
    text += '\n';
  }

  text += `\n(Full scripts, image prompts${isPro ? ', hook variations, and the 30-day posting calendar' : ''} are in the attached PDF — please find it attached to this email.)\n`;
  return text;
}

export default function CampaignDetail() {
  const router = useRouter();
  const { id } = router.query;
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [campaign, setCampaign] = useState(null);
  const [activeTab, setActiveTab] = useState('Creator Brief');
  const [loading, setLoading] = useState(true);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [creatorEmail, setCreatorEmail] = useState('');
  const [upgrading, setUpgrading] = useState(false);
  const exportRef = useRef(null);

  const isPro = profile?.plan === 'pro';

  useEffect(() => {
    if (!id) return;
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      const { data: profileData } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setProfile(profileData);

      const { data, error } = await supabase.from('campaigns').select('*').eq('id', id).single();
      if (!error) setCampaign(data);
      setLoading(false);
    }
    load();
  }, [id, router]);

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
        alert('Could not start payment. Please try again.');
        setUpgrading(false);
      }
    } catch {
      alert('Could not start payment. Please try again.');
      setUpgrading(false);
    }
  }

  async function handleDownloadPdf() {
    if (!exportRef.current) return;
    setDownloadingPdf(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const node = exportRef.current;
      const canvas = await html2canvas(node, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pageWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const filename = `${campaign.product_name}-${campaign.brand_name}`.replace(/\s+/g, '-').toLowerCase();
      pdf.save(`${filename}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
      alert('Something went wrong generating the PDF. Please try again.');
    }
    setDownloadingPdf(false);
  }

  async function handleSendToCreator() {
    if (!creatorEmail) return;

    // Download the PDF first so it's sitting in their Downloads folder,
    // ready to attach — browsers don't allow JS to auto-attach a file
    // to an email for security reasons, so this is the closest we can
    // get to a one-click "send" experience.
    await handleDownloadPdf();

    const pkg = campaign.package_json || {};
    const subject = `UGC Brief: ${campaign.product_name} for ${campaign.brand_name}`;
    const body = buildPlainTextSummary(campaign, pkg, isPro);

    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(creatorEmail)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.open(gmailUrl, '_blank');
    setShowEmailModal(false);
    setCreatorEmail('');
  }

  if (loading) {
    return <div className="pt-14 md:pt-0 md:ml-60 min-h-screen flex items-center justify-center text-soft">Loading...</div>;
  }

  if (!campaign) {
    return <div className="pt-14 md:pt-0 md:ml-60 min-h-screen flex items-center justify-center text-soft">Campaign not found.</div>;
  }

  const pkg = campaign.package_json || {};

  return (
    <>
      <Sidebar userEmail={user?.email} />
      <main className="pt-14 md:pt-0 md:ml-60 min-h-screen bg-bg px-5 md:px-12 py-8 md:py-10">
        <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
          <Link href="/dashboard" className="text-brand text-sm font-medium">← Back to dashboard</Link>
          <div className="flex items-center gap-3">
            <button onClick={() => setShowEmailModal(true)} className="btn-secondary text-sm">✉️ Send to Creator</button>
            <button onClick={handleDownloadPdf} disabled={downloadingPdf} className="btn-secondary text-sm">
              {downloadingPdf ? 'Preparing PDF...' : '📄 Download as PDF'}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-2">
          <span className={`pill-badge ${PLATFORM_STYLES[campaign.platform] || 'bg-gray-200 text-dark'}`}>{campaign.platform}</span>
          <span className="text-muted text-sm">{new Date(campaign.created_at).toLocaleDateString()}</span>
        </div>
        <h1 className="text-2xl md:text-4xl font-extrabold text-dark mb-6">
          {campaign.product_name} <span className="text-muted font-medium">for</span> <span className="text-brand">{campaign.brand_name}</span>
        </h1>

        {/* TABS */}
        <div className="inline-flex bg-brand/10 rounded-full p-1 mb-8 flex-wrap">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={activeTab === tab ? 'tab-pill-active' : 'tab-pill-inactive'}
            >
              {tab}{PRO_ONLY_TABS.includes(tab) && !isPro ? ' 🔒' : ''}
            </button>
          ))}
        </div>

        <div key={activeTab} className="fade-in-up">
        {/* CREATOR BRIEF */}
        {activeTab === 'Creator Brief' && pkg.ugc_brief && (
          <div className="space-y-4 max-w-3xl">
            <div className="card border-l-4 !border-l-brand">
              <p className="text-xs font-bold text-brand uppercase tracking-wide mb-2">Campaign Goal</p>
              <p className="text-dark">{pkg.ugc_brief.campaign_goal}</p>
            </div>
            <div className="card border-l-4 !border-l-accent">
              <p className="text-xs font-bold text-accent uppercase tracking-wide mb-2">Creator Persona</p>
              <p className="text-dark">{pkg.ugc_brief.creator_persona}</p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="card bg-emerald-50 !border-emerald-200">
                <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide mb-2">Do&apos;s</p>
                {pkg.ugc_brief.dos?.map((d, i) => <p key={i} className="text-sm text-dark mb-1">+ {d}</p>)}
              </div>
              <div className="card bg-red-50 !border-red-200">
                <p className="text-xs font-bold text-red-700 uppercase tracking-wide mb-2">Don&apos;ts</p>
                {pkg.ugc_brief.donts?.map((d, i) => <p key={i} className="text-sm text-dark mb-1">- {d}</p>)}
              </div>
            </div>
            <div className="card bg-ink text-white">
              <p className="text-xs font-bold text-white/60 uppercase tracking-wide mb-2">Filming Notes</p>
              <p>{pkg.ugc_brief.filming_notes}</p>
            </div>
          </div>
        )}

        {/* SCRIPTS */}
        {activeTab === 'Scripts' && pkg.scripts && (
          <div className="space-y-4 max-w-3xl">
            {pkg.scripts.map((s, i) => (
              <div key={i} className="card fade-in-up" style={{ animationDelay: `${i * 90}ms` }}>
                <div className="flex items-center justify-between mb-3">
                  <span className="pill-badge gradient-bg text-white">{s.variant}</span>
                  <CopyButton text={`${s.hook}\n\n${s.body}\n\nCTA: ${s.cta}`} />
                </div>
                <p className="text-xl font-bold italic text-dark mb-3">&ldquo;{s.hook}&rdquo;</p>
                <p className="text-sm text-soft mb-3 leading-relaxed">{s.body}</p>
                <div className="bg-bg rounded-lg p-3">
                  <p className="text-xs font-bold text-brand uppercase mb-1">CTA</p>
                  <p className="text-sm text-dark">{s.cta}</p>
                </div>
                <p className="text-xs text-muted text-right mt-3">{s.duration}</p>
              </div>
            ))}
          </div>
        )}

        {/* HOOK VARIATIONS */}
        {activeTab === 'Hook Variations' && !isPro && (
          <div className="max-w-3xl card text-center py-14 fade-in-up">
            <div className="text-4xl mb-3">🔒</div>
            <h3 className="text-lg font-extrabold text-dark mb-2">Hook Variations are a Pro feature</h3>
            <p className="text-soft text-sm mb-6 max-w-sm mx-auto">Unlock 5 scroll-stopping hook angles for every campaign — Skepticism, Curiosity, Emotional Struggle, and more — with Pro.</p>
            <button onClick={handleUpgrade} disabled={upgrading} className="btn-primary">
              {upgrading ? 'Redirecting to payment...' : 'Upgrade to Pro — $19/mo'}
            </button>
          </div>
        )}

        {activeTab === 'Hook Variations' && isPro && (
          <div className="max-w-3xl">
            {!pkg.hook_variations || pkg.hook_variations.length === 0 ? (
              <div className="card text-center py-10 text-soft">Hook variations aren&apos;t available on this campaign yet. Generate a new campaign to get them.</div>
            ) : (
              <div className="space-y-4">
                {pkg.hook_variations.map((h, i) => (
                  <div key={i} className={`card border-l-4 fade-in-up ${HOOK_COLORS[h.hook_type] || 'border-brand'}`} style={{ animationDelay: `${i * 80}ms` }}>
                    <div className="flex items-center justify-between mb-3">
                      <span className="pill-badge bg-brand/10 text-brand">{h.hook_type}</span>
                      <CopyButton text={`${h.spoken_script}\n${h.on_screen_text}\n${h.visual_action}`} />
                    </div>
                    <p className="text-xs font-bold text-soft uppercase mb-1">🎤 Spoken script</p>
                    <p className="text-dark mb-3">&ldquo;{h.spoken_script}&rdquo;</p>
                    <p className="text-xs font-bold text-soft uppercase mb-1">📱 On-screen text</p>
                    <div className="mono-box mb-3">{h.on_screen_text}</div>
                    <p className="text-xs font-bold text-soft uppercase mb-1">🎥 Visual action</p>
                    <p className="text-sm italic text-soft">{h.visual_action}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* IMAGE PROMPTS */}
        {activeTab === 'Image Prompts' && pkg.image_prompts && (
          <div className="space-y-4 max-w-3xl">
            {pkg.image_prompts.map((p, i) => (
              <div key={i} className="card fade-in-up" style={{ animationDelay: `${i * 90}ms` }}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold gradient-text uppercase">{p.use}</span>
                  <CopyButton text={p.prompt} />
                </div>
                <div className="mono-box">{p.prompt}</div>
              </div>
            ))}
          </div>
        )}

        {/* POSTING CALENDAR */}
        {activeTab === 'Posting Calendar' && !isPro && (
          <div className="max-w-3xl card text-center py-14 fade-in-up">
            <div className="text-4xl mb-3">🔒</div>
            <h3 className="text-lg font-extrabold text-dark mb-2">The 30-Day Calendar is a Pro feature</h3>
            <p className="text-soft text-sm mb-6 max-w-sm mx-auto">Get a full month of strategically planned posts — formats, platforms, and content ideas — with Pro.</p>
            <button onClick={handleUpgrade} disabled={upgrading} className="btn-primary">
              {upgrading ? 'Redirecting to payment...' : 'Upgrade to Pro — $19/mo'}
            </button>
          </div>
        )}

        {activeTab === 'Posting Calendar' && isPro && pkg.posting_calendar && (
          <div className="card max-w-4xl !p-0 overflow-x-auto">
            <table className="w-full text-sm min-w-[600px]">
              <thead className="bg-bg text-muted uppercase text-xs">
                <tr>
                  <th className="text-left px-5 py-3">Day</th>
                  <th className="text-left px-5 py-3">Platform</th>
                  <th className="text-left px-5 py-3">Format</th>
                  <th className="text-left px-5 py-3">Content idea</th>
                </tr>
              </thead>
              <tbody>
                {pkg.posting_calendar.map((c, i) => (
                  <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-bg/40'}>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full gradient-bg text-white text-xs font-bold">{c.day}</span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`pill-badge ${PLATFORM_STYLES[c.platform] || 'bg-gray-200 text-dark'}`}>{c.platform}</span>
                    </td>
                    <td className="px-5 py-3 text-soft">{c.format}</td>
                    <td className="px-5 py-3 text-dark">{c.content_idea}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        </div>
      </main>

      {/* SEND TO CREATOR MODAL */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-6">
          <div className="bg-white rounded-2xl p-7 max-w-sm w-full">
            <h3 className="font-bold text-lg text-dark mb-1">Send to creator</h3>
            <p className="text-sm text-soft mb-4">We&apos;ll download the PDF and open Gmail pre-filled with the brief — just attach the downloaded PDF and hit send.</p>
            <label className="label">Creator&apos;s email address</label>
            <input
              type="email"
              autoFocus
              className="input-field mb-4"
              placeholder="creator@gmail.com"
              value={creatorEmail}
              onChange={(e) => setCreatorEmail(e.target.value)}
            />
            <div className="flex gap-3">
              <button onClick={() => setShowEmailModal(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleSendToCreator} disabled={!creatorEmail || downloadingPdf} className="btn-primary flex-1">
                {downloadingPdf ? 'Preparing...' : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HIDDEN EXPORT VIEW — used only for generating the PDF, never shown to the user */}
      <div style={{ position: 'absolute', left: '-99999px', top: 0, width: '800px' }}>
        <div ref={exportRef} className="bg-white p-10" style={{ width: '800px' }}>
          <p className="text-xs text-soft mb-1">{campaign.platform} · {new Date(campaign.created_at).toLocaleDateString()}</p>
          <h1 className="text-3xl font-extrabold text-dark mb-8">
            {campaign.product_name} <span className="text-soft font-medium">for</span> <span className="text-brand">{campaign.brand_name}</span>
          </h1>

          {pkg.ugc_brief && (
            <>
              <h2 className="text-lg font-bold text-dark mb-3 mt-2">Creator Brief</h2>
              <div className="mb-3 p-4 rounded-lg" style={{ borderLeft: '4px solid #E8382B', background: '#FDECEA' }}>
                <p className="text-xs font-bold mb-1" style={{ color: '#E8382B' }}>CAMPAIGN GOAL</p>
                <p className="text-sm text-dark">{pkg.ugc_brief.campaign_goal}</p>
              </div>
              <div className="mb-3 p-4 rounded-lg" style={{ borderLeft: '4px solid #1B93A6', background: '#E6F5F7' }}>
                <p className="text-xs font-bold mb-1" style={{ color: '#0F5F6B' }}>CREATOR PERSONA</p>
                <p className="text-sm text-dark">{pkg.ugc_brief.creator_persona}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="p-4 rounded-lg" style={{ background: '#ECFDF5' }}>
                  <p className="text-xs font-bold mb-1" style={{ color: '#047857' }}>DO&apos;S</p>
                  {pkg.ugc_brief.dos?.map((d, i) => <p key={i} className="text-xs text-dark mb-1">+ {d}</p>)}
                </div>
                <div className="p-4 rounded-lg" style={{ background: '#FEF2F2' }}>
                  <p className="text-xs font-bold mb-1" style={{ color: '#B91C1C' }}>DON&apos;TS</p>
                  {pkg.ugc_brief.donts?.map((d, i) => <p key={i} className="text-xs text-dark mb-1">- {d}</p>)}
                </div>
              </div>
              <div className="mb-8 p-4 rounded-lg" style={{ background: '#14161C' }}>
                <p className="text-xs font-bold mb-1 text-white/60">FILMING NOTES</p>
                <p className="text-sm text-white">{pkg.ugc_brief.filming_notes}</p>
              </div>
            </>
          )}

          {pkg.scripts && (
            <>
              <h2 className="text-lg font-bold text-dark mb-3">Scripts</h2>
              {pkg.scripts.map((s, i) => (
                <div key={i} className="mb-4 p-4 rounded-lg" style={{ border: '1px solid #E1E1DC' }}>
                  <p className="text-xs font-bold text-brand mb-2">{s.variant}</p>
                  <p className="text-base font-bold italic text-dark mb-2">&ldquo;{s.hook}&rdquo;</p>
                  <p className="text-xs text-soft mb-2">{s.body}</p>
                  <p className="text-xs"><span className="font-bold text-brand">CTA: </span>{s.cta}</p>
                </div>
              ))}
              <div style={{ height: '20px' }} />
            </>
          )}

          {isPro && pkg.hook_variations?.length > 0 && (
            <>
              <h2 className="text-lg font-bold text-dark mb-3">Hook Variations</h2>
              {pkg.hook_variations.map((h, i) => (
                <div key={i} className="mb-4 p-4 rounded-lg" style={{ border: '1px solid #E1E1DC' }}>
                  <p className="text-xs font-bold text-brand mb-2">{h.hook_type}</p>
                  <p className="text-xs text-dark mb-1"><span className="font-bold">Say: </span>&ldquo;{h.spoken_script}&rdquo;</p>
                  <p className="text-xs mb-1 font-mono font-bold p-2 rounded" style={{ background: '#14161C', color: 'white' }}>{h.on_screen_text}</p>
                  <p className="text-xs text-soft italic">{h.visual_action}</p>
                </div>
              ))}
              <div style={{ height: '20px' }} />
            </>
          )}

          {pkg.image_prompts && (
            <>
              <h2 className="text-lg font-bold text-dark mb-3">Image Prompts</h2>
              {pkg.image_prompts.map((p, i) => (
                <div key={i} className="mb-4 p-4 rounded-lg" style={{ border: '1px solid #E1E1DC' }}>
                  <p className="text-xs font-bold text-brand mb-2 uppercase">{p.use}</p>
                  <p className="text-xs font-mono p-2 rounded" style={{ background: '#14161C', color: 'white' }}>{p.prompt}</p>
                </div>
              ))}
              <div style={{ height: '20px' }} />
            </>
          )}

          {isPro && pkg.posting_calendar && (
            <>
              <h2 className="text-lg font-bold text-dark mb-3">30-Day Posting Calendar</h2>
              <table className="w-full text-xs" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#FDECEA' }}>
                    <th className="text-left p-2">Day</th>
                    <th className="text-left p-2">Platform</th>
                    <th className="text-left p-2">Format</th>
                    <th className="text-left p-2">Content idea</th>
                  </tr>
                </thead>
                <tbody>
                  {pkg.posting_calendar.map((c, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #E1E1DC' }}>
                      <td className="p-2">{c.day}</td>
                      <td className="p-2">{c.platform}</td>
                      <td className="p-2">{c.format}</td>
                      <td className="p-2">{c.content_idea}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
    </>
  );
}
