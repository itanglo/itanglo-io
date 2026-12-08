# itanglo-io
My personal website project.

## Sanity

Required in `.env.local`:

- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`

Studio: `/studio` when the Next dev server is running.

## Post previews

Set `SANITY_API_READ_TOKEN` (a read-only Sanity token with access to drafts) and
`SANITY_PREVIEW_PASSWORD` (a strong, unique password) as server-side environment
variables on the deployment used for editorial preview. Open
`/posts/<slug>/preview` and enter the password. The public post route only reads
published content. The preview route returns 404 when either variable is missing.

For a music review, use the category **Music Reviews** and enter the numeric album
ID from Bandcamp’s official embed code. The post displays the Bandcamp player and
its cover art without copying the image into this repository.
