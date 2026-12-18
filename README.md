# One System, Three Formats

A small website for the Figma exercise on **Auto Layout & Components (+ Properties)**.
Students upload their three formats (A3 poster, story, square post), their name and
the link to their Figma file, and can browse each other's work.

- `index.html`: gallery of A3 posters with a lightbox (also shows story and square)
- `upload.html`: upload form (3 images, Figma URL, contributor name)
- `resources.html`: links to the Figma Community playgrounds

Plain HTML/CSS/JS with no build step. Hosted on GitHub Pages, with data and images in
[Supabase](https://supabase.com) (free tier).

## Setup (one-off, about 5 minutes)

1. Create a free project at <https://supabase.com/dashboard>.
2. Open **SQL Editor → New query**, paste the contents of [`supabase/setup.sql`](supabase/setup.sql) and click **Run**.
   This creates the `submissions` table, a public `submissions` storage bucket (images only,
   max 10 MB) and policies that let anyone view and upload, but not edit or delete.
3. Go to **Project Settings → API** (or **API Keys**) and copy the **Project URL** and the
   **anon / publishable** key into [`config.js`](config.js). That key is meant to be public.
4. Commit and push. GitHub Pages publishes the site in about a minute.

Until `config.js` is filled in, the site runs in **demo mode**: uploads are only kept in
the visitor's own browser, and a yellow banner says so.

## Moderation

Students can't edit or delete anything. To remove a submission, delete the row in
**Table Editor → submissions** and its folder in **Storage → submissions** (the folder name is the row's `id`).

## Notes

- Free Supabase projects pause after a week without traffic. Open the dashboard and click
  **Restore** if the gallery stops loading between semesters.
- The upload is open to anyone with the link. Share the URL with the class only.

## Run locally

```bash
npx serve .
```
