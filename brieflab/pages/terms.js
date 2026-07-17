import Link from 'next/link';
import Head from 'next/head';
import Footer from '../components/Footer';

export default function Terms() {
  return (
    <>
      <Head>
        <title>Terms & Conditions — BriefLab</title>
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
          <h1 className="text-4xl font-extrabold text-dark mt-4 mb-2">Terms & Conditions</h1>
          <p className="text-soft text-sm mb-10">Last updated: June 2026</p>

          <div className="space-y-8 text-sm text-mid leading-relaxed">
            <section>
              <h2 className="text-lg font-bold text-dark mb-2">1. Acceptance of these terms</h2>
              <p>By creating an account or using BriefLab in any way, you agree to be bound by these Terms & Conditions. If you do not agree to these terms, please do not use the service.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">2. What BriefLab provides</h2>
              <p>BriefLab is a software tool that uses artificial intelligence to generate UGC (user-generated content) marketing materials, including creator briefs, video scripts, hook variations, image prompts, and content calendars, based on information you provide about your product or brand.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">3. Accounts</h2>
              <p>You must provide an accurate email address to create an account. You are responsible for keeping your login credentials secure and for any activity that happens under your account. Let us know immediately at hello@brieflab.app if you suspect unauthorized access.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">4. Plans, billing, and cancellation</h2>
              <p>The Free plan includes a limited number of generations at no cost. The Pro plan is billed monthly at the price shown at checkout and renews automatically each month until cancelled. You can cancel anytime from your dashboard; cancellation stops future billing but does not retroactively refund the current billing period unless required by law or at our discretion.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">5. AI-generated content</h2>
              <p>Content produced by BriefLab is generated using artificial intelligence and is provided as a starting point for your marketing efforts. We do not guarantee that the content will be free of errors, perfectly accurate, or suitable for every use case. You are responsible for reviewing and editing generated content before publishing it publicly or sending it to creators, and for ensuring it complies with applicable advertising laws and platform guidelines.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">6. Ownership of generated content</h2>
              <p>You own the content packages generated for your account and may use them for your own marketing purposes. BriefLab retains no ownership claim over the specific output generated for you, though the underlying software, prompts, and technology remain the property of BriefLab.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">7. Acceptable use</h2>
              <p>You agree not to use BriefLab to generate content that is illegal, defamatory, infringing on third-party rights, or intended to deceive or harm consumers. We reserve the right to suspend or terminate accounts that violate this policy.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">8. Limitation of liability</h2>
              <p>BriefLab is provided "as is" without warranties of any kind. To the maximum extent permitted by law, we are not liable for any indirect, incidental, or consequential damages arising from your use of the service, including losses related to marketing campaigns built using generated content.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">9. Changes to these terms</h2>
              <p>We may update these Terms & Conditions from time to time. Continued use of BriefLab after changes are posted constitutes acceptance of the revised terms.</p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-dark mb-2">10. Contact</h2>
              <p>Questions about these terms can be sent to hello@brieflab.app.</p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
