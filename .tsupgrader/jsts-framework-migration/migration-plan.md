# Migration plan

## Scope

- Source path: repository root, currently a Shopify Dawn Liquid theme.
- Target path: the same package root, implemented as a standalone Next.js App Router application.
- Preserve the user-provided Meeraj logo, banner, favicon, and product images under `public/images`.
- Remove Shopify Liquid, theme configuration, Dawn-specific assets, locale files, CLI/workflow references, and the irrelevant `audit`/`fix` package dependencies.
- No Shopify APIs, Shopify CLI, or Shopify-backed checkout may remain in the target.

## Work items

| ID | Source evidence | Target design | Dependencies | Validation | Status |
|---|---|---|---|---|---|
| M1: Capture source state | `package.json` has no scripts; user-observed `npm run dev` failure; source inventory in `inventory.md` | Record source behavior and existing user edits/assets before replacing files | None | Source baseline is blocked: the runtime-validation tool is unavailable; preserve the exact observed missing-script failure | done |
| M2: Scaffold Next.js package | No Next dependency/configuration or app route exists | Use the official `create-next-app` scaffold with TypeScript, App Router, ESLint, and npm; declare Node `>=20.9` | M1 | `npm ci`, TypeScript check, production build | pending |
| M3: Build branded storefront route | Five product images plus logo/banner exist in `public/images`; Liquid theme contains the former storefront | Implement a responsive Meeraj homepage and product-card presentation using local assets and React | M2 | Production build and HTTP smoke check for home route/content/assets | pending |
| M4: Remove Shopify source and integration assumptions | 404 tracked Dawn files across Liquid templates/sections/snippets, assets, locales, theme config, and `.github` | Delete Shopify-only files; retain `.git`, target Next files, and user-owned product/brand images | M2, M3 | Search remaining tracked project files for Liquid/theme/Shopify CLI references; run target build | pending |
| M5: Verify the new developer workflow | Current `npm run dev` is missing | Provide `dev`, `build`, `start`, and `lint` scripts for Next.js | M2, M3, M4 | Run `npm ci`, `npm run lint`, `npm run build`, start app and probe `/` plus local image URLs | pending |

## Contract changes

| Contract | Source value | Target value | Why required | Alternatives considered | Validation evidence | Approval status |
|---|---|---|---|---|---|---|
| Framework/project contents | Shopify Dawn theme | Next.js-only App Router application | Explicit request | Keep Shopify theme alongside Next.js | User explicitly requested all Shopify parts be removed; cutover checks pending | approved change |
| Development command | `npm run dev` missing | Next.js dev server on port 3000 | Makes the requested project runnable | Shopify CLI dev server | Source error reported; target smoke test pending | approved change |
| Node runtime | Not declared | `>=20.9` | Required by current Next.js | Support an older unsupported Node runtime | Node 22.17 available; lower-bound validation pending | approved change |
| Commerce behavior | Shopify catalog/cart/checkout integrations | Standalone static catalog presentation, no live commerce backend | Shopify must be removed and no alternate backend is configured | Shopify API or a different provider | No credentials/backend available; target scope explicitly removes Shopify | approved change |
