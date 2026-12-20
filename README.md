# Aryan Photoworks website

Next.js 15 static site (GSAP, Lenis, Framer Motion, Tailwind).

    export PATH=~/.local/node/bin:$PATH   # Node was installed locally here
    npm run dev     # http://localhost:3000
    npm run build   # static site in ./out — upload to any host (Netlify, Vercel, Hostinger…)

- Rename couples / cities: `src/data/stories.ts`
- Reviews, FAQ, story chapters, contact details: `src/data/content.ts`
- Re-optimise photos after changing originals: `scripts/optimize-images.sh && python3 scripts/build-manifest.py`

## Photos from Google Drive

Drive folder: **Aryan Photoworks Website** (id `140oxDOUOJxVLNQ4CUBL4NeOP9BHeKacN`)

| Drive folder | What happens |
|---|---|
| `1 Fixed Images (replace) / Hero` | first 3 photos (A–Z) replace the three title-page photos |
| `1 Fixed Images (replace) / About` | first photo replaces the About portrait |
| `1 Fixed Images (replace) / Story` | first 5 photos replace the Story chapter photos |
| `2 Collections / Pre-wedding · Mehndi & Haldi · Wedding · Engagement` | **extra** photos added to that gallery (the portfolio photos already fill the galleries) |
| `3 Portfolio / 01 Petals & Marigolds …` | **the site is built from these.** Every photo shows in its story and in the Work gallery of its category. Name files `prewed_001_x.jpg`, `mehndi-haldi_002_x.jpg`, `wedding_003_x.jpg` or `engagement_004_x.jpg` (category, order, anything). A new folder (e.g. `11 Lake Palace`) becomes a **new story** |
| `4 Selected Frames` | these photos **are** "A few moments we love" (A–Z); if the folder is empty the site picks its own |

The folder must be shared as "Anyone with the link – Viewer". To pull new photos and rebuild: `npm run publish-site`
(or `npm run sync` then `npm run build`), then upload `out/`.
