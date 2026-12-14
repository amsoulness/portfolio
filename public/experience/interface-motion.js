/** Shared progressive enhancement: content stays readable if motion is unavailable. */
export function mountInterfaceMotion(allowed) {
  const seen = new WeakSet(), animations = new Set();
  const fine = matchMedia('(pointer:fine)');
  const progress = document.createElement('div');
  progress.className = 'film-reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  let frame = 0, active = true;
  const observer = new IntersectionObserver(entries => {
    let order = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (!active || !allowed()) continue;
      const animation = entry.target.animate([
        { opacity: .25, translate: '0 22px' },
        { opacity: 1, translate: '0 0' }
      ], { duration: 720, delay: Math.min(order++ * 65, 260), easing: 'cubic-bezier(.2,.75,.25,1)' });
      animations.add(animation);
      animation.onfinish = animation.oncancel = () => animations.delete(animation);
    }
  }, { threshold: .08 });
  const selector = '.sec-head, .card, .les, .foot-col, #experience-workspace article, #experience-workspace section, #experience-workspace details';
  function register() {
    document.querySelectorAll(selector).forEach(el => {
      if (seen.has(el)) return;
      seen.add(el); observer.observe(el);
    });
  }
  function update() {
    frame = 0;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    register();
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  const mutations = new MutationObserver(schedule);
  mutations.observe(document.getElementById('experience-workspace') || document.body, { childList: true, subtree: true });
  let card = null;
  function clear() { card?.classList.remove('film-lit'); card = null; }
  function pointer(e) {
    if (!active || !allowed() || !fine.matches || e.pointerType === 'touch') return;
    const next = e.target.closest?.('.card, .les, #experience-workspace button');
    if (next !== card) { clear(); card = next; }
    if (!card) return;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--light-x', `${e.clientX - box.left}px`);
    card.style.setProperty('--light-y', `${e.clientY - box.top}px`);
    card.classList.add('film-lit');
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  document.addEventListener('pointermove', pointer, { passive: true });
  document.addEventListener('pointerleave', clear);
  function enabled(value) {
    active = value;
    document.body.classList.toggle('film-ui-motion', value);
    if (!value) { for (const animation of animations) animation.cancel(); clear(); }
  }
  register(); update(); enabled(allowed());
  return { enabled, dispose() {
    observer.disconnect(); mutations.disconnect(); cancelAnimationFrame(frame);
    for (const animation of animations) animation.cancel();
    removeEventListener('scroll', schedule); removeEventListener('resize', schedule);
    document.removeEventListener('pointermove', pointer); document.removeEventListener('pointerleave', clear);
    clear(); progress.remove(); document.body.classList.remove('film-ui-motion');
  } };
}
