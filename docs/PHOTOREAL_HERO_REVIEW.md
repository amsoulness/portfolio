# Hero refinement and motion review — 1 December 2026

The user approved the seven-view composition and requested refinement. The v4 source and previews remain preserved.

## Refinement
V5 adds displaced-looking rolling terrain as actual geometry with UVs, 160 additional licensed tree instances, lantern lattice and finials, lower night HDRI intensity, and animated physical water normal coordinates. Cycles motion blur is enabled. No new third-party source assets; license log updated.

The first distant-terrain attempt showed an abrupt edge. The revised terrain ramps from below water level, uses UV coordinates, and joins the existing landscape more naturally. Both review images remain available; use review-refined.jpg as the current still.

## Motion proof
144 frames, 24 fps, 960×540, 32 maximum adaptive samples. Render completed in 448.3 seconds, peak 3711 MiB GPU memory. The proof is a camera/temporal check, not final-resolution media. Source: render_hero_motion.py. Output: renders/forest/hero-motion-proof/hero-motion-proof.mp4.

## Final hero
1920×1080, 144 frames, 24 fps, 128 maximum adaptive samples with denoising and motion blur. First batch stopped at the one-hour cap after 97 saved frames. A second guarded batch resumes at frame 98. Every completed PNG is retained; the script skips complete frames. Do not label a partial sequence final or publish it.

## Checks
npm run lint and npm run build pass after removing redundant initial assignments, deriving invalid QR display state, initializing the OAuth busy indicator from the initial ticket, and excluding retained src/legacy source from active lint. Original files are preserved as text snapshots. End-to-end browser checks remain outstanding.

## Remaining visual limits
Lantern roofs and bridge rails remain simple geometry. Sky still needs more natural variation; foliage is static, and canopy shafts, leaf litter animation and shoreline detail are incomplete. This is an improvement, not a claim of footage-level realism.

## Reproduction
1. fetch_assets.py and render_previews_v4.py reproduce the v4 base and licensed dependencies.
2. python scripts/render/run_guarded.py hero-v5 v5 produces the refined source and single-frame check.
3. python scripts/render/run_guarded.py hero-motion motion produces the 32-sample proof.
4. python scripts/render/run_guarded.py hero-final final resumes final frames under AC/VRAM/temperature/time guards.
5. python scripts/render/encode_hero.py --final only accepts all 144 frames, then emits H.264, AV1 and posters.

.blend files and full PNG sequences stay local, outside Git and the website bundle. Small reviewed media and reproducible scripts are versioned. The approved final result is intended for main; no unfinished preview has been merged or deployed.
