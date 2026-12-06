# Svara and Stillness website guide

The site is hosted on **Cloudflare Pages** (free, commercial use allowed). Text and photos are edited at **`/admin`**.
Each time the admin clicks **Publish**, the change is saved to GitHub, and Cloudflare rebuilds the site in about a minute.

## How it fits together

| Folder or file | What it is |
| --- | --- |
| `content/*.json` | All the wording, photo paths and contact details. The admin panel edits these. |
| `src/page.mjs` | The page layout. It turns the content into HTML. |
| `build.mjs` | Builds the finished site into `dist/` (run `node build.mjs`). |
| `admin/` | The admin panel (Decap CMS). `config.yml` lists the editable fields. |
| `functions/api/` | The GitHub login for the admin panel (Cloudflare Pages Functions). |
| `images/uploads/` | Photos uploaded through the admin panel. |

## One-time setup

### 1. Put the site on Cloudflare Pages
1. Push this repo to GitHub (`shubh0614/svara_and_stillness`).
2. Sign up free at dash.cloudflare.com, then go to **Workers & Pages → Create → Pages → Connect to Git** and pick the repo.
3. Build settings: **Framework preset** None, **Build command** `node build.mjs`, **Build output directory** `dist`.
4. Deploy. The site goes live at `https://<project>.pages.dev`.

### 2. Turn on the admin login
1. On GitHub, go to **Settings → Developer settings → OAuth Apps → New OAuth App**.
   - Homepage URL: `https://svaranstillness.com`
   - Authorization callback URL: `https://svaranstillness.com/api/callback`
     (Use the `pages.dev` address instead until the domain is connected. You can edit this later.)
2. Copy the **Client ID**, then generate a **Client secret**.
3. In Cloudflare: open the Pages project, go to **Settings → Variables and Secrets**, and add these for Production:
   - `GITHUB_CLIENT_ID`: the client ID
   - `GITHUB_CLIENT_SECRET`: the secret (choose **Encrypt**)
4. Redeploy: **Deployments → … → Retry deployment**.

### 3. Give someone admin access
They need a free GitHub account. In the GitHub repo, go to **Settings → Collaborators → Add people**.
Only people with write access to the repo can save changes, even though anyone can see the login button.

### 4. Connect your own domain (svaranstillness.com)
**Option A (recommended): move DNS to Cloudflare.** Keep the domain registered at GoDaddy.
1. In Cloudflare, go to **Add a domain**, enter `svaranstillness.com`, and choose the Free plan.
2. Cloudflare shows two nameservers. In GoDaddy, go to **My Products → Domain → DNS → Nameservers → Change → "I'll use my own nameservers"** and paste them in.
3. Once it's active (minutes to a few hours), open the Pages project, go to **Custom domains → Set up a domain**, and add `svaranstillness.com`. Do the same for `www.svaranstillness.com`.
4. HTTPS is set up automatically.

**Option B: keep DNS at GoDaddy.** This only works for `www`. In GoDaddy DNS, add a CNAME record `www → <project>.pages.dev`, then add `www.svaranstillness.com` under the Pages project's Custom domains. The bare domain (without www) needs Option A.

After the domain works, update the GitHub OAuth App callback URL to `https://svaranstillness.com/api/callback`.
You can then cancel GoDaddy *hosting*. Keep the domain registration.

## Using the admin panel
1. Go to `https://svaranstillness.com/admin` and click **Login with GitHub**.
2. Pick a section, for example **3. Sessions**.
3. Edit the text. Leave a blank line between paragraphs.
4. To replace a photo, click the photo field, then **Choose different image → Upload**.
5. Click **Publish → Publish now**. The live site updates in about a minute.

Every change is kept in GitHub history, so you can undo anything.

## Enquiry form
Sign up free at web3forms.com with info@svaranstillness.com. Then paste the access key in the admin panel under **9. Contact details and SEO → Web3Forms access key**.
Until you do, the form opens WhatsApp with the visitor's details filled in.

## Developer notes
- Preview locally: `node build.mjs`, then serve `dist/` (for example `python -m http.server -d dist`).
- After changing `css/styles.css` or `js/main.js`, bump the `?v=` number in `src/page.mjs`.
- Don't edit `dist/`. It is rebuilt on every deploy.
