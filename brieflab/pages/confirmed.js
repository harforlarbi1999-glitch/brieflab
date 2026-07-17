import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';

export default function Confirmed() {
  const router = useRouter();
  const [status, setStatus] = useState('checking'); // checking | success | error

  useEffect(() => {
    // Supabase's client automatically reads the access_token out of the
    // URL hash on page load and turns it into a real session — we just
    // need to wait a moment then check whether it actually worked.
    let attempts = 0;

    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        setStatus('success');
        return;
      }
      attempts += 1;
      if (attempts < 6) {
        setTimeout(check, 400);
      } else {
        setStatus('error');
      }
    };

    check();
  }, []);

  useEffect(() => {
    if (status === 'success') {
      const t = setTimeout(() => router.push('/dashboard'), 2200);
      return () => clearTimeout(t);
    }
  }, [status, router]);

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-6">
      <div className="card w-full max-w-md !p-9 text-center fade-in-up">
        <Link href="/" className="text-xl font-extrabold gradient-text block mb-6">BriefLab</Link>

        {status === 'checking' && (
          <>
            <div className="w-10 h-10 rounded-full border-4 border-brand/20 border-t-brand animate-spin mx-auto mb-5" />
            <h1 className="text-xl font-extrabold text-dark mb-2">Confirming your email...</h1>
            <p className="text-soft text-sm">Just a moment.</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-14 h-14 rounded-full bg-emerald-500 flex items-center justify-center mx-auto mb-5 text-white text-2xl">✓</div>
            <h1 className="text-2xl font-extrabold text-dark mb-2">Your email has been verified! 🎉</h1>
            <p className="text-soft text-sm mb-6">Your account is ready with 3 free credits. Taking you to your dashboard now...</p>
            <Link href="/dashboard" className="btn-primary inline-block">Go to Dashboard →</Link>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-5 text-amber-600 text-2xl">!</div>
            <h1 className="text-xl font-extrabold text-dark mb-2">Couldn&apos;t confirm automatically</h1>
            <p className="text-soft text-sm mb-6">Your email may already be verified. Try logging in directly below.</p>
            <Link href="/login" className="btn-primary inline-block">Go to Login</Link>
          </>
        )}
      </div>
    </div>
  );
}
