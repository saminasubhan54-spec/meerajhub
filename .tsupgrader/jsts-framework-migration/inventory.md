# Source inventory

## Scope and baseline

- Repository/package: `F:\Apex Technologies\meerajhub` (single package).
- Source: Shopify Dawn Liquid theme; target: standalone Next.js App Router application.
- Source inventory: 404 tracked files: 191 assets, 92 locale files, 49 sections, 40 snippets, 13 templates, 2 config files, 2 layout files, 9 `.github` files, and 6 root files.
- User-specific work present before migration: modified product card and media-gallery snippets, custom product images in `assets`, and `public/images` with a Meeraj logo, banner, favicon, and five product images. Keep the product images and brand assets; remove Shopify-specific code and configuration as requested.
- Source package manifest declares only `audit` and `fix`; its lockfile reflects those dependencies. It has no `scripts`, no `next` dependency, and no Next.js configuration.
- Baseline evidence: the user ran `npm run dev` and received `npm error Missing script: "dev"`. No Shopify CLI or store-backed preview baseline was provided.
- Runtime floor: the source package declares none. The target's official Next.js installation guidance requires Node.js 20.9 or newer; the available runtime is Node.js 22.17.0.
- Runtime-validation MCP tool was not available in the tool catalog during this run. Therefore no persisted standalone baseline/result can be captured; this limitation must not be reported as a passing validation.

## Source feature families

| Family | Evidence/count | Target treatment |
|---|---:|---|
| Liquid page templates | 13 files under `templates/` | Replace with Next.js routes; initially preserve the branded homepage/catalog experience only. |
| Liquid sections | 49 files under `sections/` | Remove Shopify section system; implement the homepage layout in React. |
| Liquid snippets | 40 files under `snippets/` | Remove Liquid rendering; keep user-provided product/brand imagery in `public/images`. |
| Theme CSS/JS/SVG/image assets | 191 files under `assets/` | Remove Dawn assets and duplicate Shopify-side product images. |
| Locale dictionaries | 92 files under `locales/` | Remove Shopify locale files; no Next.js localization behavior is present to preserve. |
| Theme configuration/layout | 4 files across `config/` and `layout/` | Remove Shopify theme settings/layout. |
| GitHub theme metadata/docs | 9 `.github` files plus Dawn README/license/theme config | Remove theme-specific project metadata and replace project README for Next.js. |
| Commerce integrations | Shopify products, cart, checkout, customer, inventory and theme data APIs | Not recreated without a non-Shopify commerce backend or credentials; target is a standalone storefront presentation. |

## Contract changes

| Contract | Source value | Target value | Why required | Alternatives considered | Validation evidence | Approval status |
|---|---|---|---|---|---|---|
| Framework and project contents | Shopify Dawn Liquid theme | Next.js App Router only | Explicit user request to remove Shopify and use Next.js | Keep the theme or add Next.js beside it | User explicitly instructed to remove all Shopify parts; target build/runtime checks pending | approved change |
| Development command | `npm run dev` is unavailable (missing script) | `npm run dev` starts Next.js | Fixes the reported failure and provides the requested framework workflow | Shopify CLI `shopify theme dev` | Source failure reported by user; target validation pending | approved change |
| Node runtime | No declared package runtime floor | Node.js `>=20.9` | Current official Next.js system requirement | Older Node versions are unsupported by current Next.js | Host is Node.js 22.17.0; minimum-runtime execution pending | approved change |
| Commerce behavior | Shopify-backed catalog/cart/checkout/customer services | Static product/brand presentation; no live checkout | Shopify dependencies are explicitly removed; no replacement backend or credentials supplied | Retain Shopify Storefront API or integrate a different commerce provider | No backend configuration exists in the source package | approved change |
