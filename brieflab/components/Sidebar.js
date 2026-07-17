import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { supabase } from '../lib/supabaseClient';

export default function Sidebar({ userEmail }) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/login');
  }

  const navItem = (href, label) => {
    const active = router.pathname === href;
    return (
      <Link
        href={href}
        onClick={() => setMobileOpen(false)}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm transition ${
          active ? 'bg-brand/15 text-white border-l-2 border-brand' : 'text-white/60 hover:bg-white/5'
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <>
      {/* Mobile top bar — only visible below md breakpoint */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-ink z-30 flex items-center justify-between px-4 border-b border-white/10">
        <Link href="/" className="text-base font-extrabold gradient-text flex items-center gap-2">
          <span className="rec-dot" aria-hidden="true"></span>BriefLab
        </Link>
        <button
          onClick={() => setMobileOpen(true)}
          className="text-white text-2xl w-9 h-9 flex items-center justify-center"
          aria-label="Open menu"
        >
          ☰
        </button>
      </div>

      {/* Backdrop overlay when mobile drawer is open */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40 transition-opacity duration-200"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar — fixed on desktop, slide-in drawer on mobile */}
      <aside
        className={`fixed left-0 top-0 h-screen w-60 bg-ink flex flex-col z-50 transition-transform duration-300 ease-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
      >
        <div className="px-6 py-6 flex items-center justify-between">
          <Link href="/" className="text-lg font-extrabold gradient-text flex items-center gap-2">
            <span className="rec-dot" aria-hidden="true"></span>BriefLab
          </Link>
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden text-white/60 text-xl w-8 h-8 flex items-center justify-center"
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {navItem('/dashboard', '🏠 Dashboard')}
          {navItem('/new', '➕ New Campaign')}
        </nav>
        <div className="px-4 py-5 border-t border-white/10">
          <p className="text-white/40 text-xs truncate mb-2">{userEmail}</p>
          <button onClick={handleLogout} className="text-red-400 text-xs font-medium hover:text-red-300">
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}
