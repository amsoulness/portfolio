# ASLNS moon garden

Requested departure from Kage's recognizable temple. Original bridge, bamboo, floating lantern, pond and stepping-stone geometry lives in scripts/aslns-garden.js. The generator retains pristine licensed source and rendering infrastructure, but skips temple, torii, old foreground cutouts, and giant wordmark creation. Original camera waypoints are replaced with a garden orbit. Temple decorative plates are hidden.

New motion: slow lantern bob/sway and expanding water rings; both explicitly skip animation under REDUCE. Existing scroll camera, reveals, leaf drift, cursor wisps and card interactions remain. Low-power mode uses fewer lanterns, bamboo stems and ripples. This is stylized geometry, not a photoreal simulation or physically accurate water reflection.

Public composition: larger mixed-case hero, asymmetric staggered cards, jade text panels, lighter rules and warmer paper accents. Content and private-page files unchanged.

Verification: npm run build passed; desktop and 400px browser emulation rendered; scroll camera changed angle; mobile Projects copy fit. Local analytics CORS errors remain because localhost is not on the production analytics allowlist. Physical-device performance, exhaustive route workflows and forced WebGL failure were not retested in this revision.

Material quality pass: bridge now loads self-hosted Poly Haven wood_floor_deck 1K diffuse, OpenGL normal and roughness maps (CC0, https://polyhaven.com/a/wood_floor_deck; license https://polyhaven.com/license). Added shadow receiving/casting to new garden geometry, textured rock surfaces, higher geometry detail, lantern ribs, directional rim lighting, local warm light, and a one-time cube environment capture for water highlights. The environment capture is static, not a full planar reflection or ray tracing. Animated water normal offsets honor reduced motion.

Detailed assets: fern_02 and rock_moss_set_01 from Poly Haven, CC0. Self-hosted glTF/binary/1K texture files retain original names. Buffer and texture URIs checked. Runtime geometry instanced with 5/11 fern copies per variation and 2/4 rock copies per variation for low/desktop mode. Official Three.js r149 GLTFLoader/BufferGeometryUtils use the existing global runtime; imports adapted only to avoid loading Three.js twice, MIT license preserved. Optional model failures fall back to the garden instead of blocking navigation.

Final detailed-asset revision: build and JS syntax checks passed. Browser verification was blocked by a minimized window that the available UI tool could not reactivate; do not treat the earlier garden screenshots as verification of the final imported models.
