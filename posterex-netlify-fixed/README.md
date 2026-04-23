NETLIFY FIXED VERSION

This version removes the broken netlify-cli dependency that caused npm ETARGET during Netlify install.


# Posterex — Netlify-ready version

This project has been converted from a normal Express app into a Netlify-compatible site.

## What changed
- Static site is served from `public/`
- Backend routes are now Netlify Functions in `netlify/functions/`
- Data storage uses Netlify Blobs on Netlify, with `data/db.json` fallback for local testing
- Admin login uses Netlify Functions + cookie auth

## Local run
```bash
npm install
npm run dev
```

This starts the site with Netlify dev.

## Netlify deploy
Push the whole project to GitHub and import it into Netlify.

### Build settings
- Build command: leave empty
- Publish directory: `public`
- Functions directory: automatically read from `netlify.toml`

### Environment variables to add in Netlify
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `ADMIN_SECRET`

## Function endpoints
- `/.netlify/functions/health`
- `/.netlify/functions/products`
- `/.netlify/functions/product-by-id?id=...`
- `/.netlify/functions/newsletter-subscribe`
- `/.netlify/functions/contact`
- `/.netlify/functions/custom-orders`
- `/.netlify/functions/orders`
- `/.netlify/functions/admin-login`
- `/.netlify/functions/admin-logout`
- `/.netlify/functions/admin-dashboard`
- `/.netlify/functions/admin-subscribers`
- `/.netlify/functions/admin-products`

## Notes
- This is Netlify-compatible, but still a starter e-commerce backend.
- For real production use, add payment gateway, image uploads, email sending, and stronger admin auth.
