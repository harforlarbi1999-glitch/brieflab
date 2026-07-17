import Link from 'next/link';
import Head from 'next/head';
import FaqAccordion from '../components/FaqAccordion';
import Footer from '../components/Footer';

const CATEGORIES = [
  {
    title: 'Getting started',
    items: [
      { q: 'Do I need a credit card to try BriefLab?', a: 'No. The free plan gives you 3 full campaign generations with no card required at all. You only add payment details if you choose to upgrade to Pro.' },
      { q: 'How long does it take to generate a content package?', a: 'Usually under 60 seconds. You fill in 7 fields about your product, hit generate, and your full package is ready.' },
      { q: 'Do I need any design or copywriting experience?', a: 'No. BriefLab is built for brand owners and marketers with no creative background. Just describe your product and the AI handles the strategy and writing.' },
    ],
  },
  {
    title: 'What you get',
    items: [
      { q: 'What exactly is in a content package?', a: 'A UGC creator brief, 3 video scripts, 5 hook variations, 3 AI image prompts, and a 30-day posting calendar — all generated from one brief.' },
      { q: 'What platforms does BriefLab support?', a: 'TikTok, Instagram Reels, and YouTube Shorts. Every script, hook, and calendar entry is tailored to the platform you choose.' },
      { q: 'Is the content actually usable, or do I need to edit it heavily?', a: 'Every script, hook, and brief is written to sound like a real person, not a commercial — most brands use the output with little to no editing.' },
      { q: 'Can I download my content package?', a: 'Yes, every package can be exported as a clean PDF with one click, ready to share with a creator or your team.' },
    ],
  },
  {
    title: 'Billing and plans',
    items: [
      { q: 'What is the difference between Free and Pro?', a: 'Free gives you 3 generations with a limited preview (Creator Brief + 1 script). Pro unlocks unlimited generations and the full 5-tab package every time, for $19/month.' },
      { q: 'Can I cancel my Pro subscription anytime?', a: 'Yes. There are no contracts or lock-in periods. Cancel anytime from your dashboard and you will not be charged again.' },
      { q: 'What payment methods do you accept?', a: 'Payments are processed securely through Flutterwave, which supports major debit and credit cards.' },
      { q: 'Do you offer refunds?', a: 'If something goes wrong with your payment or you were charged in error, contact us at hello@brieflab.app and we will sort it out.' },
    ],
  },
  {
    title: 'Account and data',
    items: [
      { q: 'Do you store my campaign data?', a: 'Yes, every generated package is saved to your dashboard so you can revisit it anytime, download it again, or reference it for future campaigns.' },
      { q: 'Who can see my campaigns?', a: 'Only you. Your campaigns are private to your account and are not shared with other users.' },
      { q: 'How do I delete my account?', a: 'Email us at hello@brieflab.app and we will delete your account and associated data.' },
    ],
  },
];

export default function Faq() {
  return (
    <>
      <Head>
        <title>FAQ — BriefLab</title>
      </Head>
      <nav className="bg-ink border-b border-white/10">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-extrabold gradient-text">BriefLab</Link>
          <Link href="/signup" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      <main className="bg-bg min-h-screen py-16 px-6">
        <div className="max-w-2xl mx-auto">
          <Link href="/" className="text-brand text-sm font-medium">← Back home</Link>
          <h1 className="text-4xl font-extrabold text-dark mt-4 mb-2">Frequently asked questions</h1>
          <p className="text-soft mb-12">Everything you need to know about BriefLab. Can&apos;t find your answer? Email us at hello@brieflab.app.</p>

          {CATEGORIES.map((cat) => (
            <div key={cat.title} className="mb-10">
              <h2 className="text-lg font-bold text-dark mb-4">{cat.title}</h2>
              <FaqAccordion items={cat.items} />
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </>
  );
}
