# Setting up your website (no coding needed)

This guide gets your portfolio online, with your own editor at `yourwebsite.com/admin`.
Set aside about **45 minutes**. Do the steps in order. You only do this once.

You will create four free accounts:

| Service | What it does for you | Cost |
|---|---|---|
| **GitHub** | Safely stores your website's files (think: Google Drive for websites) | Free |
| **Vercel** | Puts your website on the internet | Free (Hobby plan) |
| **Tina Cloud** | Gives you the `/admin` editor and your login | Free plan |
| **Formspree** *(optional)* | Delivers contact form messages to your email | Free plan |

> **How it all works:** when you click **Save** in your editor, Tina saves your change to GitHub.
> Vercel notices the change and updates your live website automatically, usually within 1–2 minutes.

> **Note on Vercel's free plan:** it's meant for personal, non-commercial sites. A personal portfolio usually fits; if Vercel ever asks you to upgrade, their Pro plan is the paid option.

---

## Part 1: Put the project on GitHub

GitHub stores your website's files. The easiest way to upload them is the free **GitHub Desktop** app.

1. Go to **https://github.com/signup** and create a free account. Remember your username.
2. Download **GitHub Desktop** from **https://desktop.github.com**, install it, and sign in with your new GitHub account.
3. In GitHub Desktop, click **File → Add local repository…**.
4. Click **Choose…** and select the website folder (the folder called `ugc-portfolio` that contains this SETUP.md file). Click **Add repository**.
   - If it says *"This directory does not appear to be a Git repository"*, click the blue **create a repository** link, then **Create repository**.
5. Click the blue **Publish repository** button at the top.
   - **Name:** `ugc-portfolio` (or anything you like)
   - **Keep this code private:** ticked is fine. Your website will still be public; only the files are private.
   - Click **Publish repository**.
6. ✅ Check: go to **https://github.com/YOUR-USERNAME/ugc-portfolio**. You should see your files, including `SETUP.md`.

---

## Part 2: Put your website online with Vercel

1. Go to **https://vercel.com/signup** and choose **Continue with GitHub**. Choose the **Hobby** (free) plan if asked.
2. On your Vercel dashboard, click **Add New… → Project**.
3. You'll see a list of your GitHub projects. Next to **ugc-portfolio**, click **Import**.
   - Don't see it? Click **Adjust GitHub App Permissions**, allow access to the `ugc-portfolio` repository, and come back.
4. On the next screen, **don't change anything**. Vercel recognises it as a Next.js site. Click **Deploy**.
5. Wait 2–3 minutes. When you see the confetti, click **Continue to Dashboard**.
6. Under **Domains** you'll see an address like `ugc-portfolio-abc123.vercel.app`. Click it: **your website is live!** 🎉
7. Write that address down. You'll need it in Part 3.

> At this point the website works, but the `/admin` editor doesn't yet. That's what Parts 3 and 4 fix.

---

## Part 3: Create your Tina Cloud account (your editor login)

