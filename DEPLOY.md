# Deploy the Checklist to Vercel

This folder is a ready-to-host static site:

- `index.html`: the whole checklist in one file, already wired to your Supabase function.
- `vercel.json`: small hosting settings.

On the Vercel version, Submit saves straight to Supabase without opening a new tab, and the page then shows "Submitted".

## Option A: Vercel CLI (2 minutes, needs Node.js)

1. Download `index.html` and `vercel.json` into a new folder named `checklist`.
2. Open a terminal in that folder and run:

```bash
npx vercel login        # sign in once, in the browser
npx vercel --prod --name checklist
```

3. Accept the defaults it asks about: link to a new project, no build command, and `.` as the output directory.
4. It prints your live URL, for example `https://checklist-xxxx.vercel.app`.

## Option B: GitHub (no terminal)

1. Create a new GitHub repository named `checklist` and upload both files.
2. On vercel.com, choose **Add New → Project**, import that repository, set Framework Preset to **Other**, and press **Deploy**.

## Getting a clean address

`checklist.vercel.app` is almost certainly taken by someone else, so Vercel adds a suffix. For a neat link, add your own domain in **Project → Settings → Domains**, for example `checklist.yourdomain.com`.

## After deploying

Open the live URL, tick one automation and submit. Then check **Supabase → Table Editor → checklist_submissions** for the new row, and delete that test row.
