# Kage homepage rebuild verification

## Implementation
Homepage uses an isolated full-size Kage document. Old homepage archived under src/legacy/App.original.tsx. Other routes continue through the legacy application. All source content is inventoried in home-copy-verbatim.txt and home-content.json.

Official original SHA256: da0df3a0f9245e369d1c25e452fbc959aaaee21cb98b08115027c4a040c9531c (verified unchanged).

Latest user request changes the palette to jade/ivory/charcoal. Typography uses Newsreader/Geist per supplied configuration. Renderer output is tinted via CSS; authored shader and camera logic retained. Supabase scene dependencies and selected Google Fonts are self-hosted; originals and source URLs are recorded in assets.json and custom-fonts.json. Original archival HTML retains its original remote references intentionally.

## Build and lint
npm run build passed. npx eslint src/App.tsx src/KageHome.tsx passed. Full npm run lint reports 11 errors and one warning in existing/archived code; see lint-report.txt.

## Browser checks
Desktop 1440x900: preloader completed, scene and ASLNS wordmark rendered. Skills nav triggered a chapter/camera transition. No browser console errors observed.
Mobile 390x844: preloader completed, scene, hero, navigation and chapter labels rendered.
/tools loaded its five tools. /our-space loaded its sealed invitation screen. No private access was attempted.

## Not yet verified
Every chapter/card interaction; reduced-motion emulation; forced WebGL failure; authenticated private contents; production Vercel header/rewrite behavior; live analytics and visit-counter API (unavailable in plain Vite preview).

## Content still requiring artwork
The three creative projects retain exact descriptions and explicit DRAFT imagery labels. No invented portfolio work or client screenshots were introduced.

## Release status
Local kage-rebuild branch only. Main and production have not been changed.

## Follow-up audit
All six authored camera anchors remain present. Internal route links use target=_top. Static HTML asset audit found no missing local dependencies or external downloaded assets (canonical metadata excluded). Added matching jade fallback backgrounds and tinted the preview image. Local fault harness scripts/verify-kage-server.py serves forced-WebGL-failure and reduced-motion variants without modifying the production document. Browser access became unavailable when attempting these variants, so they remain unverified visually.
