# cv.dnand.xyz

Standalone, print-friendly CV for David Nnanna.

## Source of truth

The content lives in `../content/cv.md`. After editing it from the site root, regenerate this page with:

```bash
python scripts/build_cv_site.py
```

## Deploy

This folder is a complete static site. It can be deployed as its own Cloudflare Pages project with no build step:

- Framework preset: `None`
- Build command: leave empty
- Build output directory: `cv-site`
- Custom domain: `cv.dnand.xyz`

No new domain purchase is needed. `cv` is a free subdomain of the existing `dnand.xyz`.

## DNS

Once `dnand.xyz` is on Cloudflare, the Pages custom-domain wizard creates the `cv` record. If adding it manually:

```text
Type: CNAME
Name: cv
Target: <your-pages-project>.pages.dev
Proxy: on
```

Cloudflare handles the TLS certificate automatically.
