# Deploy AI at Work (Global Edition) to Vercel & Connect to Whop

This folder (`global-edition-app/`) is a self-contained static Vercel project ready for 1-click deployment and Whop delivery — no ZIP downloads required for buyers.

## What's Pre-Configured
- `vercel.json`:
  - **Search-engine protection:** `X-Robots-Tag: noindex, nofollow, noarchive, nosnippet` so Google/Bing never index your paid ebook.
  - **Whop iframe allowlist:** `Content-Security-Policy: frame-ancestors 'self' https://whop.com https://*.whop.com` so it embeds cleanly inside Whop's **Website Embed** app while blocking random third-party embeds.
  - **Fast static caching & clean downloads:** Immutable cache for fonts/CSS/images and `Content-Disposition: attachment` for `.xlsx`, `.docx`, and `.zip` practice files.
- `robots.txt`: Blocks all search crawlers (`Disallow: /`).

---

## Step 1 — Deploy to Vercel (Choose Either Method)

### Option A: One-Command CLI Deploy (Fastest)
```bash
cd /Users/kavishanwee/Documents/Ebook/global-edition-app
npx vercel --prod
```
- Follow the prompts (sign in to Vercel → Accept default settings → **No** to overriding build settings).
- Vercel will return your live URL, e.g. `https://ai-at-work-playbook.vercel.app`.
- *(Optional)* Add a custom subdomain in Vercel Project Settings → Domains (e.g., `read.aiatworkplaybook.com`).

### Option B: Deploy via Private GitHub Repo
1. Push `global-edition-app/` to a **private** GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new) and import that repo.
3. Set **Framework Preset** to **Other** (leave Build Command & Output Directory empty) and click **Deploy**.

---

## Step 2 — Link It Inside Your Whop Product

In your **Whop Dashboard → Your Product → Apps**:

1. **Interactive Web Playbook (choose one or both):**
   - **Embedded inside Whop:** Add the **Website Embed** app → paste `https://your-domain.vercel.app/pages/page-001.html`.
   - **Full-Screen Reader (recommended alongside embed):** Add a **Content** or **Links** card titled *"Open Interactive Playbook (Full Screen)"* pointing to `https://your-domain.vercel.app`. Full-screen mode gives buyers maximum room for the A4 studio layout and the most reliable progress saving in Safari.
2. **Printable 120-Page PDF (optional bonus tab):**
   - Add Whop's **Files** app and upload `AI_at_Work_Practical_Playbook_Global_120_Pages.pdf` + `downloads/AI_at_Work_Complete_Practice_Pack.zip` for buyers who also want offline copies.

---

## Ready to Lock Down Link-Sharing Later?
Whenever you want to prevent buyers from sharing the raw Vercel URL with non-buyers, you can upgrade this project to a Next.js wrapper with **Sign in with Whop (OAuth)** + Whop Product Access verification (`whop.products.checkAccess`) so only active Whop buyers can open `/pages/*` and `/downloads/*`.
