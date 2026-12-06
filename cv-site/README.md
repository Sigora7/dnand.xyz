# cv.dnand.xyz

Standalone CV for David Nnanna, modeled on the layout and palette of `cv.ewan.my`.

## Source

`index.html` and `styles.css` are hand-maintained. Keep the content in sync with `../content/cv.md` when the CV changes.

## Deploy

This folder is a complete static site. Deploy it as its own Cloudflare Pages project with no build step:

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

## Photo

`portrait.svg` is a placeholder. Replace it with a portrait image and update the `<img>` source in `index.html` when the real headshot is available.
