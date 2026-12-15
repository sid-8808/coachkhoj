# CoachKhoj

Free, non-profit sports coach directory. Next.js 16 on Vercel, Supabase for the database, auth and photo storage. Every service used has a free tier.

## What's in it

| Area | Pages |
| --- | --- |
| Discovery | `/` home, `/coaches` search, `/{sport}-coaches` and `/{sport}-coaches-in-{city}` SEO pages, `/coach/{slug}` profiles |
| Recognition | `/coach-of-the-day` (daily rotation over opted-in coaches, or an editorial pick), `/nominate` |
| Coaches | `/login` (email magic link, optional Google), `/dashboard` profile editor + photo upload + publish, `/dashboard/enquiries`, `/claim/{token}` |
| Content | `/blog`, `/blog/{slug}` (written in Supabase Studio, Markdown) |
| Trust & legal | `/privacy` (DPDP notice), `/security`, `/terms`, `/content-policy` (correction and removal form), `/about`, `/contact`, `/.well-known/security.txt` |
| Privacy controls | Coach consent ledger (`consent_log`), per-channel contact sharing, `/dashboard/export` data download, full account deletion, enquiry sender declaration, scheduled data purge (`pg_cron`), audit log |
| SEO | `sitemap.xml`, `robots.txt`, canonical URLs, Open Graph images, JSON-LD (Organization, WebSite search, Person, ItemList, FAQ, Article, Breadcrumbs). Sport × city pages are `noindex` until they have 3+ coaches. |

Consent-first: a coach profile is never public until its owner presses **Publish**.

## Go live (about 20 minutes)

### 1. Supabase
1. In your Supabase project, open **SQL Editor** and run the files in `supabase/migrations/` **in order** (`…01_schema`, `…02_functions_rls`, `…03_seed_reference`, `…04_seed_posts`).
   Or with the CLI: `supabase link --project-ref YOUR_REF && supabase db push`.
2. **Authentication → URL Configuration**: Site URL `https://www.coachkhoj.com`; add `https://www.coachkhoj.com/auth/callback` and `http://localhost:3000/auth/callback` to Redirect URLs.
3. **Authentication → Emails → SMTP**: the built-in sender only allows a few emails per hour. Connect free SMTP (e.g. Resend: `smtp.resend.com`, port 465, user `resend`, password = your Resend API key) before launch.
4. Copy **Project URL**, **anon key** and **service_role key** from Settings → API.

### 2. Vercel
1. **Add New → Project → Import** `sid-8808/coachkhoj`. Framework is detected automatically.
2. Add the variables from `.env.example` (Production + Preview). Deploy.
3. **Settings → Domains**: add `www.coachkhoj.com` and `coachkhoj.com` (redirect apex to www). Update DNS at your registrar as Vercel shows.

### 3. After launch
- Submit `https://www.coachkhoj.com/sitemap.xml` in Google Search Console and Bing Webmaster Tools (both free).
- Make yourself an admin: in SQL Editor, `insert into admins (user_id) select id from auth.users where email = 'you@example.com';`

## Running it day to day (Supabase Studio, no code)

| Job | Where |
| --- | --- |
| Verify a coach | `coaches` → set `verified = true` |
| Suspend a profile | `coaches` → set `status = 'suspended'` |
| Write a blog post | `posts` → new row, `status = 'published'`, `published_at = now()` |
| Pick a Coach of the Day | `featured_coaches` → `feature_date`, `coach_id`, optional `story_md`, `approved = true` (otherwise it rotates automatically) |
| Invite a coach to claim a draft | Insert a `coaches` row with `source = 'invited'`, then `insert into coach_claims (coach_id) values ('…') returning token;` and send them `https://www.coachkhoj.com/claim/{token}` |
| Nominations, removal requests, messages | `nominations`, `removal_requests`, `contact_messages` tables |

## Free-tier limits to know
- **Supabase Free** pauses a project after a week with little database activity, has no automatic backups, and allows 2 active projects per owner. Export data regularly (`supabase db dump`).
- **Vercel Hobby** is for non-commercial use only. Keep the site free: no paid listings or ads.
- **Resend Free**: 3,000 emails/month, 100/day.

## Develop
```bash
cp .env.example .env.local   # fill in values
npm install
npm run dev
```
Checks: `npx next typegen && npx tsc --noEmit && npm run lint && npm run build`.
