# Animated Top Dock integration

Uses the user-supplied ThreeUI modern variant. The exact TypeScript controller is preserved in src/effects/animated-top-dock/topDockController.ts; public/kage/top-dock-controller.js is its TypeScript transpilation. Inline icons and modern dock CSS come from the supplied source. The site host supplies ASLNS links and jade styling, omits the demo stage and its typography, and retains the existing page fonts. No retro/glass WebGL renderer is loaded for the DOM-only modern variant.

Parameters: proximity 122, spring 0.19, damping 0.70, widthGrowth 17, heightGrowth 16, drop 3.5. Controller preserves reduced-motion and coarse-pointer handling, keyboard focus, font readiness, ResizeObserver, and disposal. Pagehide/pageshow handle teardown and bfcache restoration.

Navigation: Projects, Edits, Skills, Tools, Session, brand home, desktop Contact. Cross-route anchors use the top window; local chapters update the hash. The compact mobile row keeps all five labeled navigation links visible. Private routes do not load navigation.js or this dock.

Verified: production build; desktop browser rendering; 400px mobile emulation; Tools cross-route navigation. Physical-device and OS reduced-motion testing remain unverified.
