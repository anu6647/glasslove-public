# Liquid Glass Love (Public)

Static site, no server, no login. Works on GitHub Pages, Netlify, Vercel.

## Files
- `index.html` – the birthday page (read-only for everyone)
- `create.html` – anyone can build their own and get a share link
- `css/`, `js/`, `data/content.json` – styles, scripts, default content
- `.nojekyll` – tells GitHub Pages to serve files as-is

## Deploy on GitHub Pages
1. Put ALL these files at the ROOT of your repo (index.html must be in the top folder).
2. Repo → Settings → Pages → Source: "Deploy from a branch" → Branch: main, folder: / (root) → Save.
3. Open https://YOUR-USERNAME.github.io/YOUR-REPO/ after ~1 minute.

## Change the content
Edit `data/content.json` (names, notes, songs, photos) and commit.
Photos: put images in a `photos/` folder and use "photos/pic1.jpg" as the url.
