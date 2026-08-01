# Deploying laaiff.com

This one Next.js app is now the whole platform — homepage, submission flow,
and jury dashboard. No more Squarespace. It needs three accounts wired up
before it can go live: **Vercel** (hosting), **Supabase** (database + jury
login), and **Sanity** (content dashboard for winners/updates/jury bios).
All three are free for this scale of traffic.

Routes in this single deploy:
- `/` — public homepage (winners, jury, updates feed)
- `/submit` — the submission form + cart
- `/jury` and `/jury/dashboard` — jury login + scoring
- `/studio` — the content editing dashboard (Sanity Studio, embedded)

## 1. What I need from you

### Vercel deploy token
1. Go to vercel.com → click your avatar → **Settings**.
2. Left sidebar → **Tokens**.
3. **Create Token** → name it something like `laaiff-deploy` → no expiration
   (or 1 year) → **Create**.
4. Copy the token and send it to me. This is a scoped token, not your
   password — you can revoke it any time from the same screen.

### Supabase project (submissions + jury login)
1. Go to supabase.com → sign in (or create a free account) → **New project**.
2. Name it `laaiff` (or anything), pick a region close to LA, set a database
   password (Supabase will ask — you don't need to share this password with
   me, just don't lose it).
3. Once the project finishes provisioning (~2 min), go to
   **Project Settings → API**.
4. Send me three values from that page:
   - **Project URL** (looks like `https://xxxx.supabase.co`)
   - **anon / public key**
   - **service_role key** (used only for the one-time schema setup — treat
     this one as sensitive, don't post it anywhere public)
5. In the Supabase dashboard, go to **SQL Editor → New query**, paste in the
   contents of `supabase/schema.sql` from this project, and run it. (I can
   walk you through this live, or do it myself if you'd rather share
   temporary access.)

### Sanity project (winners / updates / jury bios dashboard)
1. Go to sanity.io → sign in (or create a free account).
2. Create a new project — any name (e.g. `laaiff`) — and choose the
   **production** dataset when asked (default option).
3. Send me the **Project ID**, visible on sanity.io/manage under the
   project's settings, or in the project's API tab.
4. That's it on your end — the schema (Update, Winner, Jury Member) is
   already written into this codebase and ships with the deploy.

### Domain
Since everything now lives in one app, laaiff.com itself points at Vercel —
no more separate submit.laaiff.com subdomain. You'll need to update
laaiff.com's DNS at wherever the domain is registered. I'll give you the
exact record once the Vercel project exists — a two-minute change in your
registrar's dashboard. (If you want a short overlap period where the old
Squarespace site stays up while we test, we can stage this on a temporary
subdomain first and switch laaiff.com over once you're happy with it.)

## 2. Adding jurors

Jurors don't need passwords — they log in with a magic link sent to their
email. But they can only do that if their email is pre-approved:

1. In Supabase dashboard → **Table Editor → juror_invites**.
2. Click **Insert row** → enter the juror's email → set `is_admin` to
   `true` only for people who should see the full shortlist/aggregate
   scores (e.g. you), `false` for regular jurors.
3. That's it — the first time that person visits `/jury` and requests a
   login link, they're automatically granted access.

## 3. Posting winners, updates, and jury bios

Once Sanity is connected, go to **laaiff.com/studio** and log in with your
Sanity account. Three content types are there:
- **Update / News / Social Post** — anything for the news feed on the
  homepage (title, date, category, body text, image, optional link out to
  Instagram/etc.)
- **Winner** — monthly category winners (film title, category, month,
  still image)
- **Jury Member** — name, title, bio, photo, display order

Every change publishes straight to the live homepage — no redeploy needed,
same as Squarespace's editor worked.

## 4. Local environment variables

Once you send the Supabase and Sanity values, I'll set these both locally
(`.env.local`, not committed to git) and as Environment Variables in the
Vercel project so the live site can reach both services:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_SANITY_PROJECT_ID=...
NEXT_PUBLIC_SANITY_DATASET=production
```

## 5. What happens after that

Once I have the Vercel token, Supabase keys, and Sanity project ID, I deploy
directly via the Vercel CLI from here — no further copy-pasting required on
your end. You'll get a live URL to test on your phone and desktop before we
ever touch laaiff.com's DNS.

## 6. Optional next step: mirroring submissions to Google Sheets

If you still want a familiar spreadsheet view of every submission (some
people just like having one), Supabase can push new rows to a Google Sheet
automatically via a database webhook + Zapier, without changing anything
about how the form itself works. Say the word and I'll set that up too —
it's not required for the jury dashboard to work, since that reads directly
from Supabase.
