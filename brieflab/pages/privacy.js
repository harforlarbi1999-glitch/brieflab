import Link from 'next/link';
import Head from 'next/head';
import Footer from '../components/Footer';

export default function Privacy() {
  return (
    <>
      <Head>
        <title>Privacy Policy — BriefLab</title>
      </Head>
      <nav className="bg-ink border-b border-white/10">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-extrabold gradient-text">BriefLab</Link>
          <Link href="/signup" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      <main className="bg-white min-h-screen py-16 px-6">
        <div className="max-w-2xl mx-auto">
          <Link href="/" className="text-brand text-sm font-medium">← Back home</Link>
          <h1 className="text-4xl font-extrabold text-dark mt-4 mb-2">Privacy Policy</h1>
          <p className="text-soft text-sm mb-10">Last updated: June 2026</p>

          <div className="space-y-8 text-sm text-mid leading-relaxed">
            <section>
              <h2 className="text-lg font-bold text-dark mb-2">1. What we collect</h2>
              <p>We collect your email address when you create an account, the product brief details you enter when generating a campaign, and basic usage data such as login activity. If you upgrade to Pro, payment is processed by Flutterwave — we do not store your full card details.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">2. How we use your data</h2>
              <p>Your data is used to operate your account, generate your content packages, process payments, and save your campaign history so you can access it later. We do not sell your personal data to third parties.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">3. Third-party services</h2>
              <p>BriefLab uses Supabase for account authentication and database storage, Google's Gemini API to generate content packages, and Flutterwave to process payments. Each of these providers processes data according to their own privacy policies.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">4. Data retention</h2>
              <p>We keep your account and campaign data for as long as your account is active. If you delete your account, your data is removed from our systems within a reasonable period.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">5. Your rights</h2>
              <p>You can request a copy of your data or ask us to delete your account at any time by emailing hello@brieflab.app.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">6. Security</h2>
              <p>We use industry-standard practices including encrypted connections and access-controlled databases to protect your data. No system is 100% secure, but we take reasonable steps to safeguard your information.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">7. Changes to this policy</h2>
              <p>We may update this Privacy Policy from time to time. Material changes will be reflected with an updated date at the top of this page.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">8. Contact</h2>
              <p>Questions about this policy can be sent to hello@brieflab.app.</p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
