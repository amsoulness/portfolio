# Preview checkpoint â€” 1 December 2026

Work remains on photoreal-pass. User authorized eventual main delivery; no merge or deployment of these unfinished previews.

## Completed
- Hero clipping and lighter public UI surfaces; original files preserved.
- Session boot now draws the completed garden before remaining loader jobs finish. Pending visual recheck.
- Cycles OptiX 1920Ã—1080, 48-sample previews: hero, projects, skills, edits, tools, contact and session.
- CC0 source assets and NASA lunar texture recorded in ASSET_LICENSES.md; asset-manifest.json records downloads/checksums. Offline source assets are excluded from the web build.
- Real tree geometry, instanced vegetation, textured bridge, scanned rocks, displaced soil, lunar texture, night HDRI, dielectric water, pond volume and seven camera paths.

## Measurements and interruption
Hero: 31.97 seconds rendering, 65.6 seconds total; peak 4697 MiB GPU memory. Projects 21.80 seconds, skills 18.00, edits 17.99. The multi-view batch stopped automatically after GPU temperature exceeded 85Â°C for 20 seconds. No Blender process remained afterward. After pausing the active local WebGL preview, temperature dropped to 68°C. Resumed successfully: tools 14.17 s, contact 11.59 s, session 11.63 s; about 67°C near the end. All seven frames are complete. Do not bypass the thermal guard.

## Honest visual review
Not film-real yet: gray uniform horizon, sparse distant trees, simple lantern shapes, overly regular bridge rails and banks. Add believable distant terrain/planting, refine lantern construction and balance the night lighting before finals. Reeds, shoreline foam/leaves, fireflies and canopy shafts remain incomplete. Camera paths exist but animated clips and temporal continuity have not been reviewed.

## Validation
npm run build passes. Targeted PrivateAsciiMotif ESLint passes. Full lint: 10 pre-existing errors and one warning in PrivateButterflyScene, RenderDeploy, ToolsHub and legacy App. Desktop hero inspected; mobile, reduced motion, WebGL failure, full browser console/API checks and performance acceptance remain pending. No production performance claim.

## Reproduce
Run python scripts/render/fetch_assets.py to obtain the checksum-listed offline sources. On AC power with a cooled GPU, run python scripts/render/run_guarded.py tools (then contact and session separately). Completed previews are preserved. scripts/render/forest-garden-v4.blend is the local source scene (about 505 MB, external textures); it is excluded from Git to avoid oversized blobs. The generator script and manifest reproduce it.

Final renders require the user's approval of the complete preview set, as specified in their mission. Hero final approval must precede other final clips.
