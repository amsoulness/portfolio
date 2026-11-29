# Rendering skill application

Installed from MengTo/Skills: 3d-high-resolution-textures, 3d-retina-resolution, relight-painted-surfaces. The first two were applied; painted relighting is not appropriate to the existing modeled temple.

Cross-checked https://github.com/MengTo/kage source against the licensed ThreeUI source. Both use the authored procedural PBR material library and Three.js r149. Original source remains unchanged. No wholesale replacement with the GitHub copy.

Changes: explicit trilinear mip filtering; bounded anisotropy; renderer resolution capped by GPU dimensions and 2.2M/6.5M mobile/desktop pixel budgets; post targets retain the existing physical-buffer sizing; slower adaptive-quality decisions reduce resolution oscillation. Softer hemisphere fill and neutral moon key separate timber and stone without removing texture maps. Auto resolution is not advertised as fixed 200%.

Existing procedural texture sizes retained rather than upscaling small maps. Mobile screenshot checks cover 400 CSS pixels, not all physical devices. Authenticated tool operations not submitted. Local analytics requests are rejected by the production backend CORS policy.
