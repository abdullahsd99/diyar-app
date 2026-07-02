# Diyar — project structure & GitHub upload guide

## 1. Full project folder tree

```
diyar/
├── app/                          ← FRONTEND (deploy to Vercel)
│   ├── public/
│   │   ├── icons/
│   │   │   ├── apple-touch-icon.png
│   │   │   ├── icon-192.png
│   │   │   ├── icon-512.png
│   │   │   └── maskable-512.png
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── scripts/
│   │   └── gen-icons.mjs
│   ├── src/
│   │   ├── components/
│   │   │   ├── BottomNav.tsx
│   │   │   └── ScreenHeader.tsx
│   │   ├── screens/
│   │   │   ├── AccountScreen.tsx
│   │   │   ├── ChatScreen.tsx
│   │   │   ├── CreateRequestScreen.tsx
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── MyRequestsScreen.tsx
│   │   │   ├── PaymentScreen.tsx
│   │   │   ├── PortfolioScreen.tsx
│   │   │   ├── QuotationScreen.tsx
│   │   │   ├── RatingScreen.tsx
│   │   │   ├── RegionScreen.tsx
│   │   │   ├── SubcategoryScreen.tsx
│   │   │   ├── TrackingScreen.tsx
│   │   │   ├── WaitingScreen.tsx
│   │   │   └── WarrantyScreen.tsx
│   │   ├── App.tsx
│   │   ├── api.ts
│   │   ├── data.ts
│   │   ├── index.css
│   │   ├── main.tsx
│   │   ├── theme.ts
│   │   ├── types.ts
│   │   └── useDiyarApp.ts
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── README.md
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── tsconfig.app.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
│
├── server/                       ← BACKEND (deploy to Render)
│   ├── src/
│   │   ├── db/
│   │   │   ├── catalog.ts
│   │   │   ├── index.ts
│   │   │   ├── messages.ts
│   │   │   ├── requests.ts
│   │   │   ├── schema.sql
│   │   │   ├── seed.ts
│   │   │   └── suppliers.ts
│   │   ├── lib/
│   │   │   ├── auth.ts
│   │   │   ├── contactFilter.ts
│   │   │   ├── ids.ts
│   │   │   ├── statuses.ts
│   │   │   └── views.ts
│   │   ├── public/
│   │   │   └── admin.html        ← the /admin/chats page
│   │   ├── routes/
│   │   │   ├── admin.ts
│   │   │   └── requests.ts
│   │   └── index.ts
│   ├── .gitignore
│   ├── .node-version
│   ├── README.md
│   ├── package-lock.json
│   ├── package.json
│   ├── render.yaml
│   └── tsconfig.json
│
├── DEPLOY.md                     ← step-by-step deploy guide
└── README.md
```

Everything shown above is already inside the zip I sent you. It's small
(~160 KB, 64 files) — well under any GitHub upload limit.

---

## 2. Which folders must be uploaded to GitHub

Upload **both** of these, together, in one upload:

- `app/`   (the whole folder, all subfolders included)
- `server/` (the whole folder, all subfolders included)

Optional but nice to have: `DEPLOY.md` and `README.md` at the top level
(not required for deployment to work, just documentation).

---

## 3. Which files must NOT be uploaded

You won't find these in the zip (I already removed them), but if you ever
regenerate the project yourself, **never upload**:

| Folder/file | Why |
|---|---|
| `node_modules/` (inside `app/` or `server/`) | Thousands of files, auto-installed by `npm install` on the hosting platform — never upload manually |
| `dist/` (inside `app/` or `server/`) | Build output, regenerated automatically during deployment |
| `server/data/*.sqlite*` | The database file — starts empty/fresh, gets created automatically on first run |
| Any `.env` file | If you ever create one locally for secrets — never commit real passwords to GitHub |

If you drag the folders from the unzipped project on your computer, none
of these exist yet, so there's nothing to accidentally include.

---

## 4. Frontend folder location

`app/` — this is the **Root Directory** you type into Vercel when you
import the repo.

## 5. Backend folder location

`server/` — this is the **Root Directory** you type into Render when you
import the repo.

---

## 6. Environment variables needed

| Platform | Variable | Value |
|---|---|---|
| Render (backend) | `ADMIN_USER` | your choice, e.g. `admin` |
| Render (backend) | `ADMIN_PASSWORD` | a real password you pick — don't leave this unset |
| Render (backend) | `CORS_ORIGIN` | `*` at first, then your Vercel URL once you have it |
| Vercel (frontend) | `VITE_API_URL` | your Render backend URL, e.g. `https://diyar-api-xxxx.onrender.com` |

---

## 7. Checklist — confirm the GitHub upload is correct

After uploading and committing, open your repo on github.com and check:

- [ ] There is a folder named **`app`** at the top level of the repo
- [ ] There is a folder named **`server`** at the top level of the repo
- [ ] Clicking into `app` shows a `src` folder and a `package.json` file
- [ ] Clicking into `server` shows a `src` folder and a `package.json` file
- [ ] Clicking into `app/src` shows `App.tsx`, `api.ts`, `screens/`, etc.
- [ ] Clicking into `server/src` shows `index.ts`, `db/`, `routes/`, etc.
- [ ] There is **no** `node_modules` folder anywhere in the repo
- [ ] `server/src/db/schema.sql` exists (this is easy to miss if the upload
      was partial — the backend won't start without it)
- [ ] `server/src/public/admin.html` exists (the admin inbox page)

If any box fails, the upload was incomplete — delete the repo contents and
re-drag the `app` and `server` folders again (make sure you drag the
folders themselves, not just the files inside them).

---

## 8. Deployment steps after uploading to GitHub

Full detail with exact field names is in `DEPLOY.md`. Short version:

1. **Render** → New → Web Service → connect your repo → Root Directory
   `server` → Build `npm install && npm run build` → Start `npm start` →
   add the 3 backend env vars from section 6 → Create → copy the live URL.
2. **Vercel** → Add New → Project → same repo → Root Directory `app` →
   add `VITE_API_URL` = the Render URL from step 1 → Deploy → copy the
   live URL.
3. Back in **Render** → Environment → set `CORS_ORIGIN` to the Vercel URL
   from step 2 → save (auto-redeploys).
4. Test: open the Vercel URL (customer app) and `<render-url>/admin/chats`
   (admin inbox, login with the `ADMIN_USER`/`ADMIN_PASSWORD` you set).
