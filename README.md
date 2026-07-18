# Waypoint — GenAI Engineer journey tracker

A private, invite-only tracker for your GenAI Engineer roadmap: daily logging,
a consistency heatmap, phase-by-phase topic checklists (seeded from your
Priority Guide), YouTube watch-time tracking, notes, file storage, interview
prep logging, a PDF export, and a public read-only link you can share.

Built with React + Vite + Tailwind CSS v4, backed by Supabase (auth,
Postgres, storage).

---

## 1. Create your Supabase project

1. Go to [supabase.com](https://supabase.com) → New project. Free tier is enough.
2. Once it's ready, open **SQL Editor** → New query.
3. Paste the contents of `supabase/schema.sql`, run it.
4. Paste the contents of `supabase/seed.sql`, run it. This loads all 10
   phases and every Master/Moderate/Drop topic from your two guides.

## 2. Create your two accounts (invite-only, no public signup)

This app has no signup page on purpose — only the two of you should have
access.

1. In Supabase, go to **Authentication → Users → Add user**.
2. Create one user for yourself and one for your friend (email + password).
   A `profiles` row is created automatically for each.
3. Optional: after creating a user, go to **Table Editor → profiles** and
   edit `display_name` to whatever you'd like shown in the dashboard.
4. Send your friend their email/password directly — there's no invite email
   flow, keep it simple.

## 3. Create the file storage bucket

`schema.sql` already creates a private `learning-files` bucket and locks it
down so each user can only read/write their own folder. Nothing else to do
here.

## 4. Configure the app

```bash
cp .env.example .env
```

Open `.env` and fill in your project's URL and anon key, both found in
Supabase under **Project Settings → API**:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

The anon key is safe to ship in a frontend app — Row Level Security (already
set up by `schema.sql`) is what actually protects the data.

## 5. Run it

```bash
npm install
npm run dev
```

Open the printed local URL, sign in with one of the two accounts you
created.

## 6. Deploy it (so both of you can use it from your own devices)

Any static host works since this is a Vite SPA. Vercel or Netlify are the
easiest:

- Push this folder to a GitHub repo (private, since it's just for the two of
  you) or drag-and-drop the built `dist/` folder onto Netlify.
- Set the same two environment variables (`VITE_SUPABASE_URL`,
  `VITE_SUPABASE_ANON_KEY`) in the host's dashboard.
- Build command: `npm run build`. Output directory: `dist`.
- **Important:** configure the host to redirect all paths to `index.html`
  (SPA fallback), or `/phase/3` and `/j/your-slug` will 404 on refresh.
  - Vercel: add a `vercel.json` with a rewrite to `/index.html`, or it's
    often automatic for Vite projects.
  - Netlify: add a `public/_redirects` file containing `/* /index.html 200`.

Once deployed, you and your friend each open the same URL on your own
devices and log in with your own account — your data stays separate.

---

## What's in here

- **Dashboard** — today's log (DSA minutes, interview prep minutes, a free-text
  summary, rest-day toggle), a GitHub-style consistency heatmap, and a
  snapshot of your current phase.
- **Phase pages** (`/phase/:id`) — the Master/Moderate/Drop checklist for
  that phase (click a dot to cycle not-started → in-progress → done), plus
  tabs for phase notes, YouTube videos (paste a link, log minutes watched
  manually, mark complete), and file/PDF uploads.
- **Calendar** — month view of your logs; click any day to edit that day's
  numbers or write a journal note for it. Sundays are visually muted, and
  marking a day as a rest day is one click.
- **Interview prep** — log a question, your answer/notes, and a 1–5
  confidence rating.
- **Export & share** — download a PDF snapshot of your whole journey, or
  flip on a public read-only link (`/j/your-slug`) that anyone can view
  without logging in. Daily journal notes are never shown publicly — only
  phase reference notes, progress %, and stats are.

## Notes on the data model

- The curriculum (`phases`, `topics`, `parallel_tracks`) is shared reference
  data, not per-user — it's what `seed.sql` loads once. Your actual progress
  lives in `topic_progress`, keyed by user + topic.
- Row Level Security means every table is locked to `auth.uid() = user_id`
  except: curriculum (readable by everyone) and a few tables that also allow
  public read when `profiles.is_public = true` (for the share link).
- If you ever want to re-seed the curriculum after editing `seed.sql` (say,
  you want to tweak a topic), it's safe to re-run — it wipes and reloads
  only the curriculum tables, never your logs, notes, or progress.

## Extending it later

Some natural next additions if you want to keep building:
- A weekly review prompt that rolls up the past 7 days.
- Automatic YouTube watch-time (via the IFrame Player API) instead of manual
  entry, if manual logging starts to feel like friction.
- Push/email reminders for days with no log entry.
- A second public template (`/j/:slug`) styled as an actual portfolio page,
  if you want to link it on a resume.
