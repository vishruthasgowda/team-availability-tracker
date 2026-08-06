# Team Availability Tracker

A live dashboard where team members toggle their status (Available / Busy / Away)
and everyone watching the board sees the change instantly. No page refresh needed.

**How it satisfies the task:**
- **Database schema** → a `team_members` table in Supabase (hosted Postgres)
- **REST endpoints to update status** → Supabase auto-generates a full REST API for the table (no server code needed)
- **Responsive dashboard with visual status indicators** → `index.html` / `style.css`
- **Live auto-refresh / WebSocket updates** → Supabase Realtime (WebSocket) pushes every change to all open dashboards

You do **not** need to write any code. Just follow the steps below in order.
Total time: about 10–15 minutes.

---

## Step 1 — Create your database (Supabase)

1. Go to https://supabase.com and click **Start your project** → sign up (free, no credit card).
2. Click **New project**. Give it any name (e.g. `team-tracker`), set a database password (save it somewhere), pick any region, click **Create new project**. Wait ~1 minute while it spins up.
3. In the left sidebar, click the **SQL Editor** icon → **New query**.
4. Open the `schema.sql` file included in this project, copy its entire contents, paste into the SQL editor, and click **Run**.
   - This creates the table, sets permissions, turns on realtime sync, and adds 3 sample teammates.
5. In the left sidebar, click **Project Settings** (gear icon) → **API**.
6. You'll see two values you need:
   - **Project URL** — looks like `https://abcdefgh.supabase.co`
   - **Project API keys → `anon` `public`** — a long string starting with `eyJ...`

Keep this tab open — you'll paste these into `config.js` next.

---

## Step 2 — Connect the dashboard to your database

1. Open `config.js` in this project.
2. Replace the two placeholder values with the ones from Step 1:

```js
const SUPABASE_URL = "https://abcdefgh.supabase.co";
const SUPABASE_ANON_KEY = "eyJ...your-long-key...";
```

3. Save the file.

---

## Step 3 — Put the project on GitHub

1. Go to https://github.com and create a free account if you don't have one.
2. Click the **+** icon (top right) → **New repository**. Name it `team-availability-tracker`, keep it **Public**, click **Create repository**.
3. On the next page, click **uploading an existing file**.
4. Drag in every file from this project folder: `index.html`, `style.css`, `script.js`, `config.js`, `schema.sql`, `README.md`, `netlify.toml`.
5. Scroll down, click **Commit changes**.

Your code is now on GitHub — this is your **"GitHub Code Repository"** submission proof.

---

## Step 4 — Deploy to Netlify

1. Go to https://netlify.com and sign up (you can sign up directly with your GitHub account — easiest option).
2. Click **Add new site** → **Import an existing project**.
3. Choose **GitHub**, authorize Netlify, and select your `team-availability-tracker` repo.
4. Leave the build settings empty (this site has no build step) and click **Deploy site**.
5. After ~30 seconds, Netlify gives you a live URL like `https://random-name-123.netlify.app`.
   - Optional: click **Site settings → Change site name** to pick a nicer URL.

This URL is your **"Deployed App URL"** submission proof.

---

## Step 5 — Try it out

Open your Netlify URL in two browser tabs (or on your phone and laptop) side by side.
Click a status on one — watch it update on the other instantly. That's the
live/WebSocket sync working.

Use the **"Add a name to the board…"** field to add real teammates, and the
**✕** button on a nameplate to remove someone.

---

## How it works, in plain terms

- `index.html` / `style.css` — the dashboard you see and click on.
- `script.js` — asks Supabase for the current list of teammates, listens for
  live changes, and sends updates when you click a status or add/remove someone.
- `config.js` — the two values that tell your dashboard which Supabase project
  to talk to.
- `schema.sql` — the one-time setup script that creates your database table.
- Supabase automatically turns that table into REST endpoints
  (e.g. it can `GET`, `POST`, `PATCH`, `DELETE` rows) and a realtime
  WebSocket feed — that's the "backend" for this project, with zero backend
  code for you to write or host.

## If something doesn't work

- **Banner says "Supabase isn't configured yet"** → you skipped Step 2, or a
  quote mark got deleted when pasting into `config.js`.
- **Board loads but nothing appears** → double check you ran `schema.sql` in
  the Supabase SQL Editor (Step 1.4).
- **Changes don't sync between tabs** → confirm the `alter publication
  supabase_realtime add table team_members;` line in `schema.sql` actually ran
  without an error.
