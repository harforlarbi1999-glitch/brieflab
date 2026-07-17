# BriefLab — Deployment Guide

This is the full BriefLab codebase, rebuilt as a Next.js app so it can be
hosted for free on Vercel + Supabase (no monthly subscription required to
stay live).

## What you need before starting

1. A free GitHub account (github.com)
2. A free Vercel account (vercel.com) — sign up using your GitHub account
3. A free Supabase account (supabase.com)
4. A free Gemini API key — get one at aistudio.google.com (no credit card needed)
5. Your Flutterwave secret + public keys (dashboard.flutterwave.com)

## Step 1 — Create your Supabase project

1. Go to supabase.com → New Project
2. Give it a name (e.g. "brieflab") and a strong database password — save this password somewhere safe
3. Wait about 2 minutes for the project to finish setting up
4. Go to the SQL Editor (left sidebar) → New query
5. Open the file `supabase/schema.sql` in this project, copy everything, paste it into the SQL editor, and click Run
6. Go to Settings → API (left sidebar). You will see three values you need:
   - Project URL → this is your NEXT_PUBLIC_SUPABASE_URL
   - anon public key → this is your NEXT_PUBLIC_SUPABASE_ANON_KEY
   - service_role key (click "Reveal") → this is your SUPABASE_SERVICE_ROLE_KEY
     (Keep this one secret — never share it publicly)

## Step 2 — Push this code to GitHub

1. Go to github.com → New repository → name it "brieflab" → Create
2. On your computer (or directly in GitHub's web upload), upload all the files from this project folder
3. Easiest way if you are not familiar with git: on the new repo page, click
   "uploading an existing file" and drag in the whole project folder contents

## Step 3 — Deploy to Vercel

1. Go to vercel.com → Add New → Project
2. Import the "brieflab" GitHub repository you just created
3. Before clicking Deploy, expand "Environment Variables" and add these one by one:

   | Name | Value |
   |---|---|
   | NEXT_PUBLIC_SUPABASE_URL | from Supabase Step 1 |
   | NEXT_PUBLIC_SUPABASE_ANON_KEY | from Supabase Step 1 |
   | SUPABASE_SERVICE_ROLE_KEY | from Supabase Step 1 |
   | GEMINI_API_KEY | from aistudio.google.com — free, no card needed |
   | FLUTTERWAVE_SECRET_KEY | from Flutterwave dashboard |
   | FLUTTERWAVE_PUBLIC_KEY | from Flutterwave dashboard |
   | NEXT_PUBLIC_SITE_URL | leave blank for now, you'll add this after first deploy |

4. Click Deploy and wait about 2 minutes
5. Once deployed, Vercel gives you a live URL like `https://brieflab.vercel.app`
6. Go back to Vercel → Project Settings → Environment Variables → edit
   NEXT_PUBLIC_SITE_URL and set it to your actual live URL
7. Go to Deployments tab → click the three dots on the latest deployment → Redeploy
   (this makes sure the site URL variable takes effect)

## Step 4 — Connect Flutterwave

1. This version does NOT use webhooks — it verifies payment directly after
   the user is redirected back from Flutterwave, which is far more reliable
2. No webhook URL setup needed in Flutterwave dashboard for this to work
3. Just make sure your FLUTTERWAVE_SECRET_KEY in Vercel is correct
4. Test with Flutterwave's test card:
   - Card number: 5531 8866 5214 2950
   - CVV: 564
   - Expiry: 09/32
   - OTP: 12345

## Step 5 — Test everything

1. Visit your live Vercel URL
2. Sign up for a free account
3. Create a new campaign with a test brief
4. Confirm all 5 tabs populate correctly
5. Try clicking "Upgrade to Pro" and complete a test payment
6. Confirm you're redirected back and your account shows "Pro plan"

## Why this is free

Vercel's free (Hobby) plan includes unlimited deployments and generous
bandwidth for personal/small projects — no forced monthly charge to stay
live. Supabase's free tier includes a database, authentication, and more
than enough storage for an early-stage product. You only pay if you
outgrow these limits, which means real traction — a good problem to have.

## Going live with real payments

When ready to accept real money:
1. Switch your Flutterwave dashboard from Test Mode to Live Mode
2. Copy the LIVE secret key and public key
3. Replace the test keys in Vercel's environment variables with the live ones
4. Redeploy
