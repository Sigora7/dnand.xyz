# dnand.xyz

A personal study garden and working portfolio for networking and computer science, built with [Quartz 5](https://quartz.jzhao.xyz/) from an Obsidian vault.

The design is an original warm-paper editorial notebook: Fraunces display type, Newsreader body text, IBM Plex Mono metadata, terracotta accents, an index rail, and a graph/backlink margin on note pages. It is inspired by the personal-web tradition of [ewan.my](https://ewan.my/) and [aarnphm.xyz](https://aarnphm.xyz/) without copying their themes, assets, or code.

## Stack

- Quartz v5.4.x (static site generator)
- Obsidian-compatible Markdown in `content/` (open that folder as the vault)
- GitHub for the repository
- Cloudflare Pages for hosting, builds, SSL, and the `dnand.xyz` custom domain

## Local development

Requirements: Node.js **>= 22.22**, npm **>= 10.9.2**, and Git.

```bash
npm ci
npx quartz plugin install --from-config
npx quartz build --serve
```

Open `http://localhost:8080`. Content edits rebuild automatically. A production build is:

```bash
npx quartz build
```

The output is in `public/`.

## Authoring

The vault is `content/`. Open that folder directly in Obsidian; do not symlink it into another location, because CI needs the files committed in the repository.

| Path | Purpose |
|---|---|
| `content/index.md` | Home page: hero, selected work cards, recent notes |
| `content/about.md`, `content/cv.md` | About and CV |
| `content/work/` | Project pages plus `work.base` (the index table) |
| `content/notes/` | Study notes by subject |
| `content/attachments/` | Images and the hero SVG |
| `content/templates/` | Note and project templates (ignored by the build) |
| `content/private/` | Never-published material (ignored by the build) |

### Frontmatter

Project pages: `title`, `description`, `date`, `tags`, `year`, `role`, `stack`, `status` (`complete`, `ongoing`, `archived`), optional `repo` and `demo`.

Notes: `title`, `description`, `date`, `tags`, optional `aliases`.

Use `draft: true` to exclude a page entirely, and `unlisted: true` to publish a page at its URL but keep it out of listings, search, the graph, RSS, and the sitemap.

The site sets `publishAssets: "referenced"`, so only assets used by published pages are emitted. Keep anything sensitive in `content/private/` as well; the repository may be private, but the build output is public.

### File naming

Use lowercase kebab-case filenames and folders. Windows is case-insensitive; the Linux build container is not. Avoid spaces and punctuation in filenames.

## Configuration

`quartz.config.yaml` holds the site title, `baseUrl`, theme tokens, typography, plugins, and layout. `quartz/styles/custom.scss` holds the visual system (layout, hero, cards, article typography, graph/backlinks margin, mobile behavior).

To swap the palette or fonts, change `theme` in `quartz.config.yaml` and update the matching rules in `custom.scss`. The style tiles used to choose the direction are in the workspace-level `design-tiles/` folder, outside this repository.

## Deployment

### Cloudflare Pages

Connect the repository in Cloudflare Pages with:

| Setting | Value |
|---|---|
| Production branch | the repo default branch (`main` or `v5`) |
| Framework preset | None |
| Build command | `(git fetch --unshallow \|\| true) && npx quartz plugin install && npx quartz build` |
| Build output directory | `public` |
| Environment variable | `NODE_VERSION=22.22.0` |

`git fetch --unshallow` keeps the git-derived dates accurate; Cloudflare checks out shallowly by default.

### Custom domain and DNS

The domain currently resolves to a Spaceship parking page and has **DNSSEC enabled**. The safe cutover order is:

1. In Spaceship, delete the DS record / disable DNSSEC and wait until `Resolve-DnsName dnand.xyz -Type DS` returns nothing.
2. Add `dnand.xyz` as a zone in Cloudflare (Free plan) and delete the imported parking A records.
3. Change the nameservers at Spaceship to the pair Cloudflare assigns; wait for the zone to become **Active**.
4. In Pages → Custom domains, add `dnand.xyz` and `www.dnand.xyz`; set SSL/TLS to **Full (strict)** and enable **Always Use HTTPS**.
5. Redirect `www` to the apex with a Cloudflare Redirect Rule (301, preserve path/query).
6. Re-enable DNSSEC in Cloudflare and add Cloudflare’s DS record at Spaceship once the site is stable.
7. Verify `https://dnand.xyz`, `https://www.dnand.xyz`, `/sitemap.xml`, `/index.xml` (RSS), and a test commit’s automatic redeploy.

Do not change nameservers while the old DNSSEC DS record is still live, or the domain can fail to resolve.

## Content checklist before launch

- [ ] Replace the working wordmark `dnand` and the email `hello@dnand.xyz` with the real ones.
- [ ] Replace the sample lab pages with your own projects, or keep them as guides and re-label them.
- [ ] Fill in `about.md` and `cv.md`.
- [ ] Add your GitHub URL to the footer (`quartz.config.yaml`) when ready.
- [ ] Confirm no private material is in `content/` outside `private/` and `templates/`.
- [ ] Re-run the build and check the output size (the build currently emits OG images for every page).

## License

Quartz is MIT-licensed; see `LICENSE.txt`. The site content and theme in this repository are original work unless noted.
