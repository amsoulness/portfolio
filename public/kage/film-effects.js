/** Optional, bounded overlay. The photographed lighting remains in the Cycles frames. */
export async function mountEffects(root, allowed) {
  if (!window.THREE) await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/kage/secret-pathways-assets/three.min.js';
    script.onload = resolve; script.onerror = reject; document.head.append(script);
  });
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.pointerEvents = 'none'; root.append(renderer.domElement);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, 1, .1, 40);
  camera.position.z = 10;
  const count = 24, positions = new Float32Array(count * 3), seeds = [];
  for (let i = 0; i < count; i++) {
    seeds.push({ x: Math.sin(i * 127.1) * 9, y: Math.cos(i * 67.7) * 3 - 1, z: -Math.abs(Math.sin(i * 31.3)) * 12, phase: i * 2.399 });
  }
  const geometry = new T.BufferGeometry(); geometry.setAttribute('position', new T.BufferAttribute(positions, 3));
  const material = new T.PointsMaterial({ color: 0xc1d990, size: .035, transparent: true, opacity: .45, depthWrite: false, blending: T.AdditiveBlending });
  const points = new T.Points(geometry, material); scene.add(points);
  let active = true, disposed = false, frame = 0, last = 0;
  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  function tick(time) {
    frame = 0; if (disposed || !active || !allowed() || document.hidden) return;
    if (time - last > 33) {
      last = time; const t = time / 1000;
      seeds.forEach((s, i) => { positions[i * 3] = s.x + Math.sin(t * .21 + s.phase) * .3; positions[i * 3 + 1] = s.y + Math.cos(t * .29 + s.phase) * .16; positions[i * 3 + 2] = s.z; });
      geometry.attributes.position.needsUpdate = true; renderer.render(scene, camera);
    }
    frame = requestAnimationFrame(tick);
  }
  addEventListener('resize', resize, { passive: true }); resize(); frame = requestAnimationFrame(tick);
  return {
    chapter() { /* No particles are attached to UI or content. */ },
    enabled(value) { active = value; renderer.domElement.hidden = !value; if (value && !frame && !disposed) frame = requestAnimationFrame(tick); },
    dispose() { disposed = true; cancelAnimationFrame(frame); removeEventListener('resize', resize); geometry.dispose(); material.dispose(); renderer.dispose(); renderer.domElement.remove(); }
  };
}
