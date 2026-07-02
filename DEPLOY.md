# Deploying Diyar — no terminal required

Two pieces to deploy, in this order:
1. **Backend** (`server/`) on Render — get its URL first.
2. **Frontend** (`app/`) on Vercel — needs the backend URL to talk to it.

Everything below is done by clicking in a browser. No terminal.

---

## 0. Put the code on GitHub

Both Render and Vercel deploy *from a GitHub repository*, so the code needs
to live there first.

1. Go to [github.com](https://github.com) and sign in (or create a free
   account — top right, "Sign up").
2. Click the **+** icon (top right) → **New repository**.
3. Name it `diyar` (or anything), leave it **Public**, don't check any of
   the "Initialize" boxes, click **Create repository**.
4. On the next page, click **uploading an existing file**.
5. Open the unzipped `diyar` folder on your computer in Finder, select the
   `app` and `server` folders together, and **drag them into the browser
   window** onto the upload area.
6. Wait for the upload to finish, scroll down, click **Commit changes**.

You now have a GitHub repo with `app/` and `server/` in it.

---

## 1. Deploy the backend (Render)

1. Go to [render.com](https://render.com) → sign up / sign in (use "Sign in
   with GitHub" — one click, no password to remember).
2. Click **New +** → **Web Service**.
3. Choose **Build and deploy from a Git repository**, connect your GitHub
   account if asked, and select the `diyar` repo.
4. Fill in:
   - **Root Directory**: `server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
5. Under **Environment Variables**, add:
   | Key | Value |
   |---|---|
   | `ADMIN_USER` | pick a username, e.g. `admin` |
   | `ADMIN_PASSWORD` | pick a real password (not the default) |
   | `CORS_ORIGIN` | `*` (we'll tighten this in step 3) |
6. Click **Create Web Service**. Wait ~2–3 minutes for the first build.
7. When it's live, copy the URL at the top of the page — looks like
   `https://diyar-api-xxxx.onrender.com`. **Save this**, you need it next.

⚠️ Render's free plan has no persistent disk — the database resets if the
service redeploys or goes to sleep from inactivity and restarts. Fine for a
preview/demo; add a paid persistent disk before real use (see
`server/README.md`).

---

## 2. Deploy the frontend (Vercel)

1. Go to [vercel.com](https://vercel.com) → sign up / sign in with GitHub.
2. Click **Add New...** → **Project**.
3. Select your `diyar` repo → **Import**.
4. Set:
   - **Root Directory**: `app` (click "Edit" next to Root Directory to set this)
   - Framework Preset: Vercel should auto-detect **Vite**.
5. Open **Environment Variables** and add:
   | Key | Value |
   |---|---|
   | `VITE_API_URL` | the Render URL from step 1.7, e.g. `https://diyar-api-xxxx.onrender.com` |
6. Click **Deploy**. Wait ~1 minute.
7. When done, copy the live URL — looks like `https://diyar-xxxx.vercel.app`.

---

## 3. Connect them (CORS)

Go back to **Render** → your `diyar-api` service → **Environment** → edit
`CORS_ORIGIN` → set it to your Vercel URL from step 2.7 (e.g.
`https://diyar-xxxx.vercel.app`), save. Render will redeploy automatically
(~1 minute).

---

## 4. Test it

- **Customer app**: open your Vercel URL on your phone (or desktop browser).
  On iPhone: open it in **Safari**, tap the Share icon, tap **Add to Home
  Screen** — it now behaves like an installed app.
- **Admin inbox**: open `<your Render URL>/admin/chats`, log in with the
  `ADMIN_USER` / `ADMIN_PASSWORD` you set in step 1.5.

Full walkthrough: create a request in the customer app → it appears in
`/admin/chats` → assign it to a supplier → chat opens on both sides → send
a quotation from the admin panel → approve + pay (simulated) in the
customer app → mark ready for delivery in admin → pay final + enter the
delivery code shown on screen → rate → open a warranty request.
