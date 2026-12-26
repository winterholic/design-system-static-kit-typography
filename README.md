# Static Kit Typography Lab

Independent local candidate extracted from winterholic/design-system-static-kit@e695f6cb57dbd4f0dce790ca576928de478432c5. Existing repository, Vercel, WBS and public contracts are unchanged.

Entry: /materials/typography. 서체 시스템과 역할 견본의 실제 Core 출력을 비교합니다. All existing owned routes and same-origin rendering, immutable preview keys, font verification and frame security remain. Core is @winterholic/design-system-static-kit@2.0.0, pinned SHA-256 9fd00bc04d201ac2e43cc332e42485892c188f7069203add1941376aaaa65dbb. Selected Foundation specimen route is included at this corrected PR candidate tree; final main identity and app acceptance remain separate.

Do not commit site/ or vendor/core.tgz; materialize and verify the separate build artifact. No credentials in Git. Node 22.x and npm ci required. The lockfile uses the exact validated Color dependency closure, with only workspace package identity renamed.

```sh
npm run verify:inputs
npm ci
npm run test:owner
npm run build
npm --workspace apps/web run start -- --port 3333
APP_BASE_URL=http://127.0.0.1:3333 npm --workspace apps/web run test:e2e
```

Set sibling origins before build (including statically generated axis pages), and retain the same values at runtime. Sibling origins are explicit deploy configuration: STATIC_KIT_COLOR_ORIGIN, STATIC_KIT_TYPOGRAPHY_ORIGIN, STATIC_KIT_FOUNDATIONS_ORIGIN, STATIC_KIT_COMPONENTS_ORIGIN, STATIC_KIT_DATA_VIZ_ORIGIN, STATIC_KIT_LAYOUT_ORIGIN, STATIC_KIT_STUDIO_ORIGIN, STATIC_KIT_EXPLORE_ORIGIN, STATIC_KIT_DEVELOPER_ORIGIN, STATIC_KIT_QA_ORIGIN. Only HTTPS origins or loopback HTTP are accepted. Missing/invalid owner is visibly unavailable; owned routes remain relative, with existing query/fragment intact. Actual sibling behavior requires integration testing.

Original cross-app browser specs remain under apps/web/docs/reference; separate focused standalone smoke tests cover owned routes. This is not a deployment or visual-approval claim.
