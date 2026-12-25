# satisium/og

OG image factory for **Satisium** (`1200×630` PNGs, single solid `24px` gutter, borderless `1152×582` `#090809` card, baseline-locked Option A header, `Plus Jakarta Sans` static `500`+`700`, bundled local `192×192` squircle PNGs).

## Architecture (₹0 / Zero-Card Delivery)

- **`satisium/og` (this repo):** Factory owning brand tokens, bundled icons, templates (`home`, `legal`), security guards, tests, and static exporter.
- **`assets.satisium.com` (`satisium-assets`):** Live immutable CDN serving exported PNGs (`0 ms` runtime CPU, `~15 ms` global):
  - `https://assets.satisium.com/ease/og/v2/{home,privacy,terms,cookies}.png`
  - `https://assets.satisium.com/brand/og/v2/home.png`
- **Dormant Worker (`wrangler.toml` / `src/index.ts`):** Kept ready only for future infinite dynamic user-share URLs (not deployed on Cloudflare Workers Free `10 ms` CPU cap).

## Commands

```bash
pnpm sync:ecosystem   # Sync colors & entries from ../satisium-org/ontology/ecosystem.json
pnpm typecheck        # TypeScript strict check
pnpm test             # Validation, security, geometry & PNG tests (15–250 KB)
pnpm export:static    # Export locked v2 PNGs to dist-og/
```

## License

MIT (`LICENSE`). Brand marks under `src/assets/brand/` mirror `satisium-assets/public/brand/` (`All Rights Reserved`).
