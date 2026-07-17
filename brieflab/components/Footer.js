import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-ink pt-16 pb-8 px-6">
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div>
            <span className="text-lg font-extrabold gradient-text flex items-center gap-2 mb-3">
              <span className="rec-dot" aria-hidden="true"></span>BriefLab
            </span>
            <p className="text-white/40 text-sm leading-relaxed">
              AI-powered UGC content packages for DTC brands. Ready in 60 seconds.
            </p>
          </div>

          <div>
            <p className="text-white/80 text-sm font-semibold mb-3">Product</p>
            <ul className="space-y-2 text-sm">
              <li><a href="/#how-it-works" className="text-white/40 hover:text-white transition">How it works</a></li>
              <li><a href="/#features" className="text-white/40 hover:text-white transition">Features</a></li>
              <li><a href="/#pricing" className="text-white/40 hover:text-white transition">Pricing</a></li>
              <li><Link href="/signup" className="text-white/40 hover:text-white transition">Get started free</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-white/80 text-sm font-semibold mb-3">Support</p>
            <ul className="space-y-2 text-sm">
              <li><Link href="/faq" className="text-white/40 hover:text-white transition">FAQ</Link></li>
              <li><a href="mailto:hello@brieflab.app" className="text-white/40 hover:text-white transition">Contact us</a></li>
            </ul>
          </div>

          <div>
            <p className="text-white/80 text-sm font-semibold mb-3">Legal</p>
            <ul className="space-y-2 text-sm">
              <li><Link href="/terms" className="text-white/40 hover:text-white transition">Terms & Conditions</Link></li>
              <li><Link href="/privacy" className="text-white/40 hover:text-white transition">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-3 pt-6">
          <p className="text-white/30 text-xs">© {new Date().getFullYear()} BriefLab. All rights reserved.</p>
          <p className="text-white/30 text-xs">Made for DTC brands, by a brand builder.</p>
        </div>
      </div>
    </footer>
  );
}
