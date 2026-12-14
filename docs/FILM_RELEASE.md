# Cinematic film release — 3 December 2026

All seven Blender Cycles camera clips completed: hero 144 frames, six chapters 120 frames each. Desktop H.264, AV1, mobile H.264 and chapter WebP stills are delivered under public/experience/film/v6. The original runtime pages are retained in src/legacy/photoreal-film.

Verification: 21 exports decoded with ffmpeg -xerror; npm run build and npm run lint passed. Eight Playwright checks passed using installed Brave in an isolated profile: 390px and 1920px layout, loaded poster, unclipped heading, no horizontal overflow, reduced motion, scroll video seeking, forced WebGL failure, Tools/Session/Deploy/Plugins portal mounting, private invitation locked after reload. Desktop/mobile screenshots are in local test-results. No home page JavaScript exceptions in those layout checks.

Limitations: private API is unavailable in local Vite (port 3001); successful authenticated unlock was not tested and authentication/API source was not changed. Physical iOS/Android devices, sustained FPS, battery saver detection and throttled 4G first-paint budgets have not been measured. The rendered world still has static foliage, simplified lanterns and shoreline; it is CGI, not real footage. No claim of film-quality photorealism or every original requested VFX effect being complete. Live overlays are subtle fireflies only; no fabricated water-refraction interaction. Existing missing edit thumbnails remain marked DRAFT with decorative garden imagery.

Sources: see ASSET_LICENSES.md and scripts/render/asset-manifest.json. All new frames were rendered locally from the logged assets; no new external source imagery or audio. The Blender source and downloaded assets remain local with reproducible render/fetch scripts. They are not deployed as browser assets.
