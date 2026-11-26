# Grow Together — Agency Website

A fast, mobile-friendly, one-page website for **Grow Together Digital Marketing Agency**, ready to host free on **GitHub Pages**.

Every time a customer fills the contact form, you get:

- 📧 **An email** to growtogether2163@gmail.com with all the details and Call / WhatsApp / Email buttons
- 💬 **A WhatsApp message** on +91 70165 92217
- 📊 **A new row** in a Google Sheet, so you have a list of every lead
- ✉️ An automatic **"thank you" email** to the customer

After the customer clicks **Send My Enquiry**, they go to the **Thank You page** (`thank-you.html`). They do not go to WhatsApp.

Until you finish Step 2, the form uses a backup and still **emails you every enquiry** through the free FormSubmit service. The **first time** someone submits the form, FormSubmit sends an activation email to growtogether2163@gmail.com. Click **Activate** once, and every enquiry after that arrives by email. (Enquiries sent before you activate are not delivered, so send yourself a test first.) WhatsApp alerts start after Step 2.

---

## Folder structure

```
index.html                  ← Home page
about.html                  ← About Us
services.html               ← All 6 services in detail
website-development.html    ← Service page: Website Development
social-media-management.html← Service page: Social Media Management
paid-advertising.html       ← Service page: Paid Advertising (Meta + Google)
whatsapp-marketing.html     ← Service page: WhatsApp Marketing
graphic-design-video.html   ← Service page: Graphic Design & Video
seo-tracking.html           ← Service page: SEO & Tracking
portfolio.html              ← Portfolio with filters + click-to-enlarge
plans.html                  ← Growth plans + FAQs
contact.html                ← Contact details, form and map
thank-you.html              ← Shown after the form is submitted
404.html                    ← "Page not found" page
assets/css/style.css        ← design and colours
assets/js/config.js         ← ⭐ the only file you need to edit (form URL, map)
assets/js/main.js           ← menu, animations, form, portfolio, reviews
assets/js/portfolio-data.js ← ⭐ add your portfolio projects here
assets/js/reviews-data.js   ← ⭐ paste your real client reviews here
assets/img/illustrations/   ← service illustrations (SVG)
assets/img/portfolio/       ← portfolio images
assets/img/                 ← logo, favicon, share image
backend/google-apps-script.gs  ← paste this into Google Apps Script (Step 2)
robots.txt, sitemap.xml     ← for Google search
```

---

## Step 1 — Put the website on GitHub (about 10 minutes)

1. Sign in at **github.com** (or create a free account).
2. Click **+ → New repository**. Name it `growtogether-website`, set it to **Public**, and click **Create repository**.
3. On the new repo page, click **"uploading an existing file"**. Drag in **everything inside this folder**: all 14 `.html` pages plus `assets`, `backend`, `README.md`, `robots.txt`, `sitemap.xml` and `.nojekyll`. Then click **Commit changes**.
   - Tip: on Mac, press `Cmd + Shift + .` to see the hidden `.nojekyll` file.
4. Go to **Settings → Pages**. Under *Build and deployment*, choose **Source: Deploy from a branch**, **Branch: main**, **/(root)**, then click **Save**.
5. Wait 1–2 minutes. Your site will be live at `https://YOUR-USERNAME.github.io/growtogether-website/`.

---

## Step 2 — Turn on email + WhatsApp alerts (about 15 minutes)

### 2a. Get your free WhatsApp key (CallMeBot)
1. Open **https://www.callmebot.com/blog/free-api-whatsapp-messages/** and save the **bot's phone number** shown there to your phone contacts. The number can change, so always copy it from that page.
2. From **your** WhatsApp (+91 70165 92217), send the bot this exact message:
   `I allow callmebot to send me messages`
3. Within a couple of minutes you'll get a reply with your **APIKEY**, for example `123456`. Keep it.

### 2b. Create the Google Sheet + script
1. Sign in to Google with **growtogether2163@gmail.com** and open **sheets.new** to create a sheet. Name it **"Website Leads"**.
2. In the sheet, click **Extensions → Apps Script**.
3. Delete the code that's there and paste in everything from `backend/google-apps-script.gs`.
4. At the top, replace `PASTE_YOUR_CALLMEBOT_KEY` with your APIKEY from 2a. Click 💾 **Save**.
   > ⚠️ Put your real key **only** in Google Apps Script, not in the GitHub copy. Anyone can see a public repo.
