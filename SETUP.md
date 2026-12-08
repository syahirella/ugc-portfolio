# Setting up your website (no coding needed)

This guide gets your portfolio online, with your own editor at `yourwebsite.com/admin`.
Set aside about **45 minutes**. Do the steps in order. You only do this once.

You will create these free accounts:

| Service | What it does for you | Cost |
|---|---|---|
| **GitHub** | Safely stores your website's files (think: Google Drive for websites) | Free |
| **Vercel** | Puts your website on the internet | Free (Hobby plan) |
| **Keystatic Cloud** | Gives you the `/admin` editor and your login | Free plan for small teams |
| **Formspree** *(optional)* | Delivers contact form messages to your email | Free plan |

> **How it all works:** when you click **Save** in your editor, Keystatic saves your change to GitHub.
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

> At this point the website works, but the `/admin` editor can't log in yet. That's what Parts 3 and 4 fix.

---

## Part 3: Create your Keystatic Cloud account (your editor login)

Keystatic Cloud handles logging in to your editor. It connects to GitHub the same way Vercel did in Part 2: a normal GitHub page where you click **Install**, with no pop-ups.

1. Go to **https://keystatic.cloud** and sign in with **GitHub**.
2. If it asks you to create a **team**, give it a short name, e.g. `syahirella`.
3. Create a new **project** and give it a short name, e.g. `ugc-portfolio`.
4. When it asks you to connect a GitHub repository, click the button to connect or install. A GitHub page opens:
   - Choose **Only select repositories**, pick **ugc-portfolio**, and click **Install**.
5. Back on Keystatic Cloud, select **ugc-portfolio** as the project's repository if it asks.
6. If it asks for your site's address, paste your Vercel address from Part 2.
7. Find your **project name**. It's written as `team-name/project-name`, e.g. `syahirella/ugc-portfolio`. You'll usually see it on the project page or in its setup instructions. Copy it into your notes.

> The project name is **not** a password, so it's safe to share.

---

## Part 4: Connect Keystatic to your Vercel website

> **Already done for this site:** the project name `syahirella/ugc-portfolio` is built into the website's settings, so you can skip steps 1–5 below and go straight to step 6. Only follow steps 1–5 if you ever create a different Keystatic Cloud project.

1. Go back to **https://vercel.com** → open your **ugc-portfolio** project.
2. Click **Settings** (top menu) → **Environment Variables** (left menu).
3. Add one variable:
   - **Key:** `NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT`
   - **Value:** your project name from Part 3, e.g. `syahirella/ugc-portfolio`
   - Leave all environments ticked. Click **Save**.
4. Rebuild the site so it picks this up: click **Deployments** (top menu) → on the top row click the **⋯** button → **Redeploy** → **Redeploy**.
5. Wait 2–3 minutes for it to finish.
6. ✅ Check: open `https://YOUR-VERCEL-ADDRESS/admin`. You should see **Log in with Keystatic Cloud**. Click it and approve, and your editor opens. 🎉

**Now read `EDITING-GUIDE.md`** to learn how to change everything.

> **Inviting someone else to edit** (for example a manager): in **keystatic.cloud** → your team → invite them by email. They'll also need access to the GitHub repository.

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
7. **One small update once your domain works:** in your editor at `/admin` → **Google & link previews (SEO)** → **Your website address**: change it to `https://yourname.com` and click **Save**. This makes link previews (Instagram, WhatsApp, email) show your picture.
   - If Keystatic Cloud asked for your site's address in Part 3, add your new domain there too.

---

## Part 6 (optional, recommended): Make the contact form email you

Without this step, the form still works: it opens the visitor's own email app with their message filled in. With Formspree, messages go straight to your inbox instead, and that's smoother for brands.

1. Go to **https://formspree.io** and sign up (free) with the email you want messages sent to.
2. Click **+ New Form**, name it "Website enquiries", and create it.
3. You'll see a link like `https://formspree.io/f/xyzabcde`. Copy only the last part (`xyzabcde`).
4. In your editor at `/admin` → **8 · Contact & socials** → paste it into **Formspree form ID** → **Save** (top right).
5. Wait 1–2 minutes, then send yourself a test message from your live site. The first time, Formspree emails you asking to confirm. Click the link in that email.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `/admin` shows "Log in" but nothing about Keystatic Cloud, or offers to edit local files | The variable from Part 4 is missing or misspelled. It must be exactly `NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT`, with the value `team-name/project-name`. Then **Redeploy**. |
| After logging in, it says it can't find or access the repository | In keystatic.cloud, check the project is connected to **ugc-portfolio**. On GitHub, go to **Settings → Applications → Installed GitHub Apps → Keystatic → Configure** and make sure **ugc-portfolio** is selected. |
| I saved in the editor but the site didn't change | Wait 2 minutes and refresh. In Vercel → **Deployments** you can watch the update build. If a deployment shows **Error**, click it, copy the last red lines and send them to whoever helps you. |
| A pop-up or login is blocked | Allow pop-ups for your own site and for keystatic.cloud. A work-managed browser can block logins, so use a personal browser if one misbehaves. |

---

## For a developer helping you (optional)

```bash
npm install
npm run dev      # site at http://localhost:3000, editor at http://localhost:3000/keystatic (edits local files, no login)
npm run build    # production build
```

Content lives in `content/site/*.json` (one file per section); uploads live in `public/uploads/`. The editor schema is in `keystatic.config.tsx`. With `NEXT_PUBLIC_KEYSTATIC_CLOUD_PROJECT` set, production builds use Keystatic Cloud storage; otherwise the editor uses local files.
