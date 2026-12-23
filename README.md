# Semtitans Treats 🎉

Team party food picks, replacing the shared Google Sheets.

- **Team page** (`index.html`): sign in with your @semtitans.com Google account, pick from the host's menu, add guests, see the party board.
- **Host view** (`host.html`): live totals, an order list ready for WhatsApp, a reminder ready for Google Chat, close or reopen orders, customize the party, download a CSV.
- **Menu builder** (`menu.html`): choose one or more party types (Evening snacks, Breakfast, Lunch, Evening party), then add or remove any item or section.
- **Super Admin panel** (`admin.html`): give people the Member, Host or Admin role, decide what each role can do, add new joiners, mark people who have left.

**How it fits together:** the site is static and hosted on GitHub Pages. Data lives in a Google Sheet, and a Google Apps Script attached to that sheet is the backend. Every request carries the person's Google sign-in token. The script checks the token with Google, accepts only `@semtitans.com` emails, and applies the role permissions before it reads or writes anything. So people can change only their own pick, even if they try to call the backend directly.

---

## Setup (about 15 minutes, once)

Do steps 1–5 while signed in as **yogesh@semtitans.com**, so the sheet and script belong to the company account.

### 1. Create the Google Sheet and the backend
1. Create a new Google Sheet named **Semtitans Treats**.
2. Open **Extensions → Apps Script**.
3. Replace everything in `Code.gs` with [`backend/Code.gs`](backend/Code.gs).
4. Open **Project Settings** (gear icon) and tick **Show "appsscript.json" manifest file in editor**. Go back to the Editor and replace `appsscript.json` with [`backend/appsscript.json`](backend/appsscript.json).
5. Save.

### 2. Create the Google sign-in client ID
1. Go to <https://console.cloud.google.com/>, create a project named **Semtitans Treats**, and select it.
2. Open **APIs & Services → OAuth consent screen**. Choose **Internal** (only Semtitans accounts can sign in), set the app name to *Semtitans Treats*, and set the support email to yours. Save.
3. Open **APIs & Services → Credentials → Create credentials → OAuth client ID**.
   - Application type: **Web application**
   - Authorized JavaScript origins: `https://treats.semtitans.com` and `https://yogeshp05.github.io` (add `http://localhost:8787` too if you want to test locally)
   - No redirect URIs are needed.
4. Copy the **Client ID**. It ends in `.apps.googleusercontent.com`.

### 3. Connect the backend
1. In Apps Script, paste the Client ID into `CONFIG.GOOGLE_CLIENT_ID` at the top of `Code.gs`. Check the `SUPER_ADMINS` list while you're there.
2. Choose **setup** in the function dropdown and click **Run**. Approve the permissions it asks for. This creates the tabs (People, Events, Responses, Settings, Log) and today's snacks party.
3. Click **Deploy → New deployment → Select type: Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone** (the script does its own sign-in check)
4. Click **Deploy** and copy the **Web app URL**. It ends in `/exec`.

### 4. Point the site at it
Edit [`assets/config.js`](assets/config.js):
```js
API_URL: 'https://script.google.com/macros/s/…/exec',
GOOGLE_CLIENT_ID: '….apps.googleusercontent.com',
```
Commit the change. Neither value is a secret.

### 5. Turn on GitHub Pages
In this repo, go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, then **main** and **/ (root)**, and save. After a minute the site is live at:

**https://treats.semtitans.com** (the old yogeshp05.github.io/semtitans-treats link redirects here)

Share that link in Google Chat. Everyone signs in with their work Google account, and new people are added as Members automatically the first time they sign in.

---

## Everyday use

| You want to… | Go to |
|---|---|
| Plan a party | Host view → **+ New party** → choose the party type(s) → shape the menu → **Publish menu** |
| Change the menu | Host view → **Edit menu** |
| Change headline, times, colours, guest/board/note settings | Host view → **Customize this party** → **Save changes** |
| Remind people | Host view → **Still deciding** → **Copy reminder** → paste in Google Chat |
| Order food | Host view → **Order list** → **Copy** → paste in WhatsApp |
| Give someone host access | Super Admin → Team → **Host** |
| Someone left the company | Super Admin → Team → **Mark as left** (they can't sign in any more; **Restore** undoes it) |

Put `*stars*` around words in a headline to colour them, for example `We got our first *ChatGPT Ads* conversion!`

## Roles

- **Super Admin:** fixed list in `Code.gs` (Yogesh, Sanjay, Kamini, Lucky). Full access. Only Super Admins can make Admins or change what each role can do.
- **Admin, Host, Member:** what each can do is set in the Super Admin panel. By default:
  - Hosts create and run their own parties.
  - Admins also manage people and all parties.
  - Members join parties and pick their own food.
- **Nobody**, including Super Admins, can change someone else's pick unless a Super Admin turns that on. The one exception: whoever adds a guest picks for that guest.

## Updating the backend later
After editing `Code.gs` in Apps Script, go to **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**. The URL stays the same.

## Testing locally
```bash
node dev/server.js . 8787
# open http://localhost:8787. Sign in with any @semtitans.com email (dev sign-in, no Google)
```
The dev server runs the real `backend/Code.gs` against an in-memory sheet. Dev sign-in only works there. On the live site, the backend checks every token with Google.
