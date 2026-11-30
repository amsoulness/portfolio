# Photoreal pass: plan and budgets

Branch: photoreal-pass. Production remains unchanged until a reviewed render and working integration exist.

1. Validate Blender/Cycles GPU and render one unfiltered hero frame.
2. Review silhouettes, light transport, material scale and missing assets before full sequences.
3. Fix hero clipping, panel coverage and route loader visibility.
4. Render chapter camera moves; export desktop/mobile posters and seekable media. Add light interaction overlays and reduced-motion stills.
5. Verify routes, private access, APIs, keyboard navigation, measured loading/frame budgets, build/lint and before/after screenshots.

Delivery targets (not measured): initial transfer <3 MB; desktop hero poster <=350 KB, mobile <=200 KB; critical compressed JS/CSS <=350 KB; fonts <=150 KB; deferred media <=5 MB/desktop chapter, <=2.5 MB/mobile chapter; first paint <2.5 s under documented 4G throttling; 60 fps desktop and 30 fps mid phones.

Render prototype: Blender 5.3, Cycles OptiX RTX 4060 Laptop GPU, 1920x1080, 96 adaptive samples, denoising, AgX, 10 bounces. No compositing blur, bloom, grain or color filters. This is a lighting/blocking preview, not an acceptance claim. The current script renders only hero; other cameras, animation and encoding are subsequent work.

Current asset limits: existing 1K textures and simplified saplings are prototype sources. Distinct bonsai, mature tree species, reeds, roots, lunar surface texture and matching moonlit HDRI have not been supplied. Current sky is an authored uniform world, not a matching HDRI; visible moon is an untextured sphere. Do not call these final photoreal assets. Review the preview and source required replacements before chapter production.

## First-frame review

Blender/OptiX passed and the 1920x1080 96-sample render completed. Preview v1 had an instance-origin defect placing a tree in the pond; v2 centers the selected scan specimens and removes that defect. Source: scripts/render/forest-garden-v2.blend. Reproduction: run Blender in background with scripts/render/render_chapters.py, then -- --samples 96 --width 1920.

Visual assessment of v2: water reflections and foreground rock detail are useful, but the sparse repeated pines, uniform sky, untextured moon, simple lantern roofs, overly dark red bridge and uniform bank still read as CG. This is NOT a production-quality or blind-test pass. No website assets/routes were changed and no deployment performed. No animations or browser acceptance checks have been completed for this branch.

Next required source improvements before final rendering: 2-3 mature tree species with true branches and leaf atlases (GLB, 2K bark/leaf maps); one Japanese bonsai (GLB, 2K maps); 2K moss/roots/reed variants; a licensed moonlit 4K HDRI and 2K lunar surface map; 2K or 4K weathered bridge material with real displacement. Store source assets under scripts/render/assets/ and record each license before import. These can be sourced during the next iteration; the user need not create the asset pack.
