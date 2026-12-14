# Asset licenses: offline forest prototype

Verified 2026-11-30 against https://polyhaven.com/license . Poly Haven asset downloads are CC0; their example renders, branding and web content are not used.

| Asset | Source | License | Local use / modifications |
|---|---|---|---|
| Forest ground 04 | https://polyhaven.com/a/forest_ground_04 | CC0 | public/experience/assets/pbr/ground-*.jpg; 1K color/normal/roughness used in Cycles, mapped to geometric terrain |
| Wood floor deck | https://polyhaven.com/a/wood_floor_deck | CC0 | public/experience/assets/pbr/wood-*.jpg; 1K PBR, vermilion material tint |
| Pine sapling small | https://polyhaven.com/a/pine_sapling_small | CC0 | public/experience/assets/models/pine-small.glb; existing simplified mesh, collection instances |
| Fern 02 | https://polyhaven.com/a/fern_02 | CC0 | public/experience/assets/models/fern_02/; collection instances |
| Rock moss set 01 | https://polyhaven.com/a/rock_moss_set_01 | CC0 | public/experience/assets/models/rock_moss_set_01/; collection instances, partially buried |
| Bridge, lantern construction, terrain, water, lights, sky, cameras | scripts/render/render_chapters.py | Original project geometry/material setup | Authored for ASLNS; no film/game meshes or real people |

All imported texture images are packed into scripts/render/forest-garden-v2.blend. This file documents the new offline prototype, not a retrospective rights audit of all existing site content. Blender is GPL software; that does not impose GPL on rendered output. No audio or third-party render plates used.

## Phase 2 offline sources (1 December 2026)

Additional CC0 Poly Haven assets: [fir_tree_01](https://polyhaven.com/a/fir_tree_01), [tree_small_02](https://polyhaven.com/a/tree_small_02), [pine_roots](https://polyhaven.com/a/pine_roots), [grass_medium_01](https://polyhaven.com/a/grass_medium_01), [moss_01](https://polyhaven.com/a/moss_01), [dry_branches_medium_01](https://polyhaven.com/a/dry_branches_medium_01), and [moonless_golf](https://polyhaven.com/a/moonless_golf). 2K material maps; complete source sets are offline only. Selected specimens are instanced in Blender, origins normalized. Ground displacement and AO and wood AO/displacement sources are also 2K downloads of the existing CC0 assets.

Moon color map: [NASA Scientific Visualization Studio CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/), NASA/GSFC/Arizona State University, LROC. Public-domain NASA SVS media unless individually noted; usage reference https://svs.gsfc.nasa.gov/help/ . The linked kit offers this map for 3D rendering; no logos, people or endorsements used.

The bonsai trunk, branches and individual needle geometry are original authored geometry in render_previews_v3.py. This is a stylized horticultural structure pending visual approval, not a scan.

Every offline download URL, byte size and MD5 is recorded in scripts/render/asset-manifest.json. Run fetch_assets.py to reproduce and validate downloads; it does not modify website runtime files. No audio used.

Revised sky: https://polyhaven.com/a/qwantani_night_puresky (CC0, 2K HDR). The moonless_golf source remains archived but is no longer used in v4.

2026-12-01 v5 refinement: authored distant terrain, lantern lattice/finials and water animation. Distant canopy reuses the existing logged Poly Haven tree instances; no new external assets.

## 3 December 2026 film delivery
Seven original camera clips and their posters were rendered locally from the v5 scene and the assets logged above. Runtime MP4/WebM/WebP exports under public/experience/film/v6 contain no new third-party media. Film overlay code draws small fireflies without external textures. No audio added.
