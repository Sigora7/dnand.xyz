# dnand.xyz

## Run locally

Requirements: Node.js >= 22.22, npm >= 10.9.2, and Git.

```bash
npm ci
npx quartz plugin install --from-config
npx quartz build --serve
```

Open `http://localhost:8080`.

## Build

```bash
npx quartz build
```

The production output is written to `public/`.

## Deploy

Push to `main`. The GitHub Actions workflow builds `public/` and deploys it to Cloudflare Pages using the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets.
