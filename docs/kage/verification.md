# Fresh Kage public-site rebuild

The canonical generator is scripts/build-kage-fresh.py, followed by scripts/build-kage-public-pages.py. Both start from the untouched official Kage source, not the previous website markup. Earlier attempts are archived under src/legacy/kage-first-attempt. Do not run the old extraction/refinement scripts over the finished components.

Public routes use Kage documents with their original navigation, scene, camera chapters, gallery, list rows and footer. React portals mount functional tool controls inside the workspace chapter. Public pages do not import the former global styles. Only /our-space loads PrivateEntry and the legacy private route. Private-page source, API handlers and backend were not modified.

Palette: jade, ivory and charcoal per the user correction. Typography: Newsreader/Geist. Camera and shader source are retained; CSS tints the renderer. Original source SHA256 remains da0df3a0f9245e369d1c25e452fbc959aaaee21cb98b08115027c4a040c9531c. Assets/font provenance is recorded in assets.json and custom-fonts.json.

## Validation
- Production build passes.
- Scoped lint for App, KagePublic and src/kage passes.
- Full lint still reports 11 errors and one warning in existing/archived files (lint-report.txt).
- Real Brave desktop: Session preloader completes; ASLNS wordmark and scene render; scrolling changes the camera; session consent and pairing controls mount.
- Real Brave desktop: QR route renders all controls and its generated preview; gallery labels now number 01–05 correctly.
- Fixed a startup exception when Kage chapter navigation received cross-route links. Internal portal navigation now targets the top window.

## Remaining verification
Fresh public routes still require full mobile, reduced-motion, forced WebGL failure and every-card interaction coverage. Earlier homepage checks do not substitute for this new build. Authenticated WhatsApp/deployment operations were not submitted. Local Vite does not serve production analytics/API handlers; deployment behavior is unverified. Missing project artwork remains marked DRAFT; original scene artwork is not represented as user portfolio work.

Local kage-rebuild branch only. Main and production are unchanged.