5. In the function dropdown at the top, choose **`testSetup`** and click **▶ Run**.
   Google will ask for permission: click **Review permissions → your account → Advanced → Go to project (unsafe) → Allow**. This is normal for your own script.
   ✅ You should get a test email, a WhatsApp message and a new row in the "Leads" tab.
6. Click **Deploy → New deployment** → ⚙️ **Select type → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy** and **copy the Web app URL**. It ends in `/exec`.

### 2c. Connect the website to the script
1. On GitHub, open `assets/js/config.js` and click ✏️ **Edit**.
2. Paste your URL between the quotes:
   ```js
   FORM_ENDPOINT: "https://script.google.com/macros/s/AKfycb.../exec",
   ```
3. Click **Commit changes**. After about a minute, submit the form on your live site to test it. 🎉

> If you change the script later, use **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**. This keeps the same URL.

---

## Step 3 — Show your exact location on the map (2 minutes)

The map on the Contact page searches for "Grow Together Digital Marketing Agency, Nikol". To pin your exact Google Business location instead:

1. Open your Google Business link (https://share.google/zN4gob9Oo5dnwWEEr) in **Google Maps** on a computer.
2. Click **Share → Embed a map → Copy HTML**.
3. From the copied code, take only the link inside `src="..."`. It starts with `https://www.google.com/maps/embed?pb=...`.
4. Paste it into `assets/js/config.js` → `MAP_EMBED_URL: "..."` and commit.

The **Get Directions** buttons already open your Google Business profile.

---

## Step 4 — Use your own domain www.growtogethers.com (optional)

1. GitHub → repo **Settings → Pages → Custom domain** → enter `www.growtogethers.com` → **Save**.
2. At your domain provider (GoDaddy, Hostinger, etc.), add these DNS records:

   | Type  | Name | Value |
   |-------|------|-------|
   | CNAME | www  | `YOUR-USERNAME.github.io` |
   | A     | @    | 185.199.108.153 |
   | A     | @    | 185.199.109.153 |
   | A     | @    | 185.199.110.153 |
   | A     | @    | 185.199.111.153 |

3. Wait for DNS to update. This can take up to 24 hours. Then tick **Enforce HTTPS** in Settings → Pages.

---

## Add portfolio projects

1. Upload the project images to `assets/img/portfolio/`. On GitHub, open that folder and click **Add file → Upload files**. JPG files about 1400 px wide work best.
2. Open `assets/js/portfolio-data.js`, click ✏️ **Edit**, copy the example block at the bottom and fill it in. New projects appear on the Portfolio page and the Home page automatically.
3. Only show client work you have permission to share.

## Add client reviews

1. Copy **real** reviews from your Google Business Profile, or from clients who agree to be quoted.
2. Open `assets/js/reviews-data.js`, remove the `//` from the example and paste in the name, business, star rating and review text. Copy one block per review.
3. While the list is empty, the site shows a "Review Us on Google" card. Send that link to happy clients to collect your first reviews.

> Don't publish made-up reviews. Google and India's consumer-protection rules on online reviews treat fake testimonials as misleading.

## Easy edits

| What | Where |
|------|-------|
| Social media links | Already added (Instagram, Facebook, LinkedIn, Google Business). They appear in the top bar, footer, contact section and thank-you page of every page. To change one, use your code editor's "Find & Replace in all files" on the old link. |
| Text on a page | Open that page's `.html` file. Each section is labelled with a comment. |
| Thank-you page | `thank-you.html` |
| Colours | `assets/css/style.css`: the top `:root { ... }` block |
| Form service options | `index.html`: the `<select id="service">` list |
| Who gets lead emails | `backend/google-apps-script.gs` → `NOTIFY_EMAIL` (separate several emails with commas) |
| Turn off customer auto-reply | `SEND_AUTO_REPLY: false` in the script |

## Notes
- **Limits:** a free Gmail account can send about 100 emails a day from Apps Script, which is plenty for leads.
- CallMeBot's free WhatsApp API is meant for personal notifications, like alerts to your own number. If you later want automated WhatsApp replies to *customers*, upgrade to the official WhatsApp Business (Meta Cloud) API.
- **Google Analytics:** paste your GA4 tag inside `<head>` in `index.html`. The form already sends a `generate_lead` event when `gtag` exists.