1. Go to **https://app.tina.io** and click **Sign up**. Use **Continue with GitHub** (easiest).
2. Click **Create Project** (or **+ New Project**).
3. Choose **Import your site** / **Custom site**. When it asks for GitHub access, allow access to your `ugc-portfolio` repository.
4. Pick the **ugc-portfolio** repository from the list.
5. **Site URL:** paste your Vercel address from Part 2 (for example `https://ugc-portfolio-abc123.vercel.app`). Also add `http://localhost:3000` if it lets you add more than one (it's for testing on your own computer and does no harm).
6. **Branch:** `main`.
7. Finish creating the project. You'll land on the project's **Overview** page.
8. Find and copy your **Client ID**, a long code like `a1b2c3d4-…`. Paste it into a notes app for a moment.
9. Click the **Tokens** tab. There's usually a token already made; if not, click **New Token** and create a **Content (Read-only)** token for the `main` branch. Copy the token value into your notes too.
10. Wait until the project status says it has finished **indexing** (a green tick). This can take a minute or two.

---

## Part 4: Connect Tina to your Vercel website

1. Go back to **https://vercel.com** → open your **ugc-portfolio** project.
2. Click **Settings** (top menu) → **Environment Variables** (left menu).
3. Add the first one:
   - **Key:** `NEXT_PUBLIC_TINA_CLIENT_ID`
   - **Value:** paste your **Client ID**
   - Leave all environments ticked. Click **Save**.
4. Add the second one:
   - **Key:** `TINA_TOKEN`
   - **Value:** paste your **Token**
   - Click **Save**.
5. Now rebuild the site so it picks up these keys: click **Deployments** (top menu) → on the top row click the **⋯** button → **Redeploy** → **Redeploy**.
6. Wait 2–3 minutes for it to finish.
7. ✅ Check: open `https://YOUR-VERCEL-ADDRESS/admin`. You should see a **Log in** button. Log in with your Tina account, and your website opens inside the editor. 🎉

**Now read `EDITING-GUIDE.md`** to learn how to change everything.

> **Inviting someone else to edit** (for example a manager): in **app.tina.io** → your project → **Collaborators** → **Invite**.

---

## Part 5: Connect your own domain (e.g. `yourname.com`)

You need to own a domain first. You can buy one from **Namecheap**, **Porkbun**, **GoDaddy**, **Squarespace Domains** or directly in Vercel (**Domains → Buy**). That last option is the simplest, because Vercel then sets everything up for you.

**If you bought the domain somewhere else:**

1. In Vercel, open your project → **Settings** → **Domains**.
2. Type your domain (e.g. `yourname.com`) and click **Add**. If asked, choose the recommended option (it adds both `yourname.com` and `www.yourname.com`).
3. Vercel now shows an **"Invalid Configuration"** warning with the exact records to add. They look roughly like:

   | Type | Name / Host | Value |
   |---|---|---|
   | `A` | `@` | `76.76.21.21` |
   | `CNAME` | `www` | `cname.vercel-dns.com` |

   **Always copy the values Vercel shows you**, because they can change.
4. In a new tab, log in to where you bought the domain. Find **DNS settings** (sometimes called "Manage DNS" or "Advanced DNS").
5. Delete any existing `A` record for `@` and any `CNAME` for `www` that point elsewhere (e.g. "parking page"). Then add the two records from step 3 exactly as shown.
6. Wait. It usually takes 5–30 minutes, occasionally up to 24 hours. The warning in Vercel turns into a green tick when it works. Vercel adds the padlock (https) for you automatically.
7. **Two small updates once your domain works:**
   - In **app.tina.io** → your project → **Configuration** → **Site URLs**: add `https://yourname.com`.
   - In your editor at `/admin` → **Google & link previews (SEO)** → **Your website address**: change it to `https://yourname.com` and click **Save**. This makes link previews (Instagram, WhatsApp, email) show your picture.

---

## Part 6 (optional, recommended): Make the contact form email you

Without this step, the form still works: it opens the visitor's own email app with their message filled in. With Formspree, messages go straight to your inbox instead, and that's smoother for brands.

1. Go to **https://formspree.io** and sign up (free) with the email you want messages sent to.
2. Click **+ New Form**, name it "Website enquiries", and create it.
3. You'll see a link like `https://formspree.io/f/xyzabcde`. Copy only the last part (`xyzabcde`).
4. In your editor at `/admin` → **8 · Contact & socials** → paste it into **Formspree form ID** → **Save**.
5. Wait 1–2 minutes, then send yourself a test message from your live site. The first time, Formspree emails you asking to confirm. Click the link in that email.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `/admin` shows an error about "Client ID" or keeps loading | Re-check Part 4: the key names must be typed **exactly** (`NEXT_PUBLIC_TINA_CLIENT_ID`, `TINA_TOKEN`), then **Redeploy**. |
| I saved in the editor but the site didn't change | Wait 2 minutes and refresh. In Vercel → **Deployments** you can watch the update build. If a deployment shows **Error**, click it and read the last red lines; usually it's a key typo (Part 4). |
| "Not authorised" when logging in to `/admin` | Make sure the **Site URL** in Tina Cloud matches the address you're on (Part 3, step 5 and Part 5, step 7). |
| Tina says the branch isn't indexed | In app.tina.io → your project → **Configuration**, click **Refresh Webhooks** / re-index, and confirm the branch is `main`. |

---

## For a developer helping you (optional)

```bash
npm install
npm run dev      # site at http://localhost:3000, editor at http://localhost:3000/admin (local mode, no login)
npm run build    # production build; uses Tina Cloud if the env vars are set, otherwise local content
```

All content lives in `content/site/home.json`; uploads live in `public/uploads/`. The editing schema is in `tina/config.ts`.
