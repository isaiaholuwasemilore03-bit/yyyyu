# Images

Place photographs here (JPG or PNG, ideally 2000px+ wide), then:

1. Reference them in `content/images.json` (page image slots) or `content/portfolio.json` (`"cover"`).
2. Run `npm run optimize-images` to create 480/960/1600px WebP versions. The site serves them automatically with `srcset`.
3. Commit both the originals and the generated `-480/-960/-1600.webp` files.

Subfolders: `team/` (real team photos, with consent) and `testimonials/` (client-approved photos or logos).
`source/` is for large masters and is NOT published.

## Licensing rules for this project
- Unsplash and Pexels licences allow free commercial use without attribution, but check each photo's page at download time and keep a note of the URL in `LICENSES.md`.
- Do not use photos with recognisable people or brands unless the licence page allows it for commercial use.
- Never present a stock photo as ORVEXA's real office, team, client or project.
- Do not use photos of real people as "team members". Team photos must be of real team members who agreed.
