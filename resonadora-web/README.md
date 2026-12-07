# resonadora — One-Page Post-Production Studio Website

A zero-build, Cloudflare Pages-ready static website for **resonadora** — built with pure HTML5, modular CSS design tokens from the official Figma palette, and vanilla ES modules (including a live Web Audio API finishing lab).

## Project Structure

```text
resonadora-web/
├── index.html          # Single-page studio experience
├── _headers            # Cloudflare Pages security & immutable caching headers
├── styles/
│   ├── tokens.css      # Official Resonadora Figma color palette & typography tokens
│   └── main.css        # Editorial studio layout, responsive grid, lab & theater modal
├── scripts/
│   └── main.js         # Live 24fps timecode, Web Audio stem lab, filterable reel modal & form
└── assets/
    ├── logo-mark.png   # Official transparent concentric rings logo
    ├── favicon.png     # Site favicon derived from logo
    ├── contours.jpg    # Official topographic contour graphic
    ├── reel-hero.jpg   # Hero showreel console still
    ├── work-solstice.jpg
    ├── work-velvet.jpg
    ├── work-echo.jpg
    └── work-drift.jpg
```

## Deploy to Cloudflare Pages via GitHub (Zero Build Step)

1. **Create a new GitHub repository** (e.g., `resonadora-web`) and push this folder:
   ```bash
   cd resonadora-web
   git init
   git add .
   git commit -m "Initial resonadora studio website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/resonadora-web.git
   git push -u origin main
   ```
2. **Connect to Cloudflare Pages**:
   - Open the [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
   - Select your `resonadora-web` repository.
   - **Framework preset**: `None`
   - **Build command**: *(leave empty)*
   - **Build output directory**: `/` *(or leave empty)*
   - Click **Save and Deploy**. Every push to `main` automatically deploys globally on Cloudflare's edge network.

## Quick Customization

- **Swap in your real showreel & project videos**: Open `scripts/main.js` and paste your MP4 / Cloudflare R2 / Cloudflare Stream URLs into `PROJECTS[id].videoUrl`, plus update titles, clients, and credits.
- **Update studio email & form endpoint**: Edit `STUDIO_CONFIG` at the top of `scripts/main.js`. By default, the contact form drafts a pre-filled `mailto:` note; to submit directly without opening an email client, paste a Formspree endpoint or Cloudflare Pages Function URL into `STUDIO_CONFIG.formEndpoint`.
- **Update studio cities / timezones**: Adjust the `America/Los_Angeles` and `Europe/London` clocks in `index.html` and `scripts/main.js`.
