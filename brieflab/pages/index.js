import { useEffect, useState } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import Reveal from '../components/Reveal';
import FaqAccordion from '../components/FaqAccordion';
import Footer from '../components/Footer';
import { supabase } from '../lib/supabaseClient';

const FAQ_ITEMS = [
  { q: 'Do I need a credit card to try BriefLab?', a: 'No. The free plan gives you 3 full campaign generations with no card required at all. You only add payment details if you choose to upgrade to Pro.' },
  { q: 'What platforms does BriefLab support?', a: 'TikTok, Instagram Reels, and YouTube Shorts. Every script, hook, and calendar entry is tailored to the platform you choose.' },
  { q: 'Can I cancel my Pro subscription anytime?', a: 'Yes. There are no contracts or lock-in periods. Cancel anytime from your dashboard and you will not be charged again.' },
  { q: 'Is the content actually usable, or do I need to edit it heavily?', a: 'Every script, hook, and brief is written to sound like a real person, not a commercial — most brands use the output with little to no editing. You can always tweak tone or details before sending it to a creator.' },
  { q: 'Do you store my campaign data?', a: 'Yes, every generated package is saved to your dashboard so you can revisit it anytime, download it again, or reference it for future campaigns.' },
];

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [upgrading, setUpgrading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setIsLoggedIn(!!user);
    });
  }, []);

  async function handleUpgradeClick() {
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

  return (
    <>
      <Head>
        <title>BriefLab — Your UGC content package in 60 seconds</title>
      </Head>

      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 bg-ink/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="text-xl font-extrabold gradient-text flex items-center gap-2">
            <span className="rec-dot" aria-hidden="true"></span>BriefLab
          </span>

          <div className="hidden md:flex items-center gap-8">
            <a href="#how-it-works" className="text-white/60 text-sm font-medium hover:text-white transition">How it works</a>
            <a href="#features" className="text-white/60 text-sm font-medium hover:text-white transition">Features</a>
            <a href="#pricing" className="text-white/60 text-sm font-medium hover:text-white transition">Pricing</a>
            <Link href="/faq" className="text-white/60 text-sm font-medium hover:text-white transition">FAQ</Link>
          </div>

          <div className="hidden md:flex items-center gap-4">
            {isLoggedIn ? (
              <Link href="/dashboard" className="btn-primary text-sm">Go to Dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="text-white/70 text-sm font-medium hover:text-white transition">Sign In</Link>
                <Link href="/signup" className="btn-primary text-sm">Get Started</Link>
              </>
            )}
          </div>

          <button className="md:hidden text-white text-2xl" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden bg-ink border-t border-white/10 px-6 py-5 space-y-4">
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="block text-white/70 text-sm font-medium">How it works</a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="block text-white/70 text-sm font-medium">Features</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="block text-white/70 text-sm font-medium">Pricing</a>
            <Link href="/faq" onClick={() => setMobileMenuOpen(false)} className="block text-white/70 text-sm font-medium">FAQ</Link>
            <div className="pt-3 flex flex-col gap-3">
              {isLoggedIn ? (
                <Link href="/dashboard" className="btn-primary text-center text-sm">Go to Dashboard</Link>
              ) : (
                <>
                  <Link href="/login" className="text-white text-sm font-medium">Sign In</Link>
                  <Link href="/signup" className="btn-primary text-center text-sm">Get Started</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* HERO */}
      <section className="relative bg-ink pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-brand opacity-[0.15] blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-40 -right-20 w-[500px] h-[500px] rounded-full bg-accent opacity-[0.10] blur-[100px] pointer-events-none" />

        <div className="relative max-w-3xl mx-auto text-center mb-14">
          <span className="pill-badge bg-brand/10 border border-brand/40 text-brand mb-6">
            <span className="rec-dot mr-2" aria-hidden="true"></span>AI-Powered UGC Engine
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.1] tracking-tight text-white mb-5">
            Your content brief.<br />
            <span className="gradient-text">Done in 60 seconds.</span>
          </h1>
          <p className="text-white/55 text-base md:text-lg max-w-xl mx-auto mb-8 leading-relaxed">
            Stop spending hours briefing creators. BriefLab generates your complete UGC content package — scripts, hooks, calendar and more — instantly.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href={isLoggedIn ? '/dashboard' : '/signup'} className="btn-primary">
              {isLoggedIn ? 'Go to Dashboard →' : 'Get started free →'}
            </Link>
            <a href="#how-it-works" className="btn-ghost-dark">See how it works</a>
          </div>
          <p className="text-white/40 text-xs mt-6">No credit card required to start</p>
        </div>

        {/* PRODUCT PREVIEW MOCKUP */}
        <div className="relative max-w-3xl mx-auto viewfinder-frame">
          <div className="rounded-md border border-white/10 bg-white/5 backdrop-blur-sm p-2 shadow-2xl">
            <div className="rounded-md bg-[#0F0F17] p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/60" />
                <span className="text-white/30 text-xs ml-2">brieflab.app/campaign</span>
              </div>
              <div className="flex gap-2 mb-4 flex-wrap">
                {['Creator Brief', 'Scripts', 'Hook Variations', 'Image Prompts', 'Calendar'].map((t, i) => (
                  <span key={t} className={`text-xs px-3 py-1.5 rounded-full ${i === 2 ? 'gradient-bg text-white font-semibold' : 'text-white/40 bg-white/5'}`}>{t}</span>
                ))}
              </div>
              <div className="rounded-lg border border-brand/30 bg-brand/10 p-4 mb-3">
                <p className="text-brand text-xs font-bold uppercase mb-1">Hook Type — Emotional Struggle</p>
                <p className="text-white text-sm font-semibold">&ldquo;These dark spots were ruining my confidence.&rdquo;</p>
              </div>
              <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 mb-3">
                <p className="text-amber-400/70 text-xs font-bold uppercase mb-1">On-screen text</p>
                <p className="text-white font-mono text-xs font-semibold">I TRIED EVERYTHING. Nothing worked. Until this.</p>
              </div>
              <div className="rounded-lg bg-white/5 p-3">
                <p className="text-white/40 text-xs font-bold uppercase mb-1">Visual action</p>
                <p className="text-white/60 text-xs italic">Start in extreme close-up on cheek. Hold 2 sec, pull back slowly.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-white py-24 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <Reveal>
            <h2 className="text-3xl md:text-4xl font-extrabold text-dark mb-4">From brief to content package in 60 seconds</h2>
            <p className="text-soft mb-12 max-w-lg mx-auto">Three steps. No design skills, no copywriting experience, no waiting.</p>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-6 text-left relative">
            {[
              { n: '01', t: 'Fill your brief', d: 'Answer 7 simple questions about your product, audience, and platform.', tc: '00:00' },
              { n: '02', t: 'AI generates your package', d: "BriefLab's engine builds a complete content package tailored to your brand.", tc: '00:10' },
              { n: '03', t: 'Download and create', d: 'Share your package with creators or your team instantly as a PDF.', tc: '00:58' },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 120}>
                <div className="card card-hover h-full">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-4xl font-extrabold gradient-text">{s.n}</div>
                    <span className="timecode">{s.tc}</span>
                  </div>
                  <h3 className="font-bold text-lg mb-1">{s.t}</h3>
                  <p className="text-sm text-soft">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES — BENTO GRID */}
      <section id="features" className="bg-bg py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-extrabold text-dark mb-4">Everything your creator needs.</h2>
              <p className="text-soft max-w-lg mx-auto">Nothing they don&apos;t. One generation, five ready-to-use assets.</p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-5">
            <Reveal>
              <div className="card card-hover md:col-span-2 h-full">
                <span className="text-3xl mb-3 block">📋</span>
                <h3 className="font-bold text-lg mb-1.5">UGC Creator Brief</h3>
                <p className="text-sm text-soft">Campaign goal, creator persona, dos/don&apos;ts, and filming notes — ready to hand off immediately, no back-and-forth needed.</p>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="card card-hover h-full">
                <span className="text-3xl mb-3 block">🎬</span>
                <h3 className="font-bold text-lg mb-1.5">3 Video Scripts</h3>
                <p className="text-sm text-soft">Problem/Solution, Transformation, and Social Proof — written to sound human, not scripted.</p>
              </div>
            </Reveal>
            <Reveal delay={160}>
              <div className="card card-hover h-full">
                <span className="text-3xl mb-3 block">⚡</span>
                <h3 className="font-bold text-lg mb-1.5">5 Hook Variations</h3>
                <p className="text-sm text-soft">Five distinct opening angles for the first 3–5 seconds — the most critical moment of any video.</p>
              </div>
            </Reveal>
            <Reveal delay={240}>
              <div className="card card-hover md:col-span-2 h-full">
                <span className="text-3xl mb-3 block">🖼️</span>
                <h3 className="font-bold text-lg mb-1.5">AI Image Prompts</h3>
                <p className="text-sm text-soft">Detailed prompts for thumbnails, before/afters, and lifestyle shots — paste straight into any AI image tool.</p>
              </div>
            </Reveal>
            <Reveal delay={320}>
              <div className="card card-hover md:col-span-3 h-full">
                <span className="text-3xl mb-3 block">📅</span>
                <h3 className="font-bold text-lg mb-1.5">30-Day Posting Calendar</h3>
                <p className="text-sm text-soft">12 strategic posts planned across the month with formats, platforms, and content ideas — not generic placeholders.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="bg-white py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <Reveal>
            <h2 className="text-3xl md:text-4xl font-extrabold text-dark mb-12">Simple pricing. Serious output.</h2>
          </Reveal>
          <div className="grid md:grid-cols-2 gap-6 text-left">
            <Reveal>
              <div className="card !p-9 h-full">
                <h3 className="font-bold text-xl mb-1">Free</h3>
                <p className="text-3xl font-extrabold text-soft mb-5">$0<span className="text-sm font-medium">/mo</span></p>
                <ul className="space-y-2 text-sm text-mid">
                  <li>✓ 3 campaign generations</li>
                  <li>✓ Creator Brief + 1 Script</li>
                  <li>✓ No credit card required</li>
                  <li className="text-muted">✕ Hook Variations, Image Prompts, Calendar locked</li>
                </ul>
                <Link href={isLoggedIn ? '/dashboard' : '/signup'} className="btn-secondary w-full text-center block mt-6">
                  {isLoggedIn ? 'Go to Dashboard' : 'Get started free'}
                </Link>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="card !p-9 !border-2 !border-brand shadow-[0_8px_32px_rgba(124,58,237,0.15)] h-full">
                <span className="pill-badge gradient-bg text-white mb-2">Most Popular</span>
                <h3 className="font-bold text-xl mb-1">Pro</h3>
                <p className="text-3xl font-extrabold text-brand mb-5">$19<span className="text-sm font-medium">/mo</span></p>
                <ul className="space-y-2 text-sm text-mid">
                  <li>✓ Unlimited generations</li>
                  <li>✓ Full 5-tab package every time</li>
                  <li>✓ 5 Hook Variations</li>
                  <li>✓ Image Prompts + 30-Day Calendar</li>
                  <li>✓ PDF download</li>
                </ul>
                {isLoggedIn ? (
                  <button onClick={handleUpgradeClick} disabled={upgrading} className="btn-primary w-full text-center block mt-6">
                    {upgrading ? 'Redirecting to payment...' : 'Upgrade to Pro'}
                  </button>
                ) : (
                  <Link href="/signup" className="btn-primary w-full text-center block mt-6">Get started free</Link>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-bg py-24 px-6">
        <div className="max-w-2xl mx-auto">
          <Reveal>
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-extrabold text-dark mb-3">Frequently asked questions</h2>
              <p className="text-soft">Can&apos;t find what you&apos;re looking for? <Link href="/faq" className="text-brand font-semibold">View the full FAQ →</Link></p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <FaqAccordion items={FAQ_ITEMS.slice(0, 4)} />
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-white py-20 px-6">
        <Reveal>
          <div className="max-w-3xl mx-auto rounded-2xl gradient-bg p-10 md:p-14 text-center">
            <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-3">Ready to skip the brief-writing?</h2>
            <p className="text-white/80 mb-7">Generate your first content package in the next 5 minutes — free.</p>
            <Link href={isLoggedIn ? '/dashboard' : '/signup'} className="inline-block bg-white text-brand font-semibold rounded-full px-7 py-3 hover:scale-[1.02] transition">
              {isLoggedIn ? 'Go to Dashboard →' : 'Get started free →'}
            </Link>
          </div>
        </Reveal>
      </section>

      <Footer />
    </>
  );
}
