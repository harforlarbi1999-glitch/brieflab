import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';

export default function Signup() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [checkEmail, setCheckEmail] = useState(false);

  useEffect(() => {
    // If already logged in, skip the signup page entirely
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) router.push('/dashboard');
    });
  }, [router]);

  async function handleSignup(e) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${siteUrl}/confirmed` },
    });
    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    // Note: the profile row (with 3 free credits) is created automatically
    // by a database trigger the instant the account is created — see
    // supabase/schema.sql. This works even when email confirmation is on.

    if (data.session) {
      // Email confirmation is OFF — user is already logged in, go straight in.
      router.push('/dashboard');
    } else {
      // Email confirmation is ON — there is no session yet.
      setCheckEmail(true);
      setLoading(false);
    }
  }

  if (checkEmail) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center px-6">
        <div className="card w-full max-w-md !p-9 text-center">
          <Link href="/" className="text-xl font-extrabold gradient-text block mb-6">BriefLab</Link>
          <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center mx-auto mb-4 text-white text-xl">✓</div>
          <h1 className="text-2xl font-extrabold text-dark mb-2">Check your email</h1>
          <p className="text-soft text-sm">
            We sent a confirmation link to <span className="font-semibold text-dark">{email}</span>. Click it to activate your account and get your 3 free credits.
          </p>
          <Link href="/login" className="text-brand font-semibold text-sm mt-6 inline-block">Back to login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-6">
      <div className="card w-full max-w-md !p-9">
        <Link href="/" className="text-xl font-extrabold gradient-text block mb-6">BriefLab</Link>
        <h1 className="text-2xl font-extrabold text-dark mb-1">Create your account</h1>
        <p className="text-soft text-sm mb-6">Start generating content packages in minutes.</p>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input type="email" required className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@brand.com" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" required minLength={6} className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-sm text-soft mt-5 text-center">
          Already have an account? <Link href="/login" className="text-brand font-semibold">Log in</Link>
        </p>
      </div>
    </div>
  );
}
