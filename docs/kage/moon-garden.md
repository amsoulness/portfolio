# ASLNS moon garden

Requested departure from Kage's recognizable temple. Original bridge, bamboo, floating lantern, pond and stepping-stone geometry lives in scripts/aslns-garden.js. The generator retains pristine licensed source and rendering infrastructure, but skips temple, torii, old foreground cutouts, and giant wordmark creation. Original camera waypoints are replaced with a garden orbit. Temple decorative plates are hidden.

New motion: slow lantern bob/sway and expanding water rings; both explicitly skip animation under REDUCE. Existing scroll camera, reveals, leaf drift, cursor wisps and card interactions remain. Low-power mode uses fewer lanterns, bamboo stems and ripples. This is stylized geometry, not a photoreal simulation or physically accurate water reflection.

Public composition: larger mixed-case hero, asymmetric staggered cards, jade text panels, lighter rules and warmer paper accents. Content and private-page files unchanged.

Verification: npm run build passed; desktop and 400px browser emulation rendered; scroll camera changed angle; mobile Projects copy fit. Local analytics CORS errors remain because localhost is not on the production analytics allowlist. Physical-device performance, exhaustive route workflows and forced WebGL failure were not retested in this revision.
