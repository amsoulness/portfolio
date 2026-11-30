# Forest CGI update — 30 November 2026

The original garden is preserved in scripts/legacy/aslns-garden-v1.js. The old private host is preserved in src/legacy/PrivateEntry.original.tsx; its old CSS remains available but is no longer imported.

Assets: Poly Haven forest_grove (HDR 2K desktop / 1K mobile), forest_ground_04 (1K PBR), pine_sapling_small (simplified to 15 percent, 1K desktop / 512px mobile), fern_02, rock_moss_set_01, wood_floor_deck. CC0: https://polyhaven.com/license . Asset source API: https://api.polyhaven.com/files/{asset_id}. All runtime assets are self-hosted.

Water.js and RGBELoader.js: official Three.js r149, MIT license in public/kage/vendor/THREE-LICENSE.txt. Import wiring adapted to existing global r149 runtime. Water parameters and shader constants calibrated for a calm pond.

All 13 public documents share the generated forest scene. Private invitation and content use forest.html, a scenery-only iframe with no authentication access or personal data. Same-origin messages carry only camera progress and motion preference. Authentication handlers and protected asset endpoints unchanged.

Verification: production build passed; targeted PrivatePage/PrivateEntry ESLint passed. Full lint has existing 11 errors and 1 warning in unrelated/legacy files. Desktop scene, real water reflection, fresh private invitation observed in Brave. Mobile lock layout observed at 400px through DevTools but full screenshots were obstructed by the user's active app. Authenticated private interior, physical-device performance, and complete cross-browser checks were not verified. Local Vite has no serverless private API, so local auth requests cannot succeed.

Performance: instanced scan geometry; reduced mobile assets, no old temple renderer on private route, 256px mobile planar reflection updated every third frame; 512px desktop; adaptive DPR remains. This is real-time browser CGI, not offline movie rendering.

Follow-up realism pass: beveled instanced bridge timbers with metal fasteners and per-plank variation; ground AO from the same forest_ground_04 CC0 set; finer terrain relief; smaller wet scan stones at the shoreline; root-anchored fern/tree wind (reduced-motion and private motion toggle respected). Water calibration unchanged. Mobile uses lower terrain density and throttled wind updates. Build and source syntax checks passed; desktop forest rendered in Brave. Physical-device performance and authenticated private interior remain unverified.

Second detail pass: varied plant tint and placement, reduced HDR background blur, calibrated stone roughness, low-intensity hemisphere bounce and wider canopy shadow coverage. Desktop moving shadows refresh every twelve wind frames; mobile shadow behavior unchanged. Production build and JavaScript source syntax passed. Browser preview was minimized, so this pass has not had a fresh visual review.

Scene-object pass: curved lantern stone caps, rough stone surfaces, emissive warm diffusers and steady local lights replace bright billboard glow cards. Added structural timber bridge piers. Original water settings retained. Source syntax and build passed; fresh visual verification still outstanding.
